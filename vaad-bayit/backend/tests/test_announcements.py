def test_public_can_list_announcements_without_login(client):
    resp = client.get("/api/announcements")
    assert resp.status_code == 200
    assert resp.get_json() == []


def test_resident_cannot_create_announcement(resident_client):
    resp = resident_client.post(
        "/api/announcements", json={"title": "t", "body": "b"}
    )
    assert resp.status_code == 403


def test_anonymous_cannot_create_announcement(client):
    resp = client.post("/api/announcements", json={"title": "t", "body": "b"})
    assert resp.status_code == 401


def test_admin_can_create_and_public_can_read(client, admin_client):
    resp = admin_client.post(
        "/api/announcements", json={"title": "הודעה", "body": "תוכן ההודעה"}
    )
    assert resp.status_code == 201

    resp = client.get("/api/announcements")
    assert resp.status_code == 200
    data = resp.get_json()
    assert len(data) == 1
    assert data[0]["title"] == "הודעה"


def test_admin_can_update_and_delete(admin_client):
    created = admin_client.post(
        "/api/announcements", json={"title": "a", "body": "b"}
    ).get_json()

    resp = admin_client.put(
        f"/api/announcements/{created['id']}", json={"title": "updated"}
    )
    assert resp.status_code == 200
    assert resp.get_json()["title"] == "updated"

    resp = admin_client.delete(f"/api/announcements/{created['id']}")
    assert resp.status_code == 204
