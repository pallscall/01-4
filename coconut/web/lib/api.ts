import { ReadingSession } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function getSessions(): Promise<ReadingSession[]> {
  const res = await fetch(`${API_BASE_URL}/api/sessions`, { cache: 'no-store' });
  if (!res.ok) throw new Error('获取读书会列表失败');
  return res.json();
}

export async function getSession(sessionId: number): Promise<ReadingSession> {
  const res = await fetch(`${API_BASE_URL}/api/sessions/${sessionId}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('获取读书会详情失败');
  return res.json();
}

export async function createSession(data: {
  book_title: string;
  start_time: string;
  host_name: string;
}) {
  const res = await fetch(`${API_BASE_URL}/api/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('创建读书会失败');
  return res.json();
}

export async function joinSession(sessionId: number, nickname: string) {
  const res = await fetch(`${API_BASE_URL}/api/sessions/${sessionId}/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || '报名失败');
  }
  return res.json();
}

export async function leaveSession(sessionId: number, nickname: string) {
  const res = await fetch(`${API_BASE_URL}/api/sessions/${sessionId}/leave`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || '取消报名失败');
  }
  return res.json();
}

export async function addReview(sessionId: number, nickname: string, content: string) {
  const res = await fetch(`${API_BASE_URL}/api/sessions/${sessionId}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname, content }),
  });
  if (!res.ok) throw new Error('提交书评失败');
  return res.json();
}
