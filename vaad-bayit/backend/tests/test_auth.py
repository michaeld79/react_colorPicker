def test_login_success(client, admin_user):
    resp = client.post(
        "/api/auth/login", json={"email": admin_user.email, "password": "password123"}
    )
    assert resp.status_code == 200
    assert resp.get_json()["email"] == admin_user.email


def test_login_wrong_password(client, admin_user):
    resp = client.post(
        "/api/auth/login", json={"email": admin_user.email, "password": "wrong"}
    )
    assert resp.status_code == 401


def test_me_requires_session(client):
    resp = client.get("/api/auth/me")
    assert resp.status_code == 401


def test_me_after_login(admin_client, admin_user):
    resp = admin_client.get("/api/auth/me")
    assert resp.status_code == 200
    assert resp.get_json()["email"] == admin_user.email


def test_logout_clears_session(admin_client):
    assert admin_client.get("/api/auth/me").status_code == 200
    resp = admin_client.post("/api/auth/logout")
    assert resp.status_code == 200
    assert admin_client.get("/api/auth/me").status_code == 401


def test_blocked_user_cannot_login(app, client, resident_user):
    from app.extensions import db
    from app.models.user import User

    with app.app_context():
        user = db.session.get(User, resident_user.id)
        user.is_active = False
        db.session.commit()

    resp = client.post(
        "/api/auth/login", json={"email": resident_user.email, "password": "password123"}
    )
    assert resp.status_code == 403


def test_change_password_flow(resident_client, resident_user):
    resp = resident_client.put(
        "/api/auth/change-password",
        json={"new_password": "abc", "confirm_password": "abc"},
    )
    assert resp.status_code == 400

    resp = resident_client.put(
        "/api/auth/change-password",
        json={"new_password": "newpass1", "confirm_password": "different"},
    )
    assert resp.status_code == 400

    resp = resident_client.put(
        "/api/auth/change-password",
        json={"new_password": "newpass1", "confirm_password": "newpass1"},
    )
    assert resp.status_code == 200
    assert resp.get_json()["must_change_password"] is False
