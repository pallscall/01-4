'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getBookClubs, createBookClub, BookClub } from '@/lib/api'

export default function Home() {
  const [clubs, setClubs] = useState<BookClub[]>([])
  const [formData, setFormData] = useState({
    book_title: '',
    start_time: '',
    host_name: '',
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadClubs()
  }, [])

  async function loadClubs() {
    try {
      const data = await getBookClubs()
      setClubs(data)
    } catch (error) {
      console.error('加载读书会列表失败:', error)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      await createBookClub(formData)
      setFormData({ book_title: '', start_time: '', host_name: '' })
      setMessage('读书会创建成功！')
      loadClubs()
    } catch (error) {
      setMessage('创建失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem', color: '#1a1a1a' }}>
        📚 团队读书会
      </h1>

      <div style={{ background: '#f5f5f5', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: '#333' }}>创建新读书会</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#555' }}>书名</label>
            <input
              type="text"
              value={formData.book_title}
              onChange={(e) => setFormData({ ...formData, book_title: e.target.value })}
              placeholder="请输入书名"
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '1rem',
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#555' }}>开始时间</label>
            <input
              type="datetime-local"
              value={formData.start_time}
              onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '1rem',
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#555' }}>主持人姓名</label>
            <input
              type="text"
              value={formData.host_name}
              onChange={(e) => setFormData({ ...formData, host_name: e.target.value })}
              placeholder="请输入主持人姓名"
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '1rem',
              }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? '创建中...' : '创建读书会'}
          </button>
          {message && (
            <p style={{ color: message.includes('成功') ? '#059669' : '#dc2626', margin: 0 }}>
              {message}
            </p>
          )}
        </form>
      </div>

      <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#333' }}>读书会列表</h2>
      {clubs.length === 0 ? (
        <p style={{ color: '#666' }}>暂无读书会，快去创建一个吧！</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {clubs.map((club) => (
            <Link
              key={club.id}
              href={`/clubs/${club.id}`}
              style={{
                display: 'block',
                padding: '1.5rem',
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'box-shadow 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <h3 style={{ fontSize: '1.25rem', margin: '0 0 0.5rem 0', color: '#1a1a1a' }}>
                📖 {club.book_title}
              </h3>
              <p style={{ margin: '0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
                👤 主持人：{club.host_name}
              </p>
              <p style={{ margin: '0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
                🕐 开始时间：{club.start_time}
              </p>
              {club.review_collection_active ? (
                <span style={{ display: 'inline-block', marginTop: '0.5rem', padding: '0.25rem 0.75rem', background: '#dcfce7', color: '#166534', borderRadius: '9999px', fontSize: '0.8rem' }}>
                  ✍️ 书评收集中
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
