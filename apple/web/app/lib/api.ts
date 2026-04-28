const API_BASE = 'http://localhost:8000'

export async function fetchClubs() {
  const res = await fetch(`${API_BASE}/api/clubs`, { next: { revalidate: 0 } })
  if (!res.ok) throw new Error('Failed to fetch clubs')
  return res.json()
}

export async function fetchClub(id: number) {
  const res = await fetch(`${API_BASE}/api/clubs/${id}`, { next: { revalidate: 0 } })
  if (!res.ok) throw new Error('Failed to fetch club')
  return res.json()
}

export async function createClub(data: { book_name: string; start_time: string; host_name: string }) {
  const res = await fetch(`${API_BASE}/api/clubs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create club')
  return res.json()
}

export async function fetchMembers(clubId: number) {
  const res = await fetch(`${API_BASE}/api/clubs/${clubId}/members`, { next: { revalidate: 0 } })
  if (!res.ok) throw new Error('Failed to fetch members')
  return res.json()
}

export async function signupMember(clubId: number, nickname: string) {
  const res = await fetch(`${API_BASE}/api/clubs/${clubId}/members`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.detail || 'Failed to signup')
  }
  return res.json()
}

export async function cancelSignup(clubId: number, nickname: string) {
  const res = await fetch(`${API_BASE}/api/clubs/${clubId}/members/${encodeURIComponent(nickname)}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error('Failed to cancel signup')
  return res.json()
}

export async function toggleReviewCollection(clubId: number) {
  const res = await fetch(`${API_BASE}/api/clubs/${clubId}/toggle-review-collection`, {
    method: 'POST',
  })
  if (!res.ok) throw new Error('Failed to toggle review collection')
  return res.json()
}

export async function fetchReviews(clubId: number) {
  const res = await fetch(`${API_BASE}/api/clubs/${clubId}/reviews`, { next: { revalidate: 0 } })
  if (!res.ok) throw new Error('Failed to fetch reviews')
  return res.json()
}

export async function submitReview(clubId: number, nickname: string, content: string) {
  const res = await fetch(`${API_BASE}/api/clubs/${clubId}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname, content }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.detail || 'Failed to submit review')
  }
  return res.json()
}
