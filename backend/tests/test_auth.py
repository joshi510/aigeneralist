def test_health_check(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_customer_register_login_refresh_and_logout(client):
    # Register new user
    reg = client.post(
        "/api/v1/auth/customer/register",
        json={
            "name": "Test Buyer",
            "email": "buyer@example.com",
            "password": "secret123",
            "phone": "+1 555 000 1111",
        },
    )
    assert reg.status_code == 201
    assert reg.json()["user"]["email"] == "buyer@example.com"
    assert "atelier_customer_access" in reg.cookies
    assert "atelier_customer_refresh" in reg.cookies

    # Duplicate email conflict
    dup = client.post(
        "/api/v1/auth/customer/register",
        json={"name": "Dup", "email": "buyer@example.com", "password": "secret123"},
    )
    assert dup.status_code == 409

    # Protected /me works via HTTP-only cookie
    me = client.get("/api/v1/auth/customer/me")
    assert me.status_code == 200
    assert me.json()["user"]["name"] == "Test Buyer"

    # Refresh token works
    ref = client.post("/api/v1/auth/customer/refresh")
    assert ref.status_code == 200

    # Logout clears session
    out = client.post("/api/v1/auth/customer/logout")
    assert out.status_code == 200
    me_after = client.get("/api/v1/auth/customer/me")
    assert me_after.status_code == 401


def test_role_isolation_customer_cannot_access_admin(customer_client):
    res = customer_client.get("/api/v1/admin/orders")
    assert res.status_code == 401


def test_admin_cannot_access_customer_private_routes(admin_client):
    res = admin_client.get("/api/v1/customer/addresses")
    assert res.status_code == 401


def test_customer_profile_password_and_addresses(customer_client):
    prof = customer_client.put(
        "/api/v1/customer/profile",
        json={"name": "Elena Vance Updated", "email": "elena.vance@example.com", "phone": "+1 415 000 9999"},
    )
    assert prof.status_code == 200
    assert prof.json()["name"] == "Elena Vance Updated"

    addr = customer_client.post(
        "/api/v1/customer/addresses",
        json={
            "label": "Studio",
            "fullName": "Elena Vance",
            "phone": "+1 415 890 3321",
            "street": "101 Market St",
            "city": "San Francisco",
            "state": "CA",
            "postalCode": "94105",
            "country": "United States",
            "isDefault": True,
        },
    )
    assert addr.status_code == 201
    addr_id = addr.json()["id"]

    listed = customer_client.get("/api/v1/customer/addresses")
    assert listed.status_code == 200
    assert any(a["id"] == addr_id for a in listed.json())

    deleted = customer_client.delete(f"/api/v1/customer/addresses/{addr_id}")
    assert deleted.status_code == 200


def test_forgot_and_reset_password_flow(client, db_session):
    from app.models.user import User
    from sqlalchemy import select

    res = client.post(
        "/api/v1/auth/customer/forgot-password",
        json={"email": "elena.vance@example.com"},
    )
    assert res.status_code == 200

    user = db_session.scalar(select(User).where(User.email == "elena.vance@example.com"))
    assert user.reset_token is not None

    reset_res = client.post(
        "/api/v1/auth/customer/reset-password",
        json={"token": user.reset_token, "password": "newpassword123"},
    )
    assert reset_res.status_code == 200

    login_res = client.post(
        "/api/v1/auth/customer/login",
        json={"email": "elena.vance@example.com", "password": "newpassword123"},
    )
    assert login_res.status_code == 200
