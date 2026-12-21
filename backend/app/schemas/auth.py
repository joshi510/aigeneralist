from datetime import datetime
from pydantic import EmailStr, Field

from app.schemas.common import CamelModel


class AddressBase(CamelModel):
    label: str = Field(default="Home", min_length=1, max_length=50)
    full_name: str = Field(min_length=1, max_length=120)
    phone: str = Field(min_length=4, max_length=40)
    street: str = Field(min_length=3, max_length=255)
    city: str = Field(min_length=1, max_length=100)
    state: str = Field(min_length=1, max_length=100)
    postal_code: str = Field(min_length=2, max_length=30)
    country: str = Field(default="United States", min_length=2, max_length=100)
    is_default: bool = False


class AddressCreate(AddressBase):
    pass


class AddressUpdate(AddressBase):
    pass


class AddressOut(AddressBase):
    id: str
    user_id: str
    created_at: datetime


class UserOut(CamelModel):
    id: str
    name: str
    email: EmailStr
    phone: str
    role: str
    status: str
    created_at: datetime


class CustomerLoginRequest(CamelModel):
    email: EmailStr
    password: str = Field(min_length=6)


class CustomerRegisterRequest(CamelModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    phone: str = Field(default="", max_length=40)


class AdminLoginRequest(CamelModel):
    email: EmailStr
    password: str = Field(min_length=6)


class ForgotPasswordRequest(CamelModel):
    email: EmailStr


class ResetPasswordRequest(CamelModel):
    token: str = Field(min_length=4)
    password: str = Field(min_length=6, max_length=128)


class ProfileUpdateRequest(CamelModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=40)


class ChangePasswordRequest(CamelModel):
    current_password: str = Field(min_length=6)
    new_password: str = Field(min_length=6, max_length=128)


class CustomerAuthResponse(CamelModel):
    user: UserOut
    addresses: list[AddressOut] = []


class AdminAuthResponse(CamelModel):
    admin: UserOut


class AdminCustomerOut(CamelModel):
    id: str
    name: str
    email: EmailStr
    phone: str
    status: str
    joined_at: datetime
    orders_count: int
    total_spent: float
