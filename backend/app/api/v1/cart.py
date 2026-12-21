from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.middleware.auth import get_current_customer
from app.models.user import User
from app.schemas.cart import CartOut, CartSyncRequest, WishlistOut
from app.services.cart_service import CartWishlistService

router = APIRouter(tags=["Cart & Wishlist"])


@router.get("/cart", response_model=CartOut)
def get_cart(
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return CartOut(items=CartWishlistService(db).get_cart(current_user.id))


@router.put("/cart/sync", response_model=CartOut)
def sync_cart(
    payload: CartSyncRequest,
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return CartOut(items=CartWishlistService(db).sync_cart(current_user.id, payload.items))


@router.get("/wishlist", response_model=WishlistOut)
def get_wishlist(
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return WishlistOut(items=CartWishlistService(db).get_wishlist(current_user.id))


@router.put("/wishlist/sync", response_model=WishlistOut)
def sync_wishlist(
    payload: dict,
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    product_ids = payload.get("productIds") or payload.get("product_ids") or []
    return WishlistOut(items=CartWishlistService(db).sync_wishlist(current_user.id, product_ids))


@router.post("/wishlist/toggle/{product_id}", response_model=WishlistOut)
def toggle_wishlist(
    product_id: str,
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return WishlistOut(items=CartWishlistService(db).toggle_wishlist(current_user.id, product_id))


@router.delete("/wishlist/{product_id}", response_model=WishlistOut)
def remove_from_wishlist(
    product_id: str,
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return WishlistOut(items=CartWishlistService(db).remove_wishlist(current_user.id, product_id))
