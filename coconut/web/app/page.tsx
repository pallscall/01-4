'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getSessions, createSession } from '@/lib/api';
import { ReadingSession } from '@/lib/types';

export default function Home() {
  const [sessions, setSessions] = useState<ReadingSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    book_title: '',
    start_time: '',
    host_name: '',
  });

  useEffect(() => {
    loadSessions();
  }, []);

  async function loadSessions() {
    try {
      const data = await getSessions();
      setSessions(data);
    } catch (err) {
      console.error('加载失败', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createSession(formData);
      setShowForm(false);
      setFormData({ book_title: '', start_time: '', host_name: '' });
      await loadSessions();
    } catch (err) {
      alert('创建失败');
    }
  }

  if (loading) return <div>加载中...</div>;

  return (
    <div>
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>读书会列表</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '8px 16px',
            background: '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          {showForm ? '取消' : '创建读书会'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          style={{
            padding: '20px',
            background: '#f5f5f5',
            borderRadius: '8px',
            marginBottom: '20px',
          }}
        >
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', marginBottom: '4px' }}>书名</label>
            <input
              type="text"
              value={formData.book_title}
              onChange={(e) => setFormData({ ...formData, book_title: e.target.value })}
              required
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
            />
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', marginBottom: '4px' }}>开始时间</label>
            <input
              type="datetime-local"
              value={formData.start_time}
              onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              required
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
            />
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', marginBottom: '4px' }}>主持人姓名</label>
            <input
              type="text"
              value={formData.host_name}
              onChange={(e) => setFormData({ ...formData, host_name: e.target.value })}
              required
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
            />
          </div>
          <button
            type="submit"
            style={{
              padding: '8px 16px',
              background: '#0070f3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            创建
          </button>
        </form>
      )}

      <div style={{ display: 'grid', gap: '16px' }}>
        {sessions.length === 0 ? (
          <p style={{ color: '#999', textAlign: 'center', padding: '40px 0' }}>暂无读书会，快来创建第一个吧！</p>
        ) : (
          sessions.map((session) => (
            <Link
              key={session.id}
              href={`/sessions/${session.id}`}
              style={{
                padding: '20px',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#0070f3')}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#e0e0e0')}
            >
              <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>{session.book_title}</h3>
              <p style={{ margin: '4px 0', color: '#666', fontSize: '14px' }}>
                🕐 {new Date(session.start_time).toLocaleString('zh-CN')}
              </p>
              <p style={{ margin: '4px 0', color: '#666', fontSize: '14px' }}>🎙️ 主持人：{session.host_name}</p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
