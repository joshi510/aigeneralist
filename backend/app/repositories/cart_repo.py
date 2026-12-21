from sqlalchemy import delete, select
from sqlalchemy.orm import Session, selectinload

from app.models.cart import CartItem, WishlistItem
from app.models.catalog import Product


class CartWishlistRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_cart(self, user_id: str) -> list[CartItem]:
        stmt = (
            select(CartItem)
            .options(selectinload(CartItem.product).selectinload(Product.variants))
            .where(CartItem.user_id == user_id)
            .order_by(CartItem.created_at.asc())
        )
        return list(self.db.scalars(stmt).all())

    def get_cart_item(self, user_id: str, product_id: str, variant_id: str) -> CartItem | None:
        stmt = select(CartItem).where(
            CartItem.user_id == user_id,
            CartItem.product_id == product_id,
            CartItem.variant_id == variant_id,
        )
        return self.db.scalar(stmt)

    def get_cart_item_by_key(self, user_id: str, item_key: str) -> CartItem | None:
        stmt = select(CartItem).where(
            CartItem.user_id == user_id,
            CartItem.item_key == item_key,
        )
        return self.db.scalar(stmt)

    def clear_cart(self, user_id: str) -> None:
        self.db.execute(delete(CartItem).where(CartItem.user_id == user_id))

    def list_wishlist(self, user_id: str) -> list[WishlistItem]:
        stmt = (
            select(WishlistItem)
            .options(
                selectinload(WishlistItem.product).selectinload(Product.category),
                selectinload(WishlistItem.product).selectinload(Product.variants),
            )
            .where(WishlistItem.user_id == user_id)
            .order_by(WishlistItem.created_at.desc())
        )
        return list(self.db.scalars(stmt).all())

    def get_wishlist_item(self, user_id: str, product_id: str) -> WishlistItem | None:
        stmt = select(WishlistItem).where(
            WishlistItem.user_id == user_id,
            WishlistItem.product_id == product_id,
        )
        return self.db.scalar(stmt)
