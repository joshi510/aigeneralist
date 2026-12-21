from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundException
from app.models.engagement import ContactMessage, NewsletterSubscriber, Review
from app.models.user import User
from app.repositories.catalog_repo import ProductRepository
from app.repositories.engagement_repo import EngagementRepository
from app.schemas.engagement import ContactCreateRequest, ReviewCreate, ReviewOut


class EngagementService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = EngagementRepository(db)
        self.prod_repo = ProductRepository(db)

    def _recalculate_product_rating(self, product_id: str) -> None:
        product = self.prod_repo.get_by_id(product_id)
        if not product:
            return
        approved = self.repo.list_reviews(product_id=product_id, status="Approved")
        if approved:
            avg = sum(r.rating for r in approved) / len(approved)
            product.rating = round(avg, 2)
            product.review_count = len(approved)
        else:
            product.review_count = 0

    def list_reviews(
        self, product_id: str | None = None, status: str | None = "Approved"
    ) -> list[ReviewOut]:
        rows = self.repo.list_reviews(product_id=product_id, status=status)
        return [ReviewOut.model_validate(r) for r in rows]

    def create_review(self, payload: ReviewCreate, user: User | None = None) -> ReviewOut:
        product = self.prod_repo.get_by_id(payload.product_id)
        if not product:
            raise NotFoundException("Product not found.")
        review = Review(
            product_id=product.id,
            user_id=user.id if user else None,
            product_name=product.name,
            customer_name=user.name if user else "Verified Shopper",
            rating=payload.rating,
            title=payload.title.strip(),
            comment=payload.comment.strip(),
            status="Approved",
        )
        self.repo.create_review(review)
        self.db.flush()
        self._recalculate_product_rating(product.id)
        self.db.commit()
        self.db.refresh(review)
        return ReviewOut.model_validate(review)

    def update_review_status(self, review_id: str, status: str) -> ReviewOut:
        review = self.repo.get_review(review_id)
        if not review:
            raise NotFoundException("Review not found.")
        review.status = status
        self.db.flush()
        self._recalculate_product_rating(review.product_id)
        self.db.commit()
        self.db.refresh(review)
        return ReviewOut.model_validate(review)

    def subscribe_newsletter(self, email: str) -> str:
        normalized = email.strip().lower()
        existing = self.repo.get_subscriber(normalized)
        if existing:
            return "You are already subscribed to the Atelier Dispatch."
        self.repo.create_subscriber(NewsletterSubscriber(email=normalized))
        self.db.commit()
        return "Subscribed to Atelier updates."

    def submit_contact(self, payload: ContactCreateRequest) -> str:
        self.repo.create_contact_message(
            ContactMessage(
                name=payload.name.strip(),
                email=payload.email.strip().lower(),
                subject=payload.subject.strip(),
                message=payload.message.strip(),
            )
        )
        self.db.commit()
        return "Message received. Our support team will reply within 1 business day."
