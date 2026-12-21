from pydantic import Field

from app.schemas.common import CamelModel
from app.schemas.catalog import ProductOut


class CartSyncItemInput(CamelModel):
    product_id: str
    variant_id: str = "default"
    quantity: int = Field(ge=1, le=99)


class CartSyncRequest(CamelModel):
    items: list[CartSyncItemInput] = []


class CartQuantityUpdate(CamelModel):
    quantity: int = Field(ge=0, le=99)


class CartItemOut(CamelModel):
    key: str
    product_id: str
    slug: str
    name: str
    brand: str
    image: str
    variant_id: str
    variant_name: str
    sku: str
    price: float
    max_stock: int
    quantity: int


class CartOut(CamelModel):
    items: list[CartItemOut]


class WishlistOut(CamelModel):
    items: list[ProductOut]
