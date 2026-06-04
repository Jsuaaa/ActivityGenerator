"""Tests de los endpoints base de la API."""
from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_returns_ok():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "service": "act-generator"}


def test_hello_uses_query_param():
    res = client.get("/api/hello", params={"name": "ACT"})
    assert res.status_code == 200
    assert res.json() == {"message": "Hola, ACT!"}
