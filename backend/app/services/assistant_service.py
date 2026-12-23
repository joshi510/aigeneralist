import re
from datetime import date
from sqlalchemy.orm import Session

from app.models.user import User
from app.repositories.catalog_repo import ProductRepository
from app.repositories.order_repo import CouponRepository, OrderRepository
from app.schemas.engagement import (
    ChatLinkSuggestion,
    ChatOrderSuggestion,
    ChatProductSuggestion,
    ChatResponse,
)

STOP_WORDS = {
    "a", "an", "and", "are", "about", "any", "can", "do", "does", "find",
    "for", "give", "have", "hello", "help", "hi", "hey", "how", "i", "in",
    "is", "it", "looking", "me", "my", "of", "on", "or", "please", "product",
    "products", "recommend", "search", "show", "some", "tell", "the", "this",
    "to", "under", "below", "less", "than", "what", "which", "with", "you", "your",
}


class AssistantService:
    """Customer storefront chatbot answering product, order, and company questions."""

    def __init__(self, db: Session):
        self.db = db
        self.prod_repo = ProductRepository(db)
        self.order_repo = OrderRepository(db)
        self.coupon_repo = CouponRepository(db)

    def answer(self, message: str, current_user: User | None = None) -> ChatResponse:
        text = message.strip()
        lower = text.lower()

        # 1. Greetings
        if re.fullmatch(r"(hi|hello|hey|good morning|good evening|good afternoon)[!.\s]*", lower):
            return ChatResponse(
                reply=(
                    "Hello! I'm the Atelier Assistant. Ask me about products, pricing, stock, "
                    "your order status, shipping & returns, promo codes, or company info."
                ),
                intent="greeting",
                links=[
                    ChatLinkSuggestion(label="Browse Catalog", to="/products"),
                    ChatLinkSuggestion(label="FAQ", to="/faq"),
                ],
            )

        # 2. Order Status / Tracking Queries
        order_id_match = re.search(r"\b(ORD-\d{4}-\d+)\b", text, re.IGNORECASE)
        is_order_intent = bool(order_id_match) or bool(
            re.search(r"\b(orders?|track|tracking|shipments?|packages?)\b", lower)
        )
        if is_order_intent and not re.search(r"\b(shipping cost|shipping policy|free shipping)\b", lower):
            return self._handle_order_query(order_id_match.group(1).upper() if order_id_match else None, current_user)

        # 3. Promo / Coupon Queries
        if re.search(r"\b(coupons?|promos?|promo codes?|discounts?|vouchers?|welcome10)\b", lower):
            return self._handle_coupon_query()

        # 4. Company Info, Contact, Shipping, Returns, Payments
        if re.search(r"\b(shipping|delivery|express|same-day)\b", lower):
            return ChatResponse(
                reply=(
                    "Standard Delivery takes 3–5 business days ($9.99) and is free on orders over $150. "
                    "We also offer Express Air (1–2 days, $19.99) and Same-Day Courier ($29.99)."
                ),
                intent="company_shipping",
                links=[
                    ChatLinkSuggestion(label="View Cart", to="/cart"),
                    ChatLinkSuggestion(label="Shipping FAQ", to="/faq"),
                ],
            )

        if re.search(r"\b(returns?|refunds?|warranty|exchanges?)\b", lower):
            return ChatResponse(
                reply=(
                    "All Atelier products include a 30-day no-questions-asked return window and a "
                    "2-year hardware & craftsmanship warranty."
                ),
                intent="company_returns",
                links=[
                    ChatLinkSuggestion(label="Terms & Conditions", to="/terms"),
                    ChatLinkSuggestion(label="Contact Support", to="/contact"),
                ],
            )

        if re.search(r"\b(payments?|cod|cash on delivery|cards?|apple pay|wallets?)\b", lower):
            return ChatResponse(
                reply=(
                    "We accept Credit / Debit Cards (Visa, Mastercard, Amex), Digital Wallets "
                    "(Apple Pay, Google Pay, Shop Pay), and Cash on Delivery (COD)."
                ),
                intent="company_payment",
                links=[ChatLinkSuggestion(label="Go to Cart", to="/cart")],
            )

        if re.search(
            r"\b(about|company|atelier|contact|email|phone|address|location|office|support|hours|who are you)\b",
            lower,
        ):
            return ChatResponse(
                reply=(
                    "Atelier Commerce is a modern studio focused on precision audio, everyday carry, "
                    "workspace tools, and minimalist apparel. Reach us at support@ateliercommerce.com "
                    "or +1 (415) 890-4400 (Mon–Fri, 9am–6pm PT) — 500 Howard Street, San Francisco, CA 94105."
                ),
                intent="company_info",
                links=[
                    ChatLinkSuggestion(label="About Us", to="/about"),
                    ChatLinkSuggestion(label="Contact Page", to="/contact"),
                ],
            )

        # 5. Product Discovery & Recommendations
        return self._handle_product_query(lower)

    def _handle_order_query(self, order_id: str | None, current_user: User | None) -> ChatResponse:
        if not current_user:
            return ChatResponse(
                reply=(
                    "Please sign in to your customer account to view your personal order history, "
                    "live status, and tracking numbers."
                ),
                intent="order_auth_required",
                links=[ChatLinkSuggestion(label="Sign In", to="/login")],
            )

        orders = self.order_repo.list_for_customer(current_user.id)
        if order_id:
            match = next((o for o in orders if o.id.upper() == order_id), None)
            if not match:
                return ChatResponse(
                    reply=f"I couldn't find order {order_id} under your account ({current_user.email}).",
                    intent="order_not_found",
                    links=[ChatLinkSuggestion(label="View My Orders", to="/account/orders")],
                )
            tracking_note = f" Tracking #: {match.tracking_number}." if match.tracking_number else ""
            return ChatResponse(
                reply=(
                    f"Order {match.id} is currently {match.status} "
                    f"(Payment: {match.payment_status}, Total: ${float(match.total):.2f}).{tracking_note}"
                ),
                intent="order_detail",
                orders=[
                    ChatOrderSuggestion(
                        id=match.id,
                        status=match.status,
                        payment_status=match.payment_status,
                        total=float(match.total),
                        tracking_number=match.tracking_number,
                        created_at=match.created_at,
                    )
                ],
                links=[ChatLinkSuggestion(label="Track Order", to=f"/account/orders/{match.id}")],
            )

        if not orders:
            return ChatResponse(
                reply="You haven't placed any orders yet. Explore our catalog whenever you're ready!",
                intent="order_empty",
                links=[ChatLinkSuggestion(label="Shop Collection", to="/products")],
            )

        recent = orders[:3]
        return ChatResponse(
            reply=f"Here are your {len(recent)} most recent order(s):",
            intent="order_list",
            orders=[
                ChatOrderSuggestion(
                    id=o.id,
                    status=o.status,
                    payment_status=o.payment_status,
                    total=float(o.total),
                    tracking_number=o.tracking_number,
                    created_at=o.created_at,
                )
                for o in recent
            ],
            links=[ChatLinkSuggestion(label="All Orders", to="/account/orders")],
        )

    def _handle_coupon_query(self) -> ChatResponse:
        coupons = self.coupon_repo.list_all()
        today = date.today()
        active = [
            c
            for c in coupons
            if c.status == "Active" and (c.expiry_date is None or c.expiry_date >= today)
        ]
        if not active:
            return ChatResponse(
                reply="There are no active promo codes right now, but orders over $150 receive free standard shipping.",
                intent="coupon_info",
            )
        formatted = ", ".join(
            f"{c.code} ({int(c.value)}% off" if c.type == "percentage" else f"{c.code} (${float(c.value):.0f} off"
            for c in active[:3]
        )
        # Close each parenthesis cleanly
        parts = []
        for c in active[:3]:
            val_desc = f"{int(c.value)}% off" if c.type == "percentage" else f"${float(c.value):.0f} off"
            min_desc = f" on ${float(c.min_order_amount):.0f}+" if c.min_order_amount else ""
            parts.append(f"{c.code} ({val_desc}{min_desc})")
        return ChatResponse(
            reply=f"Active promo codes you can apply in Cart or Checkout: {'; '.join(parts)}.",
            intent="coupon_info",
            links=[ChatLinkSuggestion(label="Apply in Cart", to="/cart")],
        )

    def _handle_product_query(self, lower: str) -> ChatResponse:
        price_match = re.search(r"(?:under|below|less than|max)\s*\$?\s*(\d+)", lower)
        max_price = float(price_match.group(1)) if price_match else None

        products, _ = self.prod_repo.list_filtered(
            include_drafts=False,
            max_price=max_price,
            sort_by="bestselling" if ("best" in lower or "popular" in lower) else "featured",
            per_page=100,
        )

        if "trending" in lower:
            matched = [p for p in products if p.is_trending]
            intro = "Here are our trending products right now:"
        elif "new" in lower or "arrival" in lower or "latest" in lower:
            matched = [p for p in products if p.is_new_arrival]
            intro = "Here are our newest arrivals:"
        elif "best" in lower or "top" in lower or "popular" in lower:
            matched = [p for p in products if p.is_best_seller]
            intro = "Here are our best-selling essentials:"
        else:
            tokens = [t for t in re.findall(r"[a-z0-9]+", lower) if t not in STOP_WORDS and not t.isdigit()]
            if tokens:
                scored: list[tuple[int, object]] = []
                for p in products:
                    haystack = " ".join([
                        p.name,
                        p.brand,
                        p.category.name if p.category else "",
                        p.short_description,
                        p.description,
                    ]).lower()
                    score = sum(1 for tok in tokens if tok in haystack)
                    if score > 0:
                        scored.append((score, p))
                scored.sort(key=lambda pair: pair[0], reverse=True)
                matched = [pair[1] for pair in scored]
                intro = "Here is what I found in our catalog:"
            else:
                matched = [p for p in products if p.is_featured] or products
                intro = "Here are some featured Atelier products:"

        top = matched[:4]
        if not top:
            return ChatResponse(
                reply=(
                    "I couldn't find an exact product match. Try searching our full catalog or "
                    "ask about Audio & Tech, Everyday Carry, Desk & Workspace, Apparel, Home & Living, or Footwear."
                ),
                intent="product_not_found",
                links=[ChatLinkSuggestion(label="Browse All Products", to="/products")],
            )

        return ChatResponse(
            reply=intro,
            intent="product_search",
            products=[
                ChatProductSuggestion(
                    id=p.id,
                    name=p.name,
                    slug=p.slug,
                    brand=p.brand,
                    price=float(p.price),
                    stock=p.stock,
                    image=(p.images or [""])[0],
                    category_name=p.category.name if p.category else "",
                )
                for p in top
            ],
            links=[ChatLinkSuggestion(label="View Full Catalog", to="/products")],
        )
