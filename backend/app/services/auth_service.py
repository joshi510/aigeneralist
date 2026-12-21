import secrets
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from app.core.exceptions import (
    BadRequestException,
    ConflictException,
    ForbiddenException,
    NotFoundException,
    UnauthorizedException,
)
from app.core.security import hash_password, verify_password
from app.models.user import Address, User
from app.repositories.user_repo import UserRepository
from app.schemas.auth import (
    AddressCreate,
    AddressUpdate,
    AdminCustomerOut,
    ChangePasswordRequest,
    CustomerRegisterRequest,
    ProfileUpdateRequest,
)


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = UserRepository(db)

    def authenticate_customer(self, email: str, password: str) -> User:
        user = self.repo.get_by_email(email)
        if not user or user.role != "customer" or not verify_password(password, user.password_hash):
            raise UnauthorizedException("Invalid email or password.")
        if user.status != "Active":
            raise ForbiddenException("Your customer account has been suspended.")
        return user

    def register_customer(self, payload: CustomerRegisterRequest) -> User:
        existing = self.repo.get_by_email(payload.email)
        if existing:
            raise ConflictException("An account with this email already exists.")
        user = User(
            name=payload.name.strip(),
            email=payload.email.strip().lower(),
            phone=payload.phone.strip(),
            password_hash=hash_password(payload.password),
            role="customer",
            status="Active",
        )
        self.repo.create(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def authenticate_admin(self, email: str, password: str) -> User:
        user = self.repo.get_by_email(email)
        if (
            not user
            or user.role not in ("admin", "super_admin")
            or not verify_password(password, user.password_hash)
        ):
            raise UnauthorizedException("Invalid administrator credentials.")
        if user.status != "Active":
            raise ForbiddenException("Administrator account is disabled.")
        return user

    def update_profile(self, user: User, payload: ProfileUpdateRequest) -> User:
        new_email = payload.email.strip().lower()
        if new_email != user.email.lower():
            other = self.repo.get_by_email(new_email)
            if other and other.id != user.id:
                raise ConflictException("Email is already in use by another account.")
        user.name = payload.name.strip()
        user.email = new_email
        user.phone = payload.phone.strip()
        self.db.commit()
        self.db.refresh(user)
        return user

    def change_password(self, user: User, payload: ChangePasswordRequest) -> None:
        if not verify_password(payload.current_password, user.password_hash):
            raise BadRequestException("Current password is incorrect.")
        user.password_hash = hash_password(payload.new_password)
        self.db.commit()

    def request_password_reset(self, email: str) -> str | None:
        user = self.repo.get_by_email(email)
        if not user or user.role != "customer":
            return None
        token = secrets.token_urlsafe(24)
        user.reset_token = token
        user.reset_token_expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
        self.db.commit()
        return token

    def reset_password(self, token: str, new_password: str) -> None:
        user = self.repo.get_by_reset_token(token)
        if not user or not user.reset_token_expires_at:
            raise BadRequestException("Invalid or expired password reset token.")
        expires_at = user.reset_token_expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at < datetime.now(timezone.utc):
            raise BadRequestException("Password reset token has expired.")
        user.password_hash = hash_password(new_password)
        user.reset_token = None
        user.reset_token_expires_at = None
        self.db.commit()

    def list_addresses(self, user_id: str) -> list[Address]:
        return self.repo.list_addresses(user_id)

    def create_address(self, user_id: str, payload: AddressCreate) -> Address:
        existing = self.repo.list_addresses(user_id)
        make_default = payload.is_default or len(existing) == 0
        if make_default:
            self.repo.clear_default_addresses(user_id)
        addr = Address(
            user_id=user_id,
            label=payload.label,
            full_name=payload.full_name,
            phone=payload.phone,
            street=payload.street,
            city=payload.city,
            state=payload.state,
            postal_code=payload.postal_code,
            country=payload.country,
            is_default=make_default,
        )
        self.repo.add_address(addr)
        self.db.commit()
        self.db.refresh(addr)
        return addr

    def update_address(self, user_id: str, address_id: str, payload: AddressUpdate) -> Address:
        addr = self.repo.get_address(address_id, user_id)
        if not addr:
            raise NotFoundException("Address not found.")
        if payload.is_default:
            self.repo.clear_default_addresses(user_id)
        for field, value in payload.model_dump().items():
            setattr(addr, field, value)
        self.db.commit()
        self.db.refresh(addr)
        return addr

    def delete_address(self, user_id: str, address_id: str) -> None:
        addr = self.repo.get_address(address_id, user_id)
        if not addr:
            raise NotFoundException("Address not found.")
        self.repo.delete_address(addr)
        self.db.commit()

    def list_admin_customers(self) -> list[AdminCustomerOut]:
        customers = self.repo.list_customers()
        result: list[AdminCustomerOut] = []
        for c in customers:
            valid_orders = [o for o in c.orders if o.status != "Cancelled"]
            spent = sum(float(o.total) for o in valid_orders)
            result.append(
                AdminCustomerOut(
                    id=c.id,
                    name=c.name,
                    email=c.email,
                    phone=c.phone,
                    status=c.status,
                    joined_at=c.created_at,
                    orders_count=len(c.orders),
                    total_spent=round(spent, 2),
                )
            )
        return result

    def toggle_customer_status(self, customer_id: str) -> AdminCustomerOut:
        user = self.repo.get_by_id(customer_id)
        if not user or user.role != "customer":
            raise NotFoundException("Customer not found.")
        user.status = "Suspended" if user.status == "Active" else "Active"
        self.db.commit()
        self.db.refresh(user)
        valid_orders = [o for o in user.orders if o.status != "Cancelled"]
        return AdminCustomerOut(
            id=user.id,
            name=user.name,
            email=user.email,
            phone=user.phone,
            status=user.status,
            joined_at=user.created_at,
            orders_count=len(user.orders),
            total_spent=round(sum(float(o.total) for o in valid_orders), 2),
        )
