const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export interface BookClub {
  id: number
  book_title: string
  start_time: string
  host_name: string
  review_collection_active: number
  created_at: string
}

export interface Member {
  id: number
  book_club_id: number
  nickname: string
  joined_at: string
}

export interface Review {
  id: number
  book_club_id: number
  nickname: string
  content: string
  submitted_at: string
}

export interface BookClubDetail {
  club: BookClub
  members: Member[]
  reviews: Review[]
}

export async function getBookClubs(): Promise<BookClub[]> {
  const res = await fetch(`${API_BASE_URL}/api/book-clubs`, { cache: 'no-store' })
  return res.json()
}

export async function getBookClub(id: number): Promise<BookClubDetail> {
  const res = await fetch(`${API_BASE_URL}/api/book-clubs/${id}`, { cache: 'no-store' })
  return res.json()
}

export async function createBookClub(data: { book_title: string; start_time: string; host_name: string }) {
  const res = await fetch(`${API_BASE_URL}/api/book-clubs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return res.json()
}

export async function joinBookClub(clubId: number, nickname: string) {
  const res = await fetch(`${API_BASE_URL}/api/book-clubs/${clubId}/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname }),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.detail || '报名失败')
  }
  return res.json()
}

export async function leaveBookClub(clubId: number, nickname: string) {
  const res = await fetch(`${API_BASE_URL}/api/book-clubs/${clubId}/leave`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname }),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.detail || '取消报名失败')
  }
  return res.json()
}

export async function toggleReviewCollection(clubId: number, active: boolean) {
  const res = await fetch(`${API_BASE_URL}/api/book-clubs/${clubId}/toggle-review-collection`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ active }),
  })
  return res.json()
}

export async function submitReview(clubId: number, nickname: string, content: string) {
  const res = await fetch(`${API_BASE_URL}/api/book-clubs/${clubId}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname, content }),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.detail || '书评提交失败')
  }
  return res.json()
}
