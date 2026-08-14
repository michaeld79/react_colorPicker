import pytest

from app.extensions import db as _db
from app.models.document import Document


@pytest.fixture
def document(app, admin_user):
    with app.app_context():
        doc = Document(
            title="תקנון",
            stored_filename="x.pdf",
            original_filename="תקנון.pdf",
            file_path="/tmp/x.pdf",
            uploaded_by=admin_user.id,
        )
        _db.session.add(doc)
        _db.session.commit()
        _db.session.refresh(doc)
        _db.session.expunge(doc)
    return doc


def test_sign_document_success(resident_client, document):
    resp = resident_client.post(f"/api/documents/{document.id}/sign")
    assert resp.status_code == 201
    assert resp.get_json()["ip_address"] is not None


def test_sign_document_twice_conflicts(resident_client, document):
    first = resident_client.post(f"/api/documents/{document.id}/sign")
    assert first.status_code == 201

    second = resident_client.post(f"/api/documents/{document.id}/sign")
    assert second.status_code == 409


def test_signatures_roster_separates_signed_and_not_signed(
    admin_client, resident_client, document, resident_user, admin_user
):
    resident_client.post(f"/api/documents/{document.id}/sign")

    resp = admin_client.get(f"/api/documents/{document.id}/signatures")
    assert resp.status_code == 200
    data = resp.get_json()

    signed_ids = {s["user_id"] for s in data["signed"]}
    not_signed_ids = {u["id"] for u in data["not_signed"]}

    assert resident_user.id in signed_ids
    assert resident_user.id not in not_signed_ids
    assert admin_user.id in not_signed_ids


def test_resident_cannot_view_signatures_roster(resident_client, document):
    resp = resident_client.get(f"/api/documents/{document.id}/signatures")
    assert resp.status_code == 403
