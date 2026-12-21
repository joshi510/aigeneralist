from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.middleware.auth import get_current_admin
from app.models.user import User
from app.schemas.auth import AdminCustomerOut
from app.schemas.catalog import (
    CategoryCreate,
    CategoryOut,
    CategoryUpdate,
    PaginatedProductsOut,
    ProductCreate,
    ProductOut,
    ProductStockUpdate,
    ProductUpdate,
)
from app.schemas.engagement import MessageResponse, ReviewOut, ReviewStatusUpdate
from app.schemas.order import (
    CouponCreate,
    CouponOut,
    CouponUpdate,
    OrderOut,
    OrderStatusUpdate,
)
from app.services.analytics_service import AnalyticsService
from app.services.auth_service import AuthService
from app.services.catalog_service import CatalogService
from app.services.engagement_service import EngagementService
from app.services.order_service import OrderService

router = APIRouter(
    prefix="/admin",
    tags=["Admin Operations"],
    dependencies=[Depends(get_current_admin)],
)


@router.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    return AnalyticsService(db).get_dashboard_analytics()


# Categories
@router.get("/categories", response_model=list[CategoryOut])
def admin_list_categories(db: Session = Depends(get_db)):
    return CatalogService(db).list_categories(active_only=False)


@router.post("/categories", response_model=CategoryOut, status_code=201)
def admin_create_category(payload: CategoryCreate, db: Session = Depends(get_db)):
    return CatalogService(db).create_category(payload)


@router.put("/categories/{category_id}", response_model=CategoryOut)
def admin_update_category(
    category_id: str, payload: CategoryUpdate, db: Session = Depends(get_db)
):
    return CatalogService(db).update_category(category_id, payload)


@router.delete("/categories/{category_id}", response_model=MessageResponse)
def admin_delete_category(category_id: str, db: Session = Depends(get_db)):
    CatalogService(db).delete_category(category_id)
    return MessageResponse(message="Category deleted.")


# Products & Inventory
@router.get("/products", response_model=PaginatedProductsOut)
def admin_list_products(
    q: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    per_page: int = Query(default=200, ge=1, le=500),
    db: Session = Depends(get_db),
):
    items, total = CatalogService(db).list_products(
        include_drafts=True, q=q, page=page, per_page=per_page
    )
    return PaginatedProductsOut(items=items, total=total, page=page, per_page=per_page)


@router.post("/products", response_model=ProductOut, status_code=201)
def admin_create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    return CatalogService(db).create_product(payload)


@router.put("/products/{product_id}", response_model=ProductOut)
def admin_update_product(
    product_id: str, payload: ProductUpdate, db: Session = Depends(get_db)
):
    return CatalogService(db).update_product(product_id, payload)


@router.patch("/products/{product_id}/stock", response_model=ProductOut)
def admin_update_stock(
    product_id: str, payload: ProductStockUpdate, db: Session = Depends(get_db)
):
    return CatalogService(db).update_stock(product_id, payload.stock)


@router.delete("/products/{product_id}", response_model=MessageResponse)
def admin_delete_product(product_id: str, db: Session = Depends(get_db)):
    CatalogService(db).delete_product(product_id)
    return MessageResponse(message="Product deleted.")


# Orders
@router.get("/orders", response_model=list[OrderOut])
def admin_list_orders(
    status: str | None = Query(default=None), db: Session = Depends(get_db)
):
    return OrderService(db).list_all_orders(status=status)


@router.patch("/orders/{order_id}/status", response_model=OrderOut)
def admin_update_order_status(
    order_id: str, payload: OrderStatusUpdate, db: Session = Depends(get_db)
):
    return OrderService(db).update_order_status(order_id, payload.status)


# Customers
@router.get("/customers", response_model=list[AdminCustomerOut])
def admin_list_customers(db: Session = Depends(get_db)):
    return AuthService(db).list_admin_customers()


@router.patch("/customers/{customer_id}/status", response_model=AdminCustomerOut)
def admin_toggle_customer_status(customer_id: str, db: Session = Depends(get_db)):
    return AuthService(db).toggle_customer_status(customer_id)


# Coupons
@router.get("/coupons", response_model=list[CouponOut])
def admin_list_coupons(db: Session = Depends(get_db)):
    return OrderService(db).list_coupons()


@router.post("/coupons", response_model=CouponOut, status_code=201)
def admin_create_coupon(payload: CouponCreate, db: Session = Depends(get_db)):
    return OrderService(db).create_coupon(payload)


@router.put("/coupons/{coupon_id}", response_model=CouponOut)
def admin_update_coupon(
    coupon_id: str, payload: CouponUpdate, db: Session = Depends(get_db)
):
    return OrderService(db).update_coupon(coupon_id, payload)


@router.delete("/coupons/{coupon_id}", response_model=MessageResponse)
def admin_delete_coupon(coupon_id: str, db: Session = Depends(get_db)):
    OrderService(db).delete_coupon(coupon_id)
    return MessageResponse(message="Coupon deleted.")


# Reviews
@router.get("/reviews", response_model=list[ReviewOut])
def admin_list_reviews(
    status: str | None = Query(default=None), db: Session = Depends(get_db)
):
    return EngagementService(db).list_reviews(status=status)


@router.patch("/reviews/{review_id}/status", response_model=ReviewOut)
def admin_update_review_status(
    review_id: str, payload: ReviewStatusUpdate, db: Session = Depends(get_db)
):
    return EngagementService(db).update_review_status(review_id, payload.status)
