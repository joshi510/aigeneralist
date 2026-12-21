from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundException
from app.models.cart import CartItem, WishlistItem
from app.repositories.cart_repo import CartWishlistRepository
from app.repositories.catalog_repo import ProductRepository
from app.schemas.cart import CartItemOut, CartSyncItemInput
from app.schemas.catalog import ProductOut
from app.services.catalog_service import serialize_product


class CartWishlistService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = CartWishlistRepository(db)
        self.prod_repo = ProductRepository(db)

    def _serialize_cart(self, rows: list[CartItem]) -> list[CartItemOut]:
        result: list[CartItemOut] = []
        for row in rows:
            product = row.product
            if not product:
                continue
            variant = next(
                (v for v in (product.variants or []) if v.id == row.variant_id),
                None,
            )
            max_stock = variant.stock if variant else product.stock
            result.append(
                CartItemOut(
                    key=row.item_key,
                    product_id=product.id,
                    slug=product.slug,
                    name=product.name,
                    brand=product.brand,
                    image=(product.images or [""])[0],
                    variant_id=row.variant_id,
                    variant_name=variant.name if variant else "Standard",
                    sku=variant.sku if variant else product.sku,
                    price=float(variant.price if variant else product.price),
                    max_stock=max_stock,
                    quantity=min(row.quantity, max(1, max_stock)),
                )
            )
        return result

    def get_cart(self, user_id: str) -> list[CartItemOut]:
        return self._serialize_cart(self.repo.list_cart(user_id))

    def sync_cart(self, user_id: str, items: list[CartSyncItemInput]) -> list[CartItemOut]:
        self.repo.clear_cart(user_id)
        self.db.flush()
        for item in items:
            product = self.prod_repo.get_by_id(item.product_id)
            if not product or product.stock <= 0:
                continue
            variant_id = item.variant_id or "default"
            variant = next((v for v in product.variants if v.id == variant_id), None)
            max_stock = variant.stock if variant else product.stock
            qty = min(max(1, item.quantity), max_stock)
            if qty <= 0:
                continue
            self.db.add(
                CartItem(
                    user_id=user_id,
                    product_id=product.id,
                    variant_id=variant_id,
                    item_key=f"{product.id}_{variant_id}",
                    quantity=qty,
                )
            )
        self.db.commit()
        return self.get_cart(user_id)

    def get_wishlist(self, user_id: str) -> list[ProductOut]:
        rows = self.repo.list_wishlist(user_id)
        return [serialize_product(r.product) for r in rows if r.product]

    def sync_wishlist(self, user_id: str, product_ids: list[str]) -> list[ProductOut]:
        existing = self.repo.list_wishlist(user_id)
        existing_ids = {w.product_id for w in existing}
        for pid in product_ids:
            if pid not in existing_ids and self.prod_repo.get_by_id(pid):
                self.db.add(WishlistItem(user_id=user_id, product_id=pid))
                existing_ids.add(pid)
        self.db.commit()
        return self.get_wishlist(user_id)

    def toggle_wishlist(self, user_id: str, product_id: str) -> list[ProductOut]:
        product = self.prod_repo.get_by_id(product_id)
        if not product:
            raise NotFoundException("Product not found.")
        existing = self.repo.get_wishlist_item(user_id, product_id)
        if existing:
            self.db.delete(existing)
        else:
            self.db.add(WishlistItem(user_id=user_id, product_id=product_id))
        self.db.commit()
        return self.get_wishlist(user_id)

    def remove_wishlist(self, user_id: str, product_id: str) -> list[ProductOut]:
        existing = self.repo.get_wishlist_item(user_id, product_id)
        if existing:
            self.db.delete(existing)
            self.db.commit()
        return self.get_wishlist(user_id)
