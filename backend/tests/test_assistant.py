def test_assistant_product_and_company_queries(client):
    # Product query with price filter
    prod_res = client.post(
        "/api/v1/assistant/chat",
        json={"message": "Show me headphones under $350"},
    )
    assert prod_res.status_code == 200
    data = prod_res.json()
    assert data["intent"] == "product_search"
    assert len(data["products"]) >= 1
    assert any("Headphones" in p["name"] for p in data["products"])

    # Company info query
    comp_res = client.post(
        "/api/v1/assistant/chat",
        json={"message": "What is your contact email and company address?"},
    )
    assert comp_res.status_code == 200
    assert comp_res.json()["intent"] == "company_info"
    assert "support@ateliercommerce.com" in comp_res.json()["reply"]

    # Promo code query
    promo_res = client.post(
        "/api/v1/assistant/chat",
        json={"message": "Any discount promo codes available?"},
    )
    assert promo_res.status_code == 200
    assert "WELCOME10" in promo_res.json()["reply"]


def test_assistant_order_requires_auth(client):
    anon = client.post("/api/v1/assistant/chat", json={"message": "Track my order"})
    assert anon.status_code == 200
    assert anon.json()["intent"] == "order_auth_required"


def test_assistant_order_authenticated(customer_client):
    authed = customer_client.post(
        "/api/v1/assistant/chat",
        json={"message": "Check order ORD-2026-1048"},
    )
    assert authed.status_code == 200
    body = authed.json()
    assert body["intent"] == "order_detail"
    assert body["orders"][0]["id"] == "ORD-2026-1048"
    assert body["orders"][0]["status"] == "Delivered"
