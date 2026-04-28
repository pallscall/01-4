export interface ReadingClub {
  id: number
  book_name: string
  start_time: string
  host_name: string
  review_collection_active: boolean
  created_at: string
}

export interface Member {
  id: number
  nickname: string
  joined_at: string
}

export interface Review {
  id: number
  nickname: string
  content: string
  submitted_at: string
}

export interface ApiError {
  detail: string
}
