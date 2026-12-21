import uuid
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictException, NotFoundException
from app.models.catalog import Category, Product, ProductVariant
from app.repositories.catalog_repo import CategoryRepository, ProductRepository
from app.schemas.catalog import (
    CategoryCreate,
    CategoryOut,
    CategoryUpdate,
    ProductCreate,
    ProductOut,
    ProductUpdate,
    SpecificationItem,
    VariantOut,
)
from app.utils.slugify import slugify


def serialize_category(cat: Category) -> CategoryOut:
    return CategoryOut(
        id=cat.id,
        name=cat.name,
        slug=cat.slug,
        description=cat.description,
        image=cat.image,
        status=cat.status,
        featured=cat.featured,
        product_count=len(cat.products) if cat.products is not None else 0,
        created_at=cat.created_at,
    )


def serialize_product(product: Product) -> ProductOut:
    return ProductOut(
        id=product.id,
        name=product.name,
        slug=product.slug,
        sku=product.sku,
        brand=product.brand,
        category_id=product.category_id,
        category_name=product.category.name if product.category else "",
        category_slug=product.category.slug if product.category else "",
        price=float(product.price),
        compare_at_price=float(product.compare_at_price) if product.compare_at_price is not None else None,
        rating=float(product.rating),
        review_count=product.review_count,
        sold_count=product.sold_count,
        stock=product.stock,
        status=product.status,
        is_featured=product.is_featured,
        is_trending=product.is_trending,
        is_best_seller=product.is_best_seller,
        is_new_arrival=product.is_new_arrival,
        is_recommended=product.is_recommended,
        short_description=product.short_description,
        description=product.description,
        images=list(product.images or []),
        variants=[
            VariantOut(
                id=v.id,
                name=v.name,
                color_hex=v.color_hex,
                price=float(v.price),
                stock=v.stock,
                sku=v.sku,
            )
            for v in (product.variants or [])
        ],
        specifications=[
            SpecificationItem(label=s.get("label", ""), value=s.get("value", ""))
            for s in (product.specifications or [])
        ],
        created_at=product.created_at,
    )


