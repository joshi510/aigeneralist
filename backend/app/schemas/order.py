from datetime import date, datetime
from pydantic import EmailStr, Field

from app.schemas.common import CamelModel


class CouponBase(CamelModel):
    code: str = Field(min_length=2, max_length=50)
    type: str = Field(pattern="^(percentage|fixed)$")
    value: float = Field(gt=0)
    min_order_amount: float = Field(default=0, ge=0)
    max_discount: float | None = Field(default=None, ge=0)
    expiry_date: date | None = None
    status: str = Field(default="Active")


class CouponCreate(CouponBase):
    pass


class CouponUpdate(CouponBase):
    pass


class CouponOut(CouponBase):
    id: str
    usage_count: int
    created_at: datetime


class CouponValidateRequest(CamelModel):
    code: str = Field(min_length=1, max_length=50)
    subtotal: float = Field(default=0, ge=0)


class OrderItemCreate(CamelModel):
    product_id: str
    variant_id: str | None = None
    variant_name: str = "Standard"
    quantity: int = Field(ge=1, le=99)


class OrderShippingAddress(CamelModel):
    full_name: str
    phone: str
    street: str
    city: str
    state: str
    postal_code: str
    country: str = "United States"


class OrderCreate(CamelModel):
    shipping_address: OrderShippingAddress
    shipping_method_id: str = "standard"
    payment_method: str = "Credit / Debit Card"
    coupon_code: str | None = None
    items: list[OrderItemCreate] = Field(min_length=1)


class OrderStatusUpdate(CamelModel):
    status: str


class OrderItemOut(CamelModel):
    product_id: str | None
    name: str
    variant_name: str
    sku: str
    price: float
    quantity: int
    image: str


class OrderOut(CamelModel):
    id: str
    customer_id: str | None
    customer_name: str
    customer_email: EmailStr
    created_at: datetime
    status: str
    payment_method: str
    payment_status: str
    shipping_method: str
    tracking_number: str | None
    shipping_address: dict
    coupon_code: str | None
    subtotal: float
    discount: float
    shipping: float
    tax: float
    total: float
    items: list[OrderItemOut]
