"""These tests use a small fake catalog, so they need no database."""

import pytest
from bson import ObjectId
from fastapi.testclient import TestClient
from pymongo.errors import ServerSelectionTimeoutError

import main

KEY = {"X-API-Key": "test-key"}


def make(category, title, description):
    return {
        "_id": ObjectId(),
        "title": title,
        "category": category,
        "description": description,
    }


LAPTOP = make("Laptops", "HP Victus 15 Gaming Laptop", "A 15.6-inch gaming laptop with an AMD Ryzen 5 processor and an RTX 3050.")
CATALOG = [
    LAPTOP,
    make("Laptops", "ASUS TUF Gaming A15", "A tough gaming laptop with an AMD Ryzen 7 processor and an RTX 4050."),
    make("Laptops", "Dell XPS 13", "A premium 13-inch laptop with an Intel Core processor and a 512 GB SSD."),
    make("Laptops", "Acer Aspire Lite 15", "An affordable laptop with an AMD Ryzen processor for students."),
    make("Mobiles", "iQOO Neo 9 Pro", "A gaming phone with a 144 Hz AMOLED display and fast charging."),
    make("Mobiles", "Apple iPhone 15", "A 6.1-inch iPhone with a 48 MP camera and USB-C."),
    make("Headphones", "Sony WH-1000XM5", "Wireless over-ear headphones with noise cancellation."),
    make("Headphones", "boAt Airdopes 141", "Wireless earbuds with a low-latency gaming mode."),
]


@pytest.fixture
def store(monkeypatch):
    """The fake database. Tests may change its products or make it fail."""
    state = {"products": list(CATALOG), "loads": 0, "error": None}

    def read(value):
        if state["error"]:
            raise state["error"]
        return value()

    def load():
        state["loads"] += 1
        return list(state["products"])

    monkeypatch.setenv("RECOMMENDER_API_KEY", "test-key")
    monkeypatch.setattr(main, "_engine", None)
    monkeypatch.setattr(main, "_built_at", 0.0)
    monkeypatch.setattr(main, "count_products", lambda: read(lambda: len(state["products"])))
    monkeypatch.setattr(main, "load_products", lambda: read(load))
    return state


@pytest.fixture
def client(store):
    return TestClient(main.app)


def ids(response):
    return [p["id"] for p in response.json()["products"]]


def test_similar_products_for_a_laptop_are_laptops(client):
    response = client.get(f"/similar/{LAPTOP['_id']}?limit=3", headers=KEY)

    assert response.status_code == 200
    products = response.json()["products"]
    assert [p["category"] for p in products] == ["Laptops"] * 3
    assert str(LAPTOP["_id"]) not in ids(response)
    scores = [p["score"] for p in products]
    assert scores == sorted(scores, reverse=True)


@pytest.mark.parametrize("product_id", [str(ObjectId()), "not-an-id"])
def test_unknown_product_returns_404(client, product_id):
    assert client.get(f"/similar/{product_id}", headers=KEY).status_code == 404


@pytest.mark.parametrize("headers", [{}, {"X-API-Key": ""}, {"X-API-Key": "wrong"}])
def test_missing_or_wrong_api_key_returns_401(client, headers):
    assert client.get(f"/similar/{LAPTOP['_id']}", headers=headers).status_code == 401
    assert client.post("/recommend", json={"productIds": []}, headers=headers).status_code == 401


def test_every_request_is_refused_when_no_key_is_configured(client, monkeypatch):
    monkeypatch.delenv("RECOMMENDER_API_KEY")
    assert client.post("/recommend", json={"productIds": []}, headers={"X-API-Key": ""}).status_code == 401


def test_health_needs_no_api_key(client):
    assert client.get("/health").json() == {"ok": True}


def test_recommend_excludes_inputs_and_ignores_unknown_ids(client):
    inputs = [str(CATALOG[0]["_id"]), str(CATALOG[1]["_id"])]
    body = {"productIds": [*inputs, str(ObjectId())], "limit": 2}
    response = client.post("/recommend", json=body, headers=KEY)

    assert response.status_code == 200
    assert len(ids(response)) == 2
    assert not set(ids(response)) & set(inputs)
    assert response.json()["products"][0]["category"] == "Laptops"


def test_recommend_without_known_products_is_empty(client):
    body = {"productIds": [str(ObjectId())]}
    assert client.post("/recommend", json=body, headers=KEY).json() == {"products": []}


@pytest.mark.parametrize("limit", [0, 51])
def test_limit_is_checked(client, limit):
    assert client.get(f"/similar/{LAPTOP['_id']}?limit={limit}", headers=KEY).status_code == 422


def test_index_is_cached_and_rebuilt_when_needed(client, store, monkeypatch):
    url = f"/similar/{LAPTOP['_id']}"
    client.get(url, headers=KEY)
    client.get(url, headers=KEY)
    assert store["loads"] == 1

    store["products"].append(make("Laptops", "Lenovo LOQ 15", "A gaming laptop with an RTX 4050."))
    client.get(url, headers=KEY)
    assert store["loads"] == 2

    monkeypatch.setattr(main, "_built_at", main._built_at - main.REBUILD_AFTER_SECONDS - 1)
    client.get(url, headers=KEY)
    assert store["loads"] == 3


def test_database_failure(client, store):
    url = f"/similar/{LAPTOP['_id']}"
    store["error"] = ServerSelectionTimeoutError("down")
    assert client.get(url, headers=KEY).status_code == 503

    store["error"] = None
    assert client.get(url, headers=KEY).status_code == 200

    # The cached index keeps working while the database is down
    store["error"] = ServerSelectionTimeoutError("down")
    assert client.get(url, headers=KEY).status_code == 200


def test_empty_catalog(client, store):
    store["products"] = []
    assert client.post("/recommend", json={"productIds": ["x"]}, headers=KEY).json() == {"products": []}
