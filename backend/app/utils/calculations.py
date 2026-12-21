from decimal import Decimal, ROUND_HALF_UP

TAX_RATE = Decimal("0.08")

SHIPPING_METHODS: dict[str, dict] = {
    "standard": {"name": "Standard Delivery", "price": Decimal("9.99"), "free_threshold": Decimal("150.00")},
    "express": {"name": "Express Air", "price": Decimal("19.99"), "free_threshold": None},
    "priority": {"name": "Same-Day Courier", "price": Decimal("29.99"), "free_threshold": None},
}


def round_money(value: Decimal) -> float:
    return float(value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def calculate_order_totals(
    items: list[dict],
    coupon=None,
    shipping_method_id: str = "standard",
) -> dict[str, float]:
    subtotal = sum(
        (Decimal(str(item["price"])) * Decimal(str(item["quantity"])) for item in items),
        Decimal("0.00"),
    )

    discount = Decimal("0.00")
    if coupon and subtotal > Decimal("0.00"):
        min_amount = Decimal(str(coupon.min_order_amount or 0))
        if subtotal >= min_amount:
            if coupon.type == "percentage":
                raw = (subtotal * Decimal(str(coupon.value))) / Decimal("100")
                max_disc = Decimal(str(coupon.max_discount)) if coupon.max_discount else None
                discount = min(raw, max_disc) if max_disc else raw
            elif coupon.type == "fixed":
                discount = min(subtotal, Decimal(str(coupon.value)))

    discounted_subtotal = max(Decimal("0.00"), subtotal - discount)

    method = SHIPPING_METHODS.get(shipping_method_id, SHIPPING_METHODS["standard"])
    if discounted_subtotal <= Decimal("0.00"):
        shipping = Decimal("0.00")
    elif method["free_threshold"] and discounted_subtotal >= method["free_threshold"]:
        shipping = Decimal("0.00")
    else:
        shipping = method["price"]

    tax = (discounted_subtotal * TAX_RATE).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    total = discounted_subtotal + shipping + tax

    return {
        "subtotal": round_money(subtotal),
        "discount": round_money(discount),
        "shipping": round_money(shipping),
        "tax": round_money(tax),
        "total": round_money(total),
    }