class CatalogService:
    def __init__(self, db: Session):
        self.db = db
        self.cat_repo = CategoryRepository(db)
        self.prod_repo = ProductRepository(db)

    def list_categories(self, active_only: bool = False) -> list[CategoryOut]:
        cats = self.cat_repo.list_all(active_only=active_only)
        return [serialize_category(c) for c in cats]

    def create_category(self, payload: CategoryCreate) -> CategoryOut:
        slug = payload.slug or slugify(payload.name)
        if self.cat_repo.get_by_slug(slug):
            raise ConflictException(f"Category '{payload.name}' already exists.")
        cat = Category(
            name=payload.name.strip(),
            slug=slug,
            description=payload.description,
            image=payload.image,
            status=payload.status,
            featured=payload.featured,
        )
        self.cat_repo.create(cat)
        self.db.commit()
        cat = self.cat_repo.get_by_id(cat.id)
        return serialize_category(cat)

    def update_category(self, category_id: str, payload: CategoryUpdate) -> CategoryOut:
        cat = self.cat_repo.get_by_id(category_id)
        if not cat:
            raise NotFoundException("Category not found.")
        next_slug = payload.slug or slugify(payload.name)
        existing = self.cat_repo.get_by_slug(next_slug)
        if existing and existing.id != category_id:
            raise ConflictException("Another category already uses this name/slug.")

        cat.name = payload.name.strip()
        cat.slug = next_slug
        cat.description = payload.description
        cat.image = payload.image
        cat.status = payload.status
        cat.featured = payload.featured
        self.db.commit()
        cat = self.cat_repo.get_by_id(category_id)
        return serialize_category(cat)

    def delete_category(self, category_id: str) -> None:
        cat = self.cat_repo.get_by_id(category_id)
        if not cat:
            raise NotFoundException("Category not found.")
        if cat.products:
            raise ConflictException("Cannot delete a category that still contains products.")
        self.cat_repo.delete(cat)
        self.db.commit()

    def list_products(self, **kwargs) -> tuple[list[ProductOut], int]:
        items, total = self.prod_repo.list_filtered(**kwargs)
        return [serialize_product(p) for p in items], total

    def get_product(self, slug_or_id: str) -> ProductOut:
        product = self.prod_repo.get_by_slug_or_id(slug_or_id)
        if not product:
            raise NotFoundException("Product not found.")
        return serialize_product(product)

    def create_product(self, payload: ProductCreate) -> ProductOut:
        category = self.cat_repo.get_by_id(payload.category_id)
        if not category:
            raise NotFoundException("Selected category not found.")

        slug = payload.slug or slugify(payload.name)
        if self.prod_repo.get_by_slug_or_id(slug):
            slug = f"{slug}-{uuid.uuid4().hex[:4]}"
        if self.prod_repo.get_by_sku(payload.sku):
            raise ConflictException(f"SKU '{payload.sku}' already exists.")

        product = Product(
            category_id=category.id,
            name=payload.name.strip(),
            slug=slug,
            sku=payload.sku.strip(),
            brand=payload.brand.strip(),
            price=payload.price,
            compare_at_price=payload.compare_at_price,
            stock=payload.stock,
            status=payload.status,
            is_featured=payload.is_featured,
            is_trending=payload.is_trending,
            is_best_seller=payload.is_best_seller,
            is_new_arrival=payload.is_new_arrival,
            is_recommended=payload.is_recommended,
            short_description=payload.short_description,
            description=payload.description,
            images=payload.images,
            specifications=[s.model_dump() for s in payload.specifications],
        )

        variants = payload.variants or []
        if not variants:
            product.variants = [
                ProductVariant(
                    name="Standard",
                    color_hex="#0f172a",
                    price=payload.price,
                    stock=payload.stock,
                    sku=f"{payload.sku.strip()}-STD",
                )
            ]
        else:
            product.variants = [
                ProductVariant(
                    name=v.name,
                    color_hex=v.color_hex,
                    price=v.price,
                    stock=v.stock,
                    sku=v.sku,
                )
                for v in variants
            ]

        self.prod_repo.create(product)
        self.db.commit()
        saved = self.prod_repo.get_by_id(product.id)
        return serialize_product(saved)

    def update_product(self, product_id: str, payload: ProductUpdate) -> ProductOut:
        product = self.prod_repo.get_by_id(product_id)
        if not product:
            raise NotFoundException("Product not found.")
        category = self.cat_repo.get_by_id(payload.category_id)
        if not category:
            raise NotFoundException("Category not found.")

        product.category_id = category.id
        product.name = payload.name.strip()
        product.slug = payload.slug or slugify(payload.name)
        product.sku = payload.sku.strip()
        product.brand = payload.brand.strip()
        product.price = payload.price
        product.compare_at_price = payload.compare_at_price
        product.stock = payload.stock
        product.status = payload.status
        product.is_featured = payload.is_featured
        product.is_trending = payload.is_trending
        product.is_best_seller = payload.is_best_seller
        product.is_new_arrival = payload.is_new_arrival
        product.is_recommended = payload.is_recommended
        product.short_description = payload.short_description
        product.description = payload.description
        product.images = payload.images
        product.specifications = [s.model_dump() for s in payload.specifications]

        if payload.variants:
            product.variants.clear()
            self.db.flush()
            for v in payload.variants:
                product.variants.append(
                    ProductVariant(
                        name=v.name,
                        color_hex=v.color_hex,
                        price=v.price,
                        stock=v.stock,
                        sku=v.sku,
                    )
                )

        self.db.commit()
        updated = self.prod_repo.get_by_id(product_id)
        return serialize_product(updated)

    def update_stock(self, product_id: str, stock: int) -> ProductOut:
        product = self.prod_repo.get_by_id(product_id)
        if not product:
            raise NotFoundException("Product not found.")
        product.stock = max(0, stock)
        if product.stock == 0 and product.status == "Active":
            product.status = "Out of Stock"
        elif product.stock > 0 and product.status == "Out of Stock":
            product.status = "Active"
        self.db.commit()
        return serialize_product(self.prod_repo.get_by_id(product_id))

    def delete_product(self, product_id: str) -> None:
        product = self.prod_repo.get_by_id(product_id)
        if not product:
            raise NotFoundException("Product not found.")
        self.prod_repo.delete(product)
        self.db.commit()
