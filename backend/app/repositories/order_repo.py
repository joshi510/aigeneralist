from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.order import Coupon, Order


class OrderRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_all(self, status: str | None = None) -> list[Order]:
        stmt = select(Order).options(selectinload(Order.items)).order_by(Order.created_at.desc())
        if status and status != "All":
            stmt = stmt.where(Order.status == status)
        return list(self.db.scalars(stmt).all())

    def list_for_customer(self, customer_id: str) -> list[Order]:
        stmt = (
            select(Order)
            .options(selectinload(Order.items))
            .where(Order.customer_id == customer_id)
            .order_by(Order.created_at.desc())
        )
        return list(self.db.scalars(stmt).all())

    def get_by_id(self, order_id: str) -> Order | None:
        stmt = select(Order).options(selectinload(Order.items)).where(Order.id == order_id)
        return self.db.scalar(stmt)

    def create(self, order: Order) -> Order:
        self.db.add(order)
        self.db.flush()
        return order


class CouponRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_all(self) -> list[Coupon]:
        stmt = select(Coupon).order_by(Coupon.created_at.desc())
        return list(self.db.scalars(stmt).all())

    def get_by_id(self, coupon_id: str) -> Coupon | None:
        return self.db.scalar(select(Coupon).where(Coupon.id == coupon_id))

    def get_by_code(self, code: str) -> Coupon | None:
        return self.db.scalar(select(Coupon).where(Coupon.code.ilike(code.strip())))

    def create(self, coupon: Coupon) -> Coupon:
        self.db.add(coupon)
        self.db.flush()
        return coupon

    def delete(self, coupon: Coupon) -> None:
        self.db.delete(coupon)
        self.db.flush()
