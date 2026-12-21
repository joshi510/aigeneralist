import random
from datetime import date
from sqlalchemy.orm import Session

from app.core.exceptions import BadRequestException, ConflictException, NotFoundException
from app.models.order import Coupon, Order, OrderItem
from app.models.user import User
from app.repositories.cart_repo import CartWishlistRepository
from app.repositories.catalog_repo import ProductRepository
from app.repositories.order_repo import CouponRepository, OrderRepository
from app.schemas.order import (
    CouponCreate,
    CouponOut,
    CouponUpdate,
    OrderCreate,
    OrderItemOut,
    OrderOut,
)
from app.utils.calculations import SHIPPING_METHODS, calculate_order_totals


def serialize_order(order: Order) -> OrderOut:
    return OrderOut(
        id=order.id,
        customer_id=order.customer_id,
        customer_name=order.customer_name,
        customer_email=order.customer_email,
        created_at=order.created_at,
        status=order.status,
        payment_method=order.payment_method,
        payment_status=order.payment_status,
        shipping_method=order.shipping_method,
        tracking_number=order.tracking_number,
        shipping_address=order.shipping_address or {},
        coupon_code=order.coupon_code,
        subtotal=float(order.subtotal),
        discount=float(order.discount),
        shipping=float(order.shipping),
        tax=float(order.tax),
        total=float(order.total),
        items=[
            OrderItemOut(
                product_id=i.product_id,
                name=i.name,
                variant_name=i.variant_name,
                sku=i.sku,
                price=float(i.price),
                quantity=i.quantity,
                image=i.image,
            )
            for i in (order.items or [])
        ],
    )


