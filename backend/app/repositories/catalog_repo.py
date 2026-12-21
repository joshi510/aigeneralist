from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.models.catalog import Category, Product, ProductVariant


class CategoryRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_all(self, active_only: bool = False) -> list[Category]:
        stmt = select(Category).options(selectinload(Category.products))
        if active_only:
            stmt = stmt.where(Category.status == "Active")
        stmt = stmt.order_by(Category.created_at.asc())
        return list(self.db.scalars(stmt).all())

    def get_by_id(self, category_id: str) -> Category | None:
        stmt = select(Category).options(selectinload(Category.products)).where(Category.id == category_id)
        return self.db.scalar(stmt)

    def get_by_slug(self, slug: str) -> Category | None:
        stmt = select(Category).where(Category.slug == slug)
        return self.db.scalar(stmt)

    def create(self, category: Category) -> Category:
        self.db.add(category)
        self.db.flush()
        return category

    def delete(self, category: Category) -> None:
        self.db.delete(category)
        self.db.flush()


class ProductRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_filtered(
        self,
        *,
        include_drafts: bool = False,
        q: str | None = None,
        category_slug: str | None = None,
        brands: list[str] | None = None,
        min_price: float | None = None,
        max_price: float | None = None,
        min_rating: float | None = None,
        in_stock: bool = False,
        sort_by: str = "featured",
        page: int = 1,
        per_page: int = 100,
    ) -> tuple[list[Product], int]:
        stmt = (
            select(Product)
            .join(Category, Product.category_id == Category.id)
            .options(selectinload(Product.category), selectinload(Product.variants))
        )

        if not include_drafts:
            stmt = stmt.where(Product.status != "Draft")

        if q:
            term = f"%{q.strip()}%"
            stmt = stmt.where(
                or_(
                    Product.name.ilike(term),
                    Product.brand.ilike(term),
                    Product.sku.ilike(term),
                    Product.short_description.ilike(term),
                    Category.name.ilike(term),
                )
            )

        if category_slug and category_slug != "all":
            stmt = stmt.where(Category.slug == category_slug)

        if brands:
            stmt = stmt.where(Product.brand.in_(brands))

        if min_price is not None:
            stmt = stmt.where(Product.price >= min_price)

        if max_price is not None:
            stmt = stmt.where(Product.price <= max_price)

        if min_rating is not None and min_rating > 0:
            stmt = stmt.where(Product.rating >= min_rating)

        if in_stock:
            stmt = stmt.where(Product.stock > 0, Product.status != "Out of Stock")

        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = self.db.scalar(count_stmt) or 0

        if sort_by == "price-asc":
            stmt = stmt.order_by(Product.price.asc())
        elif sort_by == "price-desc":
            stmt = stmt.order_by(Product.price.desc())
        elif sort_by == "rating-desc":
            stmt = stmt.order_by(Product.rating.desc())
        elif sort_by == "bestselling":
            stmt = stmt.order_by(Product.sold_count.desc())
        elif sort_by == "newest":
            stmt = stmt.order_by(Product.is_new_arrival.desc(), Product.created_at.desc())
        else:
            stmt = stmt.order_by(Product.is_featured.desc(), Product.created_at.desc())

        stmt = stmt.offset((page - 1) * per_page).limit(per_page)
        items = list(self.db.scalars(stmt).all())
        return items, total

    def get_by_id(self, product_id: str) -> Product | None:
        stmt = (
            select(Product)
            .options(selectinload(Product.category), selectinload(Product.variants))
            .where(Product.id == product_id)
        )
        return self.db.scalar(stmt)

    def get_by_slug_or_id(self, slug_or_id: str) -> Product | None:
        stmt = (
            select(Product)
            .options(selectinload(Product.category), selectinload(Product.variants))
            .where(or_(Product.slug == slug_or_id, Product.id == slug_or_id))
        )
        return self.db.scalar(stmt)

    def get_by_sku(self, sku: str) -> Product | None:
        return self.db.scalar(select(Product).where(Product.sku == sku))

    def get_variant_by_id(self, variant_id: str) -> ProductVariant | None:
        return self.db.scalar(select(ProductVariant).where(ProductVariant.id == variant_id))

    def create(self, product: Product) -> Product:
        self.db.add(product)
        self.db.flush()
        return product

    def delete(self, product: Product) -> None:
        self.db.delete(product)
        self.db.flush()
