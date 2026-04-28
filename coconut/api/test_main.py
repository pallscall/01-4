from fastapi.testclient import TestClient
import os
import tempfile
import sqlite3
import pytest

from main import app, get_db_connection

client = TestClient(app)

TEST_DB_PATH = os.path.join(os.path.dirname(__file__), "test_book_club.db")


@pytest.fixture(autouse=True)
def setup_test_db():
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)
    
    conn = sqlite3.connect(TEST_DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS reading_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            book_title TEXT NOT NULL,
            start_time TEXT NOT NULL,
            host_name TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS participants (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id INTEGER NOT NULL,
            nickname TEXT NOT NULL,
            joined_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (session_id) REFERENCES reading_sessions (id),
            UNIQUE(session_id, nickname)
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id INTEGER NOT NULL,
            nickname TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (session_id) REFERENCES reading_sessions (id)
        )
    ''')
    
    conn.commit()
    conn.close()
    
    import main
    original_db_path = main.DB_PATH
    main.DB_PATH = TEST_DB_PATH
    
    yield
    
    main.DB_PATH = original_db_path
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)


def test_read_sessions_empty():
    response = client.get("/api/sessions")
    assert response.status_code == 200
    assert response.json() == []


def test_create_session():
    response = client.post(
        "/api/sessions",
        json={
            "book_title": "测试书籍",
            "start_time": "2026-05-01T19:00:00",
            "host_name": "测试主持人"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["book_title"] == "测试书籍"
    assert data["host_name"] == "测试主持人"
    assert "id" in data


def test_get_session_not_found():
    response = client.get("/api/sessions/999")
    assert response.status_code == 404
    assert response.json()["detail"] == "读书会不存在"


def test_join_session():
    create_response = client.post(
        "/api/sessions",
        json={
            "book_title": "测试书籍",
            "start_time": "2026-05-01T19:00:00",
            "host_name": "测试主持人"
        }
    )
    session_id = create_response.json()["id"]
    
    join_response = client.post(
        f"/api/sessions/{session_id}/join",
        json={"nickname": "测试用户"}
    )
    assert join_response.status_code == 200
    assert join_response.json()["message"] == "报名成功"


def test_join_session_duplicate():
    create_response = client.post(
        "/api/sessions",
        json={
            "book_title": "测试书籍",
            "start_time": "2026-05-01T19:00:00",
            "host_name": "测试主持人"
        }
    )
    session_id = create_response.json()["id"]
    
    client.post(
        f"/api/sessions/{session_id}/join",
        json={"nickname": "测试用户"}
    )
    
    duplicate_response = client.post(
        f"/api/sessions/{session_id}/join",
        json={"nickname": "测试用户"}
    )
    assert duplicate_response.status_code == 400
    assert duplicate_response.json()["detail"] == "该昵称已报名"


def test_leave_session():
    create_response = client.post(
        "/api/sessions",
        json={
            "book_title": "测试书籍",
            "start_time": "2026-05-01T19:00:00",
            "host_name": "测试主持人"
        }
    )
    session_id = create_response.json()["id"]
    
    client.post(
        f"/api/sessions/{session_id}/join",
        json={"nickname": "测试用户"}
    )
    
    leave_response = client.post(
        f"/api/sessions/{session_id}/leave",
        json={"nickname": "测试用户"}
    )
    assert leave_response.status_code == 200
    assert leave_response.json()["message"] == "取消报名成功"


def test_leave_session_not_found():
    create_response = client.post(
        "/api/sessions",
        json={
            "book_title": "测试书籍",
            "start_time": "2026-05-01T19:00:00",
            "host_name": "测试主持人"
        }
    )
    session_id = create_response.json()["id"]
    
    leave_response = client.post(
        f"/api/sessions/{session_id}/leave",
        json={"nickname": "不存在的用户"}
    )
    assert leave_response.status_code == 404


def test_add_review():
    create_response = client.post(
        "/api/sessions",
        json={
            "book_title": "测试书籍",
            "start_time": "2026-05-01T19:00:00",
            "host_name": "测试主持人"
        }
    )
    session_id = create_response.json()["id"]
    
    review_response = client.post(
        f"/api/sessions/{session_id}/reviews",
        json={
            "nickname": "测试用户",
            "content": "这是一本很好的书！"
        }
    )
    assert review_response.status_code == 200
    assert review_response.json()["message"] == "书评提交成功"


def test_get_session_with_participants_and_reviews():
    create_response = client.post(
        "/api/sessions",
        json={
            "book_title": "测试书籍",
            "start_time": "2026-05-01T19:00:00",
            "host_name": "测试主持人"
        }
    )
    session_id = create_response.json()["id"]
    
    client.post(
        f"/api/sessions/{session_id}/join",
        json={"nickname": "用户1"}
    )
    client.post(
        f"/api/sessions/{session_id}/join",
        json={"nickname": "用户2"}
    )
    
    client.post(
        f"/api/sessions/{session_id}/reviews",
        json={"nickname": "用户1", "content": "很棒的书！"}
    )
    
    get_response = client.get(f"/api/sessions/{session_id}")
    assert get_response.status_code == 200
    data = get_response.json()
    assert len(data["participants"]) == 2
    assert len(data["reviews"]) == 1
    assert data["reviews"][0]["content"] == "很棒的书！"
