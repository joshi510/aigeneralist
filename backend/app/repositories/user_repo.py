from sqlalchemy import select, update
from sqlalchemy.orm import Session, selectinload

from app.models.user import Address, User


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, user_id: str) -> User | None:
        stmt = select(User).options(selectinload(User.addresses)).where(User.id == user_id)
        return self.db.scalar(stmt)

    def get_by_email(self, email: str) -> User | None:
        stmt = (
            select(User)
            .options(selectinload(User.addresses))
            .where(User.email.ilike(email.strip()))
        )
        return self.db.scalar(stmt)

    def get_by_reset_token(self, token: str) -> User | None:
        stmt = select(User).where(User.reset_token == token)
        return self.db.scalar(stmt)

    def list_customers(self) -> list[User]:
        stmt = (
            select(User)
            .options(selectinload(User.orders))
            .where(User.role == "customer")
            .order_by(User.created_at.desc())
        )
        return list(self.db.scalars(stmt).all())

    def create(self, user: User) -> User:
        self.db.add(user)
        self.db.flush()
        return user

    def get_address(self, address_id: str, user_id: str) -> Address | None:
        stmt = select(Address).where(Address.id == address_id, Address.user_id == user_id)
        return self.db.scalar(stmt)

    def list_addresses(self, user_id: str) -> list[Address]:
        stmt = (
            select(Address)
            .where(Address.user_id == user_id)
            .order_by(Address.is_default.desc(), Address.created_at.asc())
        )
        return list(self.db.scalars(stmt).all())

    def clear_default_addresses(self, user_id: str) -> None:
        stmt = update(Address).where(Address.user_id == user_id).values(is_default=False)
        self.db.execute(stmt)

    def add_address(self, address: Address) -> Address:
        self.db.add(address)
        self.db.flush()
        return address

    def delete_address(self, address: Address) -> None:
        self.db.delete(address)
        self.db.flush()
