import pytest
import sqlite3
import os
from fastapi.testclient import TestClient
from main import app
from database import init_db, get_db_connection, DATABASE_PATH

client = TestClient(app)

TEST_DB_PATH = os.path.join(os.path.dirname(__file__), 'test_book_club.db')

@pytest.fixture(autouse=True)
def setup_test_db():
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)
    
    original_path = DATABASE_PATH
    import database
    database.DATABASE_PATH = TEST_DB_PATH
    
    database.init_db()
    
    yield
    
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)
    database.DATABASE_PATH = original_path

def test_root():
    response = client.get('/')
    assert response.status_code == 200
    assert 'message' in response.json()

def test_create_book_club():
    response = client.post(
        '/api/book-clubs',
        json={
            'book_title': '人类简史',
            'start_time': '2024-03-01T19:00:00',
            'host_name': '张三'
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert 'id' in data
    assert data['message'] == '读书会创建成功'

def test_get_book_clubs_empty():
    response = client.get('/api/book-clubs')
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_get_book_clubs():
    client.post(
        '/api/book-clubs',
        json={
            'book_title': '人类简史',
            'start_time': '2024-03-01T19:00:00',
            'host_name': '张三'
        }
    )
    response = client.get('/api/book-clubs')
    assert response.status_code == 200
    clubs = response.json()
    assert len(clubs) == 1
    assert clubs[0]['book_title'] == '人类简史'

def test_get_book_club_not_found():
    response = client.get('/api/book-clubs/999')
    assert response.status_code == 404

def test_join_book_club():
    create_response = client.post(
        '/api/book-clubs',
        json={
            'book_title': '人类简史',
            'start_time': '2024-03-01T19:00:00',
            'host_name': '张三'
        }
    )
    club_id = create_response.json()['id']
    
    response = client.post(
        f'/api/book-clubs/{club_id}/join',
        json={'nickname': '李四'}
    )
    assert response.status_code == 200
    assert response.json()['message'] == '报名成功'

def test_join_book_club_duplicate():
    create_response = client.post(
        '/api/book-clubs',
        json={
            'book_title': '人类简史',
            'start_time': '2024-03-01T19:00:00',
            'host_name': '张三'
        }
    )
    club_id = create_response.json()['id']
    
    client.post(
        f'/api/book-clubs/{club_id}/join',
        json={'nickname': '李四'}
    )
    
    response = client.post(
        f'/api/book-clubs/{club_id}/join',
        json={'nickname': '李四'}
    )
    assert response.status_code == 400

def test_leave_book_club():
    create_response = client.post(
        '/api/book-clubs',
        json={
            'book_title': '人类简史',
            'start_time': '2024-03-01T19:00:00',
            'host_name': '张三'
        }
    )
    club_id = create_response.json()['id']
    
    client.post(
        f'/api/book-clubs/{club_id}/join',
        json={'nickname': '李四'}
    )
    
    response = client.post(
        f'/api/book-clubs/{club_id}/leave',
        json={'nickname': '李四'}
    )
    assert response.status_code == 200
    assert response.json()['message'] == '取消报名成功'

def test_toggle_review_collection():
    create_response = client.post(
        '/api/book-clubs',
        json={
            'book_title': '人类简史',
            'start_time': '2024-03-01T19:00:00',
            'host_name': '张三'
        }
    )
    club_id = create_response.json()['id']
    
    response = client.post(
        f'/api/book-clubs/{club_id}/toggle-review-collection',
        json={'active': True}
    )
    assert response.status_code == 200
    assert '书评收集已开启' in response.json()['message']

def test_submit_review():
    create_response = client.post(
        '/api/book-clubs',
        json={
            'book_title': '人类简史',
            'start_time': '2024-03-01T19:00:00',
            'host_name': '张三'
        }
    )
    club_id = create_response.json()['id']
    
    client.post(
        f'/api/book-clubs/{club_id}/toggle-review-collection',
        json={'active': True}
    )
    
    response = client.post(
        f'/api/book-clubs/{club_id}/reviews',
        json={
            'nickname': '李四',
            'content': '非常棒的一本书！'
        }
    )
    assert response.status_code == 201
    assert response.json()['message'] == '书评提交成功'

def test_submit_review_not_active():
    create_response = client.post(
        '/api/book-clubs',
        json={
            'book_title': '人类简史',
            'start_time': '2024-03-01T19:00:00',
            'host_name': '张三'
        }
    )
    club_id = create_response.json()['id']
    
    response = client.post(
        f'/api/book-clubs/{club_id}/reviews',
        json={
            'nickname': '李四',
            'content': '非常棒的一本书！'
        }
    )
    assert response.status_code == 400

def test_get_book_club_detail():
    create_response = client.post(
        '/api/book-clubs',
        json={
            'book_title': '人类简史',
            'start_time': '2024-03-01T19:00:00',
            'host_name': '张三'
        }
    )
    club_id = create_response.json()['id']
    
    client.post(
        f'/api/book-clubs/{club_id}/join',
        json={'nickname': '李四'}
    )
    
    client.post(
        f'/api/book-clubs/{club_id}/toggle-review-collection',
        json={'active': True}
    )
    
    client.post(
        f'/api/book-clubs/{club_id}/reviews',
        json={
            'nickname': '李四',
            'content': '非常棒的一本书！'
        }
    )
    
    response = client.get(f'/api/book-clubs/{club_id}')
    assert response.status_code == 200
    data = response.json()
    assert 'club' in data
    assert 'members' in data
    assert 'reviews' in data
    assert len(data['members']) == 1
    assert len(data['reviews']) == 1
