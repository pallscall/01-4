from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database import get_db_connection
import sqlite3
from typing import List, Optional

app = FastAPI(title='团队读书会 API')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

class BookClubCreate(BaseModel):
    book_title: str
    start_time: str
    host_name: str

class MemberJoin(BaseModel):
    nickname: str

class ReviewSubmit(BaseModel):
    nickname: str
    content: str

class ReviewCollectionToggle(BaseModel):
    active: bool

@app.get('/')
def root():
    return {'message': '团队读书会 API'}

@app.get('/api/book-clubs')
def get_book_clubs():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM book_clubs ORDER BY created_at DESC')
    clubs = cursor.fetchall()
    conn.close()
    return [dict(club) for club in clubs]

@app.get('/api/book-clubs/{club_id}')
def get_book_club(club_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM book_clubs WHERE id = ?', (club_id,))
    club = cursor.fetchone()
    
    if not club:
        conn.close()
        raise HTTPException(status_code=404, detail='读书会不存在')
    
    cursor.execute('SELECT * FROM members WHERE book_club_id = ?', (club_id,))
    members = cursor.fetchall()
    
    cursor.execute('SELECT * FROM reviews WHERE book_club_id = ?', (club_id,))
    reviews = cursor.fetchall()
    
    conn.close()
    
    return {
        'club': dict(club),
        'members': [dict(member) for member in members],
        'reviews': [dict(review) for review in reviews]
    }

@app.post('/api/book-clubs', status_code=201)
def create_book_club(club_data: BookClubCreate):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute(
            'INSERT INTO book_clubs (book_title, start_time, host_name) VALUES (?, ?, ?)',
            (club_data.book_title, club_data.start_time, club_data.host_name)
        )
        club_id = cursor.lastrowid
        conn.commit()
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))
    
    conn.close()
    return {'id': club_id, 'message': '读书会创建成功'}

@app.post('/api/book-clubs/{club_id}/join')
def join_book_club(club_id: int, member_data: MemberJoin):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM book_clubs WHERE id = ?', (club_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail='读书会不存在')
    
    try:
        cursor.execute(
            'INSERT INTO members (book_club_id, nickname) VALUES (?, ?)',
            (club_id, member_data.nickname)
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        raise HTTPException(status_code=400, detail='该昵称已报名此读书会')
    
    conn.close()
    return {'message': '报名成功'}

@app.post('/api/book-clubs/{club_id}/leave')
def leave_book_club(club_id: int, member_data: MemberJoin):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM members WHERE book_club_id = ? AND nickname = ?', 
                   (club_id, member_data.nickname))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail='未找到该成员')
    
    cursor.execute(
        'DELETE FROM members WHERE book_club_id = ? AND nickname = ?',
        (club_id, member_data.nickname)
    )
    conn.commit()
    conn.close()
    return {'message': '取消报名成功'}

@app.post('/api/book-clubs/{club_id}/toggle-review-collection')
def toggle_review_collection(club_id: int, toggle_data: ReviewCollectionToggle):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM book_clubs WHERE id = ?', (club_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail='读书会不存在')
    
    cursor.execute(
        'UPDATE book_clubs SET review_collection_active = ? WHERE id = ?',
        (1 if toggle_data.active else 0, club_id)
    )
    conn.commit()
    conn.close()
    return {'message': f'书评收集已{"开启" if toggle_data.active else "关闭"}'}

@app.post('/api/book-clubs/{club_id}/reviews', status_code=201)
def submit_review(club_id: int, review_data: ReviewSubmit):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT review_collection_active FROM book_clubs WHERE id = ?', (club_id,))
    club = cursor.fetchone()
    
    if not club:
        conn.close()
        raise HTTPException(status_code=404, detail='读书会不存在')
    
    if not club['review_collection_active']:
        conn.close()
        raise HTTPException(status_code=400, detail='书评收集未开启')
    
    cursor.execute(
        'INSERT INTO reviews (book_club_id, nickname, content) VALUES (?, ?, ?)',
        (club_id, review_data.nickname, review_data.content)
    )
    conn.commit()
    conn.close()
    return {'message': '书评提交成功'}

if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host='0.0.0.0', port=8000)
