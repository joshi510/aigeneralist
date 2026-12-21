from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.middleware.auth import get_current_customer, get_optional_customer
from app.models.user import User
from app.schemas.engagement import (
    ContactCreateRequest,
    MessageResponse,
    NewsletterSubscribeRequest,
    ReviewCreate,
    ReviewOut,
)
from app.schemas.order import CouponOut, CouponValidateRequest, OrderCreate, OrderOut
from app.services.engagement_service import EngagementService
from app.services.order_service import OrderService

router = APIRouter(tags=["Orders, Coupons & Reviews"])


@router.post("/coupons/validate", response_model=CouponOut)
def validate_coupon(payload: CouponValidateRequest, db: Session = Depends(get_db)):
    return OrderService(db).validate_coupon(payload.code, payload.subtotal)


@router.get("/orders", response_model=list[OrderOut])
def list_my_orders(
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return OrderService(db).list_customer_orders(current_user.id)


@router.get("/orders/{order_id}", response_model=OrderOut)
def get_my_order(
    order_id: str,
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return OrderService(db).get_order_for_customer(order_id, current_user.id)


@router.post("/orders", response_model=OrderOut, status_code=201)
def create_order(
    payload: OrderCreate,
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return OrderService(db).create_order(current_user, payload)


@router.get("/reviews", response_model=list[ReviewOut])
def list_approved_reviews(
    product_id: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return EngagementService(db).list_reviews(product_id=product_id, status="Approved")


@router.post("/reviews", response_model=ReviewOut, status_code=201)
def create_review(
    payload: ReviewCreate,
    current_user: User | None = Depends(get_optional_customer),
    db: Session = Depends(get_db),
):
    return EngagementService(db).create_review(payload, user=current_user)


@router.post("/newsletter/subscribe", response_model=MessageResponse)
def subscribe_newsletter(
    payload: NewsletterSubscribeRequest,
    db: Session = Depends(get_db),
):
    msg = EngagementService(db).subscribe_newsletter(payload.email)
    return MessageResponse(message=msg)


@router.post("/contact", response_model=MessageResponse, status_code=201)
def submit_contact(payload: ContactCreateRequest, db: Session = Depends(get_db)):
    msg = EngagementService(db).submit_contact(payload)
    return MessageResponse(message=msg)
