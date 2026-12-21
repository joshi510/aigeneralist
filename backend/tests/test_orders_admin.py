def test_checkout_order_creation_decrements_stock_and_clears_cart(customer_client):
    # Add item to cart first
    customer_client.put(
        "/api/v1/cart/sync",
        json={"items": [{"productId": "prod-1", "variantId": "v-1a", "quantity": 2}]},
    )

    before_prod = customer_client.get("/api/v1/products/studio-anc-wireless-headphones").json()
    before_stock = before_prod["stock"]

    order_res = customer_client.post(
        "/api/v1/orders",
        json={
            "shippingAddress": {
                "fullName": "Elena Vance",
                "phone": "+1 (415) 890-3321",
                "street": "742 Evergreen Terrace",
                "city": "San Francisco",
                "state": "CA",
                "postalCode": "94107",
                "country": "United States",
            },
            "shippingMethodId": "standard",
            "paymentMethod": "Credit / Debit Card",
            "couponCode": "WELCOME10",
            "items": [{"productId": "prod-1", "variantId": "v-1a", "quantity": 2}],
        },
    )
    assert order_res.status_code == 201
    order = order_res.json()
    assert order["subtotal"] == 598.0
    assert order["discount"] == 59.8
    assert order["shipping"] == 0.0
    assert order["paymentStatus"] == "Paid"

    after_prod = customer_client.get("/api/v1/products/studio-anc-wireless-headphones").json()
    assert after_prod["stock"] == before_stock - 2

    cart_after = customer_client.get("/api/v1/cart").json()
    assert cart_after["items"] == []


def test_admin_crud_inventory_orders_reviews_and_analytics(admin_client):
    # Create category
    cat = admin_client.post(
        "/api/v1/admin/categories",
        json={"name": "Lighting", "description": "Studio lamps", "status": "Active", "featured": True},
    )
    assert cat.status_code == 201
    cat_id = cat.json()["id"]

    # Create product
    prod = admin_client.post(
        "/api/v1/admin/products",
        json={
            "name": "Desk Beam Light",
            "sku": "ATL-LGT-900",
            "brand": "Lumina",
            "categoryId": cat_id,
            "price": 120.0,
            "stock": 10,
            "status": "Active",
            "shortDescription": "Minimalist light",
            "description": "Full studio light.",
            "images": [],
        },
    )
    assert prod.status_code == 201
    prod_id = prod.json()["id"]

    # Adjust stock to 0 -> becomes Out of Stock
    stock_res = admin_client.patch(f"/api/v1/admin/products/{prod_id}/stock", json={"stock": 0})
    assert stock_res.status_code == 200
    assert stock_res.json()["status"] == "Out of Stock"

    # Update order status to Cancelled -> Paid becomes Refunded
    ord_res = admin_client.patch("/api/v1/admin/orders/ORD-2026-1047/status", json={"status": "Cancelled"})
    assert ord_res.status_code == 200
    assert ord_res.json()["paymentStatus"] == "Refunded"

    # Moderate review
    rev_res = admin_client.patch("/api/v1/admin/reviews/rev-3/status", json={"status": "Approved"})
    assert rev_res.status_code == 200
    assert rev_res.json()["status"] == "Approved"

    # Analytics endpoint
    analytics = admin_client.get("/api/v1/admin/analytics")
    assert analytics.status_code == 200
    assert "summary" in analytics.json()
    assert "categoryDistribution" in analytics.json()
