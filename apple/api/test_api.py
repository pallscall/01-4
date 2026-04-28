import pytest
from fastapi.testclient import TestClient
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from main import app
import database

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_test_db():
    test_db = "./test_reading_club.db"
    os.environ["DATABASE_URL"] = test_db
    
    if os.path.exists(test_db):
        os.remove(test_db)
    
    database.DATABASE_URL = test_db
    database.init_db()
    
    yield
    
    if os.path.exists(test_db):
        os.remove(test_db)

def test_create_club():
    response = client.post(
        "/api/clubs",
        json={
            "book_name": "测试书籍",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["book_name"] == "测试书籍"
    assert data["host_name"] == "张三"
    assert data["review_collection_active"] == False
    assert "id" in data

def test_get_clubs():
    client.post(
        "/api/clubs",
        json={
            "book_name": "书籍1",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    client.post(
        "/api/clubs",
        json={
            "book_name": "书籍2",
            "start_time": "2024-05-02T19:00:00",
            "host_name": "李四"
        }
    )
    
    response = client.get("/api/clubs")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2

def test_get_single_club():
    create_response = client.post(
        "/api/clubs",
        json={
            "book_name": "测试书籍",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    club_id = create_response.json()["id"]
    
    response = client.get(f"/api/clubs/{club_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["book_name"] == "测试书籍"

def test_get_club_not_found():
    response = client.get("/api/clubs/99999")
    assert response.status_code == 404

def test_signup_member():
    create_response = client.post(
        "/api/clubs",
        json={
            "book_name": "测试书籍",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    club_id = create_response.json()["id"]
    
    response = client.post(
        f"/api/clubs/{club_id}/members",
        json={"nickname": "小明"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["nickname"] == "小明"

def test_signup_duplicate_member():
    create_response = client.post(
        "/api/clubs",
        json={
            "book_name": "测试书籍",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    club_id = create_response.json()["id"]
    
    client.post(
        f"/api/clubs/{club_id}/members",
        json={"nickname": "小明"}
    )
    
    response = client.post(
        f"/api/clubs/{club_id}/members",
        json={"nickname": "小明"}
    )
    assert response.status_code == 400

def test_get_members():
    create_response = client.post(
        "/api/clubs",
        json={
            "book_name": "测试书籍",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    club_id = create_response.json()["id"]
    
    client.post(f"/api/clubs/{club_id}/members", json={"nickname": "小明"})
    client.post(f"/api/clubs/{club_id}/members", json={"nickname": "小红"})
    
    response = client.get(f"/api/clubs/{club_id}/members")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2

def test_cancel_signup():
    create_response = client.post(
        "/api/clubs",
        json={
            "book_name": "测试书籍",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    club_id = create_response.json()["id"]
    
    client.post(f"/api/clubs/{club_id}/members", json={"nickname": "小明"})
    
    response = client.delete(f"/api/clubs/{club_id}/members/小明")
    assert response.status_code == 200
    
    members_response = client.get(f"/api/clubs/{club_id}/members")
    assert len(members_response.json()) == 0

def test_cancel_signup_not_found():
    create_response = client.post(
        "/api/clubs",
        json={
            "book_name": "测试书籍",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    club_id = create_response.json()["id"]
    
    response = client.delete(f"/api/clubs/{club_id}/members/不存在的人")
    assert response.status_code == 404

def test_toggle_review_collection():
    create_response = client.post(
        "/api/clubs",
        json={
            "book_name": "测试书籍",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    club_id = create_response.json()["id"]
    
    response = client.post(f"/api/clubs/{club_id}/toggle-review-collection")
    assert response.status_code == 200
    assert response.json()["review_collection_active"] == True
    
    response2 = client.post(f"/api/clubs/{club_id}/toggle-review-collection")
    assert response2.json()["review_collection_active"] == False

def test_submit_review():
    create_response = client.post(
        "/api/clubs",
        json={
            "book_name": "测试书籍",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    club_id = create_response.json()["id"]
    
    client.post(f"/api/clubs/{club_id}/toggle-review-collection")
    
    response = client.post(
        f"/api/clubs/{club_id}/reviews",
        json={
            "nickname": "小明",
            "content": "这是一本非常好的书！"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["content"] == "这是一本非常好的书！"

def test_submit_review_when_not_active():
    create_response = client.post(
        "/api/clubs",
        json={
            "book_name": "测试书籍",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    club_id = create_response.json()["id"]
    
    response = client.post(
        f"/api/clubs/{club_id}/reviews",
        json={
            "nickname": "小明",
            "content": "这是一本非常好的书！"
        }
    )
    assert response.status_code == 400

def test_get_reviews():
    create_response = client.post(
        "/api/clubs",
        json={
            "book_name": "测试书籍",
            "start_time": "2024-05-01T19:00:00",
            "host_name": "张三"
        }
    )
    club_id = create_response.json()["id"]
    
    client.post(f"/api/clubs/{club_id}/toggle-review-collection")
    
    client.post(
        f"/api/clubs/{club_id}/reviews",
        json={"nickname": "小明", "content": "书评1"}
    )
    client.post(
        f"/api/clubs/{club_id}/reviews",
        json={"nickname": "小红", "content": "书评2"}
    )
    
    response = client.get(f"/api/clubs/{club_id}/reviews")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2

if __name__ == "__main__":
    pytest.main([__file__, "-v"])
