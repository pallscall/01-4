#!/usr/bin/env python3
import os
import sys
import sqlite3
import tempfile
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.dirname(__file__))

from main import app

TEST_DB_PATH = os.path.join(os.path.dirname(__file__), "test_book_club.db")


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
    main.DB_PATH = TEST_DB_PATH


def teardown_test_db():
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)


def run_tests():
    client = TestClient(app)
    passed = 0
    failed = 0
    
    def test(name, func):
        nonlocal passed, failed
        try:
            func()
            print(f"✅ {name}")
            passed += 1
        except AssertionError as e:
            print(f"❌ {name}: {e}")
            failed += 1
        except Exception as e:
            print(f"💥 {name}: {type(e).__name__}: {e}")
            failed += 1
    
    setup_test_db()
    
    def test_empty_sessions():
        response = client.get("/api/sessions")
        assert response.status_code == 200
        assert response.json() == []
    
    test("获取空读书会列表", test_empty_sessions)
    
    session_id = None
    
    def test_create_session():
        nonlocal session_id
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
        session_id = data["id"]
    
    test("创建读书会", test_create_session)
    
    def test_get_session_not_found():
        response = client.get("/api/sessions/99999")
        assert response.status_code == 404
    
    test("获取不存在的读书会返回404", test_get_session_not_found)
    
    def test_join_session():
        response = client.post(
            f"/api/sessions/{session_id}/join",
            json={"nickname": "测试用户"}
        )
        assert response.status_code == 200
        assert response.json()["message"] == "报名成功"
    
    test("报名参加读书会", test_join_session)
    
    def test_join_session_duplicate():
        response = client.post(
            f"/api/sessions/{session_id}/join",
            json={"nickname": "测试用户"}
        )
        assert response.status_code == 400
    
    test("重复报名返回错误", test_join_session_duplicate)
    
    def test_add_review():
        response = client.post(
            f"/api/sessions/{session_id}/reviews",
            json={
                "nickname": "测试用户",
                "content": "这是一本很好的书！"
            }
        )
        assert response.status_code == 200
        assert response.json()["message"] == "书评提交成功"
    
    test("提交书评", test_add_review)
    
    def test_get_session_with_data():
        response = client.get(f"/api/sessions/{session_id}")
        assert response.status_code == 200
        data = response.json()
        assert len(data["participants"]) >= 1
        assert len(data["reviews"]) >= 1
    
    test("获取读书会详情（含参与者和书评）", test_get_session_with_data)
    
    def test_leave_session():
        response = client.post(
            f"/api/sessions/{session_id}/leave",
            json={"nickname": "测试用户"}
        )
        assert response.status_code == 200
        assert response.json()["message"] == "取消报名成功"
    
    test("取消报名", test_leave_session)
    
    def test_leave_session_not_found():
        response = client.post(
            f"/api/sessions/{session_id}/leave",
            json={"nickname": "不存在的用户"}
        )
        assert response.status_code == 404
    
    test("取消不存在的用户报名返回404", test_leave_session_not_found)
    
    teardown_test_db()
    
    print("\n" + "=" * 50)
    print(f"测试结果：{passed} 个通过，{failed} 个失败")
    print("=" * 50)
    
    return failed == 0


if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
