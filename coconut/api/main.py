from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sqlite3
import os
from typing import List, Optional

DB_PATH = os.path.join(os.path.dirname(__file__), "book_club.db")

app = FastAPI(title="团队读书会 API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


class ReadingSessionCreate(BaseModel):
    book_title: str
    start_time: str
    host_name: str


class ParticipantCreate(BaseModel):
    nickname: str


class ReviewCreate(BaseModel):
    nickname: str
    content: str


@app.get("/api/sessions", response_model=List[dict])
def get_sessions():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM reading_sessions ORDER BY created_at DESC")
    sessions = cursor.fetchall()
    conn.close()
    return [dict(session) for session in sessions]


@app.get("/api/sessions/{session_id}", response_model=dict)
def get_session(session_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM reading_sessions WHERE id = ?", (session_id,))
    session = cursor.fetchone()
    
    if not session:
        conn.close()
        raise HTTPException(status_code=404, detail="读书会不存在")
    
    cursor.execute("SELECT * FROM participants WHERE session_id = ?", (session_id,))
    participants = cursor.fetchall()
    
    cursor.execute("SELECT * FROM reviews WHERE session_id = ? ORDER BY created_at DESC", (session_id,))
    reviews = cursor.fetchall()
    
    conn.close()
    
    result = dict(session)
    result["participants"] = [dict(p) for p in participants]
    result["reviews"] = [dict(r) for r in reviews]
    
    return result


@app.post("/api/sessions", response_model=dict)
def create_session(session: ReadingSessionCreate):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute(
        "INSERT INTO reading_sessions (book_title, start_time, host_name) VALUES (?, ?, ?)",
        (session.book_title, session.start_time, session.host_name)
    )
    
    session_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return {
        "id": session_id,
        "book_title": session.book_title,
        "start_time": session.start_time,
        "host_name": session.host_name
    }


@app.post("/api/sessions/{session_id}/join")
def join_session(session_id: int, participant: ParticipantCreate):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT id FROM reading_sessions WHERE id = ?", (session_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="读书会不存在")
    
    try:
        cursor.execute(
            "INSERT INTO participants (session_id, nickname) VALUES (?, ?)",
            (session_id, participant.nickname)
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        raise HTTPException(status_code=400, detail="该昵称已报名")
    
    conn.close()
    return {"message": "报名成功"}


@app.post("/api/sessions/{session_id}/leave")
def leave_session(session_id: int, participant: ParticipantCreate):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT id FROM reading_sessions WHERE id = ?", (session_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="读书会不存在")
    
    cursor.execute(
        "DELETE FROM participants WHERE session_id = ? AND nickname = ?",
        (session_id, participant.nickname)
    )
    
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="未找到该参与者")
    
    conn.commit()
    conn.close()
    return {"message": "取消报名成功"}


@app.post("/api/sessions/{session_id}/reviews")
def add_review(session_id: int, review: ReviewCreate):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT id FROM reading_sessions WHERE id = ?", (session_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="读书会不存在")
    
    cursor.execute(
        "INSERT INTO reviews (session_id, nickname, content) VALUES (?, ?, ?)",
        (session_id, review.nickname, review.content)
    )
    
    review_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return {
        "id": review_id,
        "message": "书评提交成功"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
