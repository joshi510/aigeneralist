from datetime import datetime
from pydantic import Field

from app.schemas.common import CamelModel


class CategoryBase(CamelModel):
    name: str = Field(min_length=2, max_length=120)
    slug: str | None = Field(default=None, max_length=140)
    description: str = Field(default="", max_length=1000)
    image: str = Field(default="", max_length=500)
    status: str = Field(default="Active")
    featured: bool = True


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(CategoryBase):
    pass


class CategoryOut(CamelModel):
    id: str
    name: str
    slug: str
    description: str
    image: str
    status: str
    featured: bool
    product_count: int = 0
    created_at: datetime


class VariantInput(CamelModel):
    id: str | None = None
    name: str = Field(min_length=1, max_length=120)
    color_hex: str | None = "#0f172a"
    price: float = Field(gt=0)
    stock: int = Field(ge=0)
    sku: str = Field(min_length=2, max_length=80)


class VariantOut(CamelModel):
    id: str
    name: str
    color_hex: str | None
    price: float
    stock: int
    sku: str


class SpecificationItem(CamelModel):
    label: str
    value: str


class ProductCreate(CamelModel):
    name: str = Field(min_length=2, max_length=200)
    slug: str | None = Field(default=None, max_length=220)
    sku: str = Field(min_length=2, max_length=80)
    brand: str = Field(min_length=1, max_length=120)
    category_id: str
    price: float = Field(gt=0)
    compare_at_price: float | None = Field(default=None, gt=0)
    stock: int = Field(ge=0)
    status: str = "Active"
    is_featured: bool = True
    is_trending: bool = False
    is_best_seller: bool = False
    is_new_arrival: bool = True
    is_recommended: bool = True
    short_description: str = Field(default="", max_length=500)
    description: str = ""
    images: list[str] = []
    variants: list[VariantInput] = []
    specifications: list[SpecificationItem] = []


class ProductUpdate(ProductCreate):
    pass


class ProductStockUpdate(CamelModel):
    stock: int = Field(ge=0)


class ProductOut(CamelModel):
    id: str
    name: str
    slug: str
    sku: str
    brand: str
    category_id: str
    category_name: str
    category_slug: str
    price: float
    compare_at_price: float | None
    rating: float
    review_count: int
    sold_count: int
    stock: int
    status: str
    is_featured: bool
    is_trending: bool
    is_best_seller: bool
    is_new_arrival: bool
    is_recommended: bool
    short_description: str
    description: str
    images: list[str]
    variants: list[VariantOut]
    specifications: list[SpecificationItem]
    created_at: datetime


class PaginatedProductsOut(CamelModel):
    items: list[ProductOut]
    total: int
    page: int
    per_page: int
