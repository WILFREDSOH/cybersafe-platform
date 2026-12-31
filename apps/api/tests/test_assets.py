import secrets
from time import time
from uuid import uuid4

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from cybersafe_api.config import get_settings
from cybersafe_api.infrastructure.database.models import Asset, User
from cybersafe_api.main import app
from cybersafe_api.security.jwt import create_access_token

client = TestClient(app)
url = "/api/v1/assets"
payload = {"name": "Portable", "category": "computer", "importance": "high"}
routes = [
    ("POST", ""),
    ("GET", ""),
    ("GET", "/1"),
    ("PATCH", "/1"),
    ("POST", "/1/archive"),
    ("POST", "/1/restore"),
]


@pytest.fixture
def account(isolated_database):
    def create():
        with Session(bind=isolated_database, join_transaction_mode="create_savepoint") as session:
            user = User(
                email=f"{uuid4()}@example.com",
                first_name="Alice",
                last_name="Test",
                password_hash=secrets.token_hex(32),
            )
            session.add(user)
            session.flush()
            user_id = user.id
            session.commit()
        return user_id, {"Authorization": f"Bearer {create_access_token(str(user_id))}"}

    return create


@pytest.fixture
def headers(account):
    return account()[1]


def add(headers, **fields):
    response = client.post(url, headers=headers, json=payload | fields)
    assert response.status_code == 201
    return response.json()


@pytest.mark.parametrize(("method", "path"), routes)
def test_private_routes(method, path):
    now = int(time())
    expired = jwt.encode(
        {"sub": "1", "iat": now - 100, "exp": now - 10},
        get_settings().jwt_secret_key.get_secret_value(),
        algorithm="HS256",
    )
    for value in (None, "invalid", expired):
        auth = {"Authorization": f"Bearer {value}"} if value else {}
        data = {"json": payload} if (method, path) in [("POST", ""), ("PATCH", "/1")] else {}
        response = client.request(method, url + path, headers=auth, **data)
        assert response.status_code == 401
        assert response.headers["WWW-Authenticate"] == "Bearer"


def test_lifecycle(headers):
    item = add(headers, name="  Portable  ", description="Personnel", operating_system="Linux")
    assert set(item) == {
        "id",
        "name",
        "description",
        "operating_system",
        "category",
        "importance",
        "created_at",
        "updated_at",
        "archived_at",
    }
    assert item["name"] == "Portable"
    path = f"{url}/{item['id']}"
    assert client.get(path, headers=headers).json() == item
    changed = client.patch(
        path, headers=headers, json={"description": None, "importance": "critical"}
    ).json()
    assert changed["operating_system"] == "Linux"
    assert changed["description"] is None
    assert changed["importance"] == "critical"
    archived = client.post(path + "/archive", headers=headers).json()
    assert archived["archived_at"]
    assert client.post(path + "/archive", headers=headers).json() == archived
    assert client.get(url, headers=headers).json()["total"] == 0
    assert client.get(url + "?archived=true", headers=headers).json()["items"] == [archived]
    assert client.patch(path, headers=headers, json={"name": "Test"}).status_code == 409
    assert client.post(path + "/restore", headers=headers).json()["archived_at"] is None
    assert client.post(path + "/restore", headers=headers).status_code == 200
    assert client.get(url, headers=headers).json()["total"] == 1


def test_isolation(account):
    _, alice = account()
    bob_id, bob = account()
    item = add(alice)
    path = f"{url}/{item['id']}"
    assert client.get(url, headers=bob).json()["total"] == 0
    missing = client.get(url + "/2147483647", headers=bob)
    assert missing.status_code == 404
    for method, suffix in routes[2:]:
        data = {"json": {"name": "Test"}} if method == "PATCH" else {}
        response = client.request(method, path + suffix[2:], headers=bob, **data)
        assert response.status_code == 404
        assert response.json() == missing.json()
    assert client.get(path, headers=alice).json() == item
    assert (
        client.post(path + "/archive", headers=alice, json={"owner_id": bob_id}).status_code == 422
    )
    assert client.get(path + "?owner_id=2", headers=alice).status_code == 422
    assert client.post(path + "/archive", headers=alice).status_code == 200
    assert client.post(path + "/restore", headers=bob).status_code == 404
    assert client.get(url + "?archived=true", headers=bob).json()["total"] == 0


@pytest.mark.parametrize(
    "changes",
    [
        {"name": " "},
        {"name": "a" * 121},
        {"name": None},
        {"name": "a\x00b"},
        {"category": "vehicle"},
        {"importance": "urgent"},
        {"description": "x" * 1001},
        {"operating_system": "a" * 101},
        {"owner_id": 2},
        {"id": 42},
        {"archived_at": None},
        {"created_at": None},
        {"updated_at": None},
        {"password": "private-input"},
        {"description": "password: private-input"},
        {"name": "-----BEGIN PRIVATE KEY-----"},
    ],
)
def test_invalid_fields(headers, changes):
    item = add(headers)
    for response in (
        client.post(url, json=payload | changes, headers=headers),
        client.patch(f"{url}/{item['id']}", json=changes, headers=headers),
    ):
        assert response.status_code == 422
        assert "private-input" not in response.text
    assert client.get(url, headers=headers).json()["items"] == [item]


def test_search_filters_pagination(headers):
    first = add(headers, name="Home_100%")
    second = add(headers, name="Home 100", category="network")
    third = add(headers, name="Home NAS", importance="critical")

    def listing(**params):
        response = client.get(url, headers=headers, params=params)
        assert response.status_code == 200
        return response.json()

    assert listing(limit=2) == {"page": 1, "limit": 2, "total": 3, "items": [third, second]}
    assert listing(limit=2, page=2)["items"] == [first]
    assert listing(search="HOME", category="computer", importance="high")["items"] == [first]
    for term in ("%", "_"):
        assert listing(search=term)["items"] == [first]
    for params in (
        {"page": 0},
        {"limit": 101},
        {"limit": 0},
        {"owner_id": 1},
        {"category": "bad"},
        {"search": "a\x00"},
    ):
        assert client.get(url, headers=headers, params=params).status_code == 422
    assert client.patch(f"{url}/{first['id']}", headers=headers, json={}).status_code == 422


def test_owner_relationship_and_foreign_key(isolated_database, account):
    owner_id, auth = account()
    item = add(auth)
    with Session(bind=isolated_database, join_transaction_mode="create_savepoint") as session:
        asset = session.get(Asset, item["id"])
        assert asset.owner.id == owner_id
        assert asset.owner.assets == [asset]
        with pytest.raises(IntegrityError):
            session.add(Asset(owner_id=-1, **payload))
            session.flush()
