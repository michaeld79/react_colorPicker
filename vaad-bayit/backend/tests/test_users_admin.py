def test_register_resident_default_password(app, admin_client):
    from app.models.user import User

    resp = admin_client.post(
        "/api/users",
        json={
            "email": "new-resident@test.local",
            "full_name": "דייר חדש",
            "floor": "2",
            "apartment_number": "5",
        },
    )
    assert resp.status_code == 201
    data = resp.get_json()
    assert data["must_change_password"] is True
    assert "password" not in data
    assert "password_hash" not in data

    with app.app_context():
        user = User.query.filter_by(email="new-resident@test.local").first()
        assert user.check_password("12345678")


def test_resident_cannot_register_users(resident_client):
    resp = resident_client.post(
        "/api/users", json={"email": "x@test.local", "full_name": "x"}
    )
    assert resp.status_code == 403


def test_reset_password_returns_valid_temp_password(app, admin_client, resident_user):
    from app.models.user import User

    resp = admin_client.post(f"/api/users/{resident_user.id}/reset-password")
    assert resp.status_code == 200
    data = resp.get_json()
    temp_password = data["temporary_password"]
    assert len(temp_password) >= 8
    assert data["user"]["must_change_password"] is True

    with app.app_context():
        user = User.query.get(resident_user.id)
        assert user.check_password(temp_password)


def test_block_user_prevents_login(admin_client, client, resident_user):
    resp = admin_client.put(f"/api/users/{resident_user.id}/block", json={"is_active": False})
    assert resp.status_code == 200
    assert resp.get_json()["is_active"] is False

    login_resp = client.post(
        "/api/auth/login",
        json={"email": resident_user.email, "password": "password123"},
    )
    assert login_resp.status_code == 403


def test_admin_cannot_block_self(admin_client, admin_user):
    resp = admin_client.put(f"/api/users/{admin_user.id}/block", json={"is_active": False})
    assert resp.status_code == 400


def test_promote_resident_to_admin(admin_client, resident_user):
    resp = admin_client.put(f"/api/users/{resident_user.id}", json={"role": "admin"})
    assert resp.status_code == 200
    assert resp.get_json()["role"] == "admin"