class OrderService:
    def __init__(self, db: Session):
        self.db = db
        self.order_repo = OrderRepository(db)
        self.coupon_repo = CouponRepository(db)
        self.prod_repo = ProductRepository(db)
        self.cart_repo = CartWishlistRepository(db)

    def list_coupons(self) -> list[CouponOut]:
        return [CouponOut.model_validate(c) for c in self.coupon_repo.list_all()]

    def validate_coupon(self, code: str, subtotal: float) -> CouponOut:
        coupon = self.coupon_repo.get_by_code(code)
        if not coupon:
            raise NotFoundException("Invalid coupon code.")
        if coupon.status != "Active":
            raise BadRequestException("This coupon is currently inactive.")
        if coupon.expiry_date and coupon.expiry_date < date.today():
            raise BadRequestException("This coupon has expired.")
        if coupon.min_order_amount and subtotal < float(coupon.min_order_amount):
            raise BadRequestException(
                f"Minimum order of ${float(coupon.min_order_amount):.2f} required for this coupon."
            )
        return CouponOut.model_validate(coupon)

    def create_coupon(self, payload: CouponCreate) -> CouponOut:
        code = payload.code.strip().upper()
        if self.coupon_repo.get_by_code(code):
            raise ConflictException(f"Coupon '{code}' already exists.")
        coupon = Coupon(
            code=code,
            type=payload.type,
            value=payload.value,
            min_order_amount=payload.min_order_amount,
            max_discount=payload.max_discount,
            expiry_date=payload.expiry_date,
            status=payload.status,
        )
        self.coupon_repo.create(coupon)
        self.db.commit()
        self.db.refresh(coupon)
        return CouponOut.model_validate(coupon)

    def update_coupon(self, coupon_id: str, payload: CouponUpdate) -> CouponOut:
        coupon = self.coupon_repo.get_by_id(coupon_id)
        if not coupon:
            raise NotFoundException("Coupon not found.")
        coupon.code = payload.code.strip().upper()
        coupon.type = payload.type
        coupon.value = payload.value
        coupon.min_order_amount = payload.min_order_amount
        coupon.max_discount = payload.max_discount
        coupon.expiry_date = payload.expiry_date
        coupon.status = payload.status
        self.db.commit()
        self.db.refresh(coupon)
        return CouponOut.model_validate(coupon)

    def delete_coupon(self, coupon_id: str) -> None:
        coupon = self.coupon_repo.get_by_id(coupon_id)
        if not coupon:
            raise NotFoundException("Coupon not found.")
        self.coupon_repo.delete(coupon)
        self.db.commit()

    def create_order(self, customer: User, payload: OrderCreate) -> OrderOut:
        line_items: list[dict] = []
        order_item_models: list[OrderItem] = []

        for req_item in payload.items:
            product = self.prod_repo.get_by_id(req_item.product_id)
            if not product or product.status == "Draft":
                raise NotFoundException(f"Product {req_item.product_id} is unavailable.")

            variant = None
            if req_item.variant_id and req_item.variant_id != "default":
                variant = next(
                    (v for v in (product.variants or []) if v.id == req_item.variant_id),
                    None,
                )

            available_stock = variant.stock if variant else product.stock
            if available_stock < req_item.quantity or product.stock < req_item.quantity:
                raise BadRequestException(f"Insufficient stock for {product.name}.")

            unit_price = float(variant.price if variant else product.price)
            line_items.append({"price": unit_price, "quantity": req_item.quantity})

            order_item_models.append(
                OrderItem(
                    product_id=product.id,
                    variant_id=variant.id if variant else None,
                    name=product.name,
                    variant_name=variant.name if variant else req_item.variant_name,
                    sku=variant.sku if variant else product.sku,
                    price=unit_price,
                    quantity=req_item.quantity,
                    image=(product.images or [""])[0],
                )
            )

            product.stock = max(0, product.stock - req_item.quantity)
            product.sold_count += req_item.quantity
            if product.stock == 0:
                product.status = "Out of Stock"
            if variant:
                variant.stock = max(0, variant.stock - req_item.quantity)

        coupon = None
        if payload.coupon_code:
            coupon = self.coupon_repo.get_by_code(payload.coupon_code)
            if coupon and coupon.status == "Active":
                if coupon.expiry_date and coupon.expiry_date < date.today():
                    raise BadRequestException("Applied coupon has expired.")
                coupon.usage_count += 1
            else:
                raise BadRequestException("Applied coupon is invalid or inactive.")

        totals = calculate_order_totals(
            items=line_items,
            coupon=coupon,
            shipping_method_id=payload.shipping_method_id,
        )

        shipping_meta = SHIPPING_METHODS.get(payload.shipping_method_id, SHIPPING_METHODS["standard"])
        is_cod = "cash" in payload.payment_method.lower()
        order_number = random.randint(2000, 9999)
        order_id = f"ORD-2026-{order_number}"
        while self.order_repo.get_by_id(order_id):
            order_id = f"ORD-2026-{random.randint(10000, 99999)}"

        order = Order(
            id=order_id,
            customer_id=customer.id,
            customer_name=customer.name,
            customer_email=customer.email,
            status="Confirmed",
            payment_method=payload.payment_method,
            payment_status="Pending" if is_cod else "Paid",
            shipping_method=shipping_meta["name"],
            tracking_number=f"1Z999AA101{order_number}884",
            shipping_address=payload.shipping_address.model_dump(by_alias=True),
            coupon_code=coupon.code if coupon else None,
            subtotal=totals["subtotal"],
            discount=totals["discount"],
            shipping=totals["shipping"],
            tax=totals["tax"],
            total=totals["total"],
            items=order_item_models,
        )

        self.order_repo.create(order)
        self.cart_repo.clear_cart(customer.id)
        self.db.commit()
        return serialize_order(self.order_repo.get_by_id(order.id))

    def list_customer_orders(self, customer_id: str) -> list[OrderOut]:
        return [serialize_order(o) for o in self.order_repo.list_for_customer(customer_id)]

    def list_all_orders(self, status: str | None = None) -> list[OrderOut]:
        return [serialize_order(o) for o in self.order_repo.list_all(status=status)]

    def get_order_for_customer(self, order_id: str, customer_id: str) -> OrderOut:
        order = self.order_repo.get_by_id(order_id)
        if not order or order.customer_id != customer_id:
            raise NotFoundException("Order not found.")
        return serialize_order(order)

    def update_order_status(self, order_id: str, status: str) -> OrderOut:
        allowed = {"Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"}
        if status not in allowed:
            raise BadRequestException(f"Invalid status '{status}'.")
        order = self.order_repo.get_by_id(order_id)
        if not order:
            raise NotFoundException("Order not found.")
        order.status = status
        if status == "Delivered" and order.payment_method == "Cash on Delivery":
            order.payment_status = "Paid"
        if status == "Cancelled" and order.payment_status == "Paid":
            order.payment_status = "Refunded"
        self.db.commit()
        return serialize_order(self.order_repo.get_by_id(order_id))
