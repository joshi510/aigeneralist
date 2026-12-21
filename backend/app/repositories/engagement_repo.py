from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.engagement import ContactMessage, NewsletterSubscriber, Review


class EngagementRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_reviews(self, product_id: str | None = None, status: str | None = None) -> list[Review]:
        stmt = select(Review).order_by(Review.created_at.desc())
        if product_id:
            stmt = stmt.where(Review.product_id == product_id)
        if status and status != "All":
            stmt = stmt.where(Review.status == status)
        return list(self.db.scalars(stmt).all())

    def get_review(self, review_id: str) -> Review | None:
        return self.db.scalar(select(Review).where(Review.id == review_id))

    def create_review(self, review: Review) -> Review:
        self.db.add(review)
        self.db.flush()
        return review

    def get_subscriber(self, email: str) -> NewsletterSubscriber | None:
        return self.db.scalar(
            select(NewsletterSubscriber).where(NewsletterSubscriber.email.ilike(email.strip()))
        )

    def create_subscriber(self, subscriber: NewsletterSubscriber) -> NewsletterSubscriber:
        self.db.add(subscriber)
        self.db.flush()
        return subscriber

    def create_contact_message(self, msg: ContactMessage) -> ContactMessage:
        self.db.add(msg)
        self.db.flush()
        return msg
