'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getSession, joinSession, leaveSession, addReview } from '@/lib/api';
import { ReadingSession } from '@/lib/types';

export default function SessionPage() {
  const params = useParams();
  const sessionId = parseInt(params.id as string);
  const [session, setSession] = useState<ReadingSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [nickname, setNickname] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [hasJoined, setHasJoined] = useState(false);

  useEffect(() => {
    loadSession();
  }, [sessionId]);

  async function loadSession() {
    try {
      const data = await getSession(sessionId);
      setSession(data);
    } catch (err) {
      console.error('加载失败', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin() {
    if (!nickname.trim()) {
      alert('请输入昵称');
      return;
    }
    try {
      await joinSession(sessionId, nickname.trim());
      await loadSession();
      setHasJoined(true);
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleLeave() {
    if (!nickname.trim()) {
      alert('请输入昵称');
      return;
    }
    try {
      await leaveSession(sessionId, nickname.trim());
      await loadSession();
      setHasJoined(false);
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleSubmitReview() {
    if (!nickname.trim() || !reviewContent.trim()) {
      alert('请输入昵称和书评内容');
      return;
    }
    try {
      await addReview(sessionId, nickname.trim(), reviewContent.trim());
      setReviewContent('');
      await loadSession();
    } catch (err) {
      alert('提交失败');
    }
  }

  if (loading) return <div>加载中...</div>;
  if (!session) return <div>读书会不存在</div>;

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <Link href="/" style={{ color: '#0070f3', textDecoration: 'none' }}>
        ← 返回列表
        </Link>
      </div>

      <div style={{ padding: '20px', border: '1px solid #e0e0e0', borderRadius: '8px', marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 12px 0' }}>{session.book_title}</h2>
        <p style={{ margin: '8px 0', color: '#666' }}>🕐 开始时间：{new Date(session.start_time).toLocaleString('zh-CN')}</p>
        <p style={{ margin: '8px 0', color: '#666' }}>🎙️ 主持人：{session.host_name}</p>
      </div>

      <div style={{ padding: '20px', background: '#f5f5f5', borderRadius: '8px', marginBottom: '20px' }}>
        <h3 style={{ margin: '0 0 12px 0' }}>报名参加</h3>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
          <input
            type="text"
            placeholder="你的昵称"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
          />
          <button
            onClick={handleJoin}
            style={{
              padding: '8px 16px',
              background: '#0070f3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            报名
          </button>
          <button
            onClick={handleLeave}
            style={{
              padding: '8px 16px',
              background: '#ff4444',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            取消报名
          </button>
        </div>
        <div>
          <strong>已报名 ({session.participants?.length || 0})：</strong>
          {session.participants?.length === 0 ? (
            <span style={{ color: '#999', marginLeft: '8px' }}>暂无报名</span>
          ) : (
            <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
              {session.participants?.map((p) => (
                <li key={p.id}>{p.nickname}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div style={{ padding: '20px', border: '1px solid #e0e0e0', borderRadius: '8px', marginBottom: '20px' }}>
        <h3 style={{ margin: '0 0 12px 0' }}>一句话书评</h3>
        <div style={{ marginBottom: '12px' }}>
          <textarea
            placeholder="写下你的书评..."
            value={reviewContent}
            onChange={(e) => setReviewContent(e.target.value)}
            rows={3}
            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd', resize: 'vertical' }}
          />
        </div>
        <button
          onClick={handleSubmitReview}
          style={{
            padding: '8px 16px',
            background: '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          提交书评
        </button>
      </div>

      <div>
        {session.reviews?.length === 0 ? (
          <p style={{ color: '#999', textAlign: 'center', padding: '20px 0' }}>暂无书评</p>
        ) : (
            session.reviews?.map((review) => (
            <div key={review.id} style={{ padding: '16px', borderBottom: '1px solid #eee' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <strong>{review.nickname}</strong>
              </div>
              <p style={{ margin: 0 }}>{review.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
