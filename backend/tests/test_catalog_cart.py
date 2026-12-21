def test_public_categories_and_product_filtering(client):
    cats = client.get("/api/v1/categories?active_only=true")
    assert cats.status_code == 200
    assert len(cats.json()) == 6

    prods = client.get("/api/v1/products?category=audio-tech&sort_by=price-asc")
    assert prods.status_code == 200
    data = prods.json()
    assert data["total"] == 4
    prices = [item["price"] for item in data["items"]]
    assert prices == sorted(prices)

    detail = client.get("/api/v1/products/studio-anc-wireless-headphones")
    assert detail.status_code == 200
    assert detail.json()["sku"] == "ATL-AUD-001"


def test_cart_sync_and_wishlist_toggle(customer_client):
    sync = customer_client.put(
        "/api/v1/cart/sync",
        json={"items": [{"productId": "prod-1", "variantId": "v-1a", "quantity": 2}]},
    )
    assert sync.status_code == 200
    assert len(sync.json()["items"]) == 1
    assert sync.json()["items"][0]["quantity"] == 2

    wish = customer_client.post("/api/v1/wishlist/toggle/prod-8")
    assert wish.status_code == 200
    assert any(p["id"] == "prod-8" for p in wish.json()["items"])

    wish_off = customer_client.post("/api/v1/wishlist/toggle/prod-8")
    assert wish_off.status_code == 200
    assert all(p["id"] != "prod-8" for p in wish_off.json()["items"])


def test_coupon_validation_and_engagement_endpoints(client):
    ok = client.post("/api/v1/coupons/validate", json={"code": "WELCOME10", "subtotal": 200})
    assert ok.status_code == 200
    assert ok.json()["code"] == "WELCOME10"

    low = client.post("/api/v1/coupons/validate", json={"code": "WELCOME10", "subtotal": 20})
    assert low.status_code == 400

    inactive = client.post("/api/v1/coupons/validate", json={"code": "FLASH50", "subtotal": 500})
    assert inactive.status_code == 400

    news = client.post("/api/v1/newsletter/subscribe", json={"email": "newfan@example.com"})
    assert news.status_code == 200

    contact = client.post(
        "/api/v1/contact",
        json={
            "name": "Alex",
            "email": "alex@example.com",
            "subject": "Order help",
            "message": "Checking shipping timelines.",
        },
    )
    assert contact.status_code == 201
