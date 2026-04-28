export interface ReadingSession {
  id: number;
  book_title: string;
  start_time: string;
  host_name: string;
  created_at: string;
  participants?: Participant[];
  reviews?: Review[];
}

export interface Participant {
  id: number;
  session_id: number;
  nickname: string;
  joined_at: string;
}

export interface Review {
  id: number;
  session_id: number;
  nickname: string;
  content: string;
  created_at: string;
}
