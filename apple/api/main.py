from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database import get_db_connection, init_db
from typing import List, Optional
import sqlite3

app = FastAPI(title="团队读书会 API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ReadingClubCreate(BaseModel):
    book_name: str
    start_time: str
    host_name: str

class ReadingClubResponse(BaseModel):
    id: int
    book_name: str
    start_time: str
    host_name: str
    review_collection_active: bool
    created_at: str

class MemberSignup(BaseModel):
    nickname: str

class ReviewSubmit(BaseModel):
    nickname: str
    content: str

class ReviewResponse(BaseModel):
    id: int
    nickname: str
    content: str
    submitted_at: str

class MemberResponse(BaseModel):
    id: int
    nickname: str
    joined_at: str

@app.on_event("startup")
async def startup_event():
    init_db()

@app.get("/api/clubs", response_model=List[ReadingClubResponse])
def get_clubs():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM reading_clubs ORDER BY created_at DESC")
    clubs = cursor.fetchall()
    conn.close()
    return [dict(club) for club in clubs]

@app.get("/api/clubs/{club_id}", response_model=ReadingClubResponse)
def get_club(club_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM reading_clubs WHERE id = ?", (club_id,))
    club = cursor.fetchone()
    conn.close()
    if not club:
        raise HTTPException(status_code=404, detail="读书会不存在")
    return dict(club)

@app.post("/api/clubs", response_model=ReadingClubResponse)
def create_club(club: ReadingClubCreate):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO reading_clubs (book_name, start_time, host_name) VALUES (?, ?, ?)",
        (club.book_name, club.start_time, club.host_name)
    )
    club_id = cursor.lastrowid
    conn.commit()
    cursor.execute("SELECT * FROM reading_clubs WHERE id = ?", (club_id,))
    new_club = cursor.fetchone()
    conn.close()
    return dict(new_club)

@app.get("/api/clubs/{club_id}/members", response_model=List[MemberResponse])
def get_members(club_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM members WHERE club_id = ? ORDER BY joined_at", (club_id,))
    members = cursor.fetchall()
    conn.close()
    return [dict(member) for member in members]

@app.post("/api/clubs/{club_id}/members")
def signup_member(club_id: int, member: MemberSignup):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM reading_clubs WHERE id = ?", (club_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="读书会不存在")
    
    try:
        cursor.execute(
            "INSERT INTO members (club_id, nickname) VALUES (?, ?)",
            (club_id, member.nickname)
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        raise HTTPException(status_code=400, detail="该昵称已报名此读书会")
    
    member_id = cursor.lastrowid
    cursor.execute("SELECT * FROM members WHERE id = ?", (member_id,))
    new_member = cursor.fetchone()
    conn.close()
    return dict(new_member)

@app.delete("/api/clubs/{club_id}/members/{nickname}")
def cancel_signup(club_id: int, nickname: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM members WHERE club_id = ? AND nickname = ?", (club_id, nickname))
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="未找到该成员")
    conn.commit()
    conn.close()
    return {"message": "取消报名成功"}

@app.post("/api/clubs/{club_id}/toggle-review-collection")
def toggle_review_collection(club_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM reading_clubs WHERE id = ?", (club_id,))
    club = cursor.fetchone()
    if not club:
        conn.close()
        raise HTTPException(status_code=404, detail="读书会不存在")
    
    new_status = not bool(club["review_collection_active"])
    cursor.execute(
        "UPDATE reading_clubs SET review_collection_active = ? WHERE id = ?",
        (new_status, club_id)
    )
    conn.commit()
    conn.close()
    return {"review_collection_active": new_status}

@app.get("/api/clubs/{club_id}/reviews", response_model=List[ReviewResponse])
def get_reviews(club_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM reviews WHERE club_id = ? ORDER BY submitted_at DESC", (club_id,))
    reviews = cursor.fetchall()
    conn.close()
    return [dict(review) for review in reviews]

@app.post("/api/clubs/{club_id}/reviews", response_model=ReviewResponse)
def submit_review(club_id: int, review: ReviewSubmit):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT review_collection_active FROM reading_clubs WHERE id = ?", (club_id,))
    club = cursor.fetchone()
    if not club:
        conn.close()
        raise HTTPException(status_code=404, detail="读书会不存在")
    
    if not bool(club["review_collection_active"]):
        conn.close()
        raise HTTPException(status_code=400, detail="书评收集未开启")
    
    cursor.execute(
        "INSERT INTO reviews (club_id, nickname, content) VALUES (?, ?, ?)",
        (club_id, review.nickname, review.content)
    )
    review_id = cursor.lastrowid
    conn.commit()
    cursor.execute("SELECT * FROM reviews WHERE id = ?", (review_id,))
    new_review = cursor.fetchone()
    conn.close()
    return dict(new_review)

if __name__ == "__main__":
    import uvicorn
    import os
    from dotenv import load_dotenv
    load_dotenv()
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
