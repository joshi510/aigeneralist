from datetime import datetime
from pydantic import EmailStr, Field

from app.schemas.common import CamelModel


class ReviewCreate(CamelModel):
    product_id: str
    rating: int = Field(ge=1, le=5)
    title: str = Field(min_length=2, max_length=200)
    comment: str = Field(min_length=3, max_length=2000)


class ReviewStatusUpdate(CamelModel):
    status: str = Field(pattern="^(Approved|Pending|Rejected)$")


class ReviewOut(CamelModel):
    id: str
    product_id: str
    product_name: str
    customer_name: str
    rating: int
    title: str
    comment: str
    created_at: datetime
    status: str


class NewsletterSubscribeRequest(CamelModel):
    email: EmailStr


class ContactCreateRequest(CamelModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    subject: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=5, max_length=4000)


class MessageResponse(CamelModel):
    message: str


class ChatRequest(CamelModel):
    message: str = Field(min_length=1, max_length=1000)


class ChatProductSuggestion(CamelModel):
    id: str
    name: str
    slug: str
    brand: str
    price: float
    stock: int
    image: str
    category_name: str


class ChatOrderSuggestion(CamelModel):
    id: str
    status: str
    payment_status: str
    total: float
    tracking_number: str | None = None
    created_at: datetime


class ChatLinkSuggestion(CamelModel):
    label: str
    to: str


class ChatResponse(CamelModel):
    reply: str
    intent: str
    products: list[ChatProductSuggestion] = []
    orders: list[ChatOrderSuggestion] = []
    links: list[ChatLinkSuggestion] = []
