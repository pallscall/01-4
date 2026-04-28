'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClub } from '../lib/api'

export default function CreateClub() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    book_name: '',
    start_time: '',
    host_name: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const club = await createClub(formData)
      router.push(`/clubs/${club.id}`)
    } catch (err) {
      setError('创建失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 500, margin: '0 auto', padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <Link href="/" style={{ color: '#0071e3', textDecoration: 'none' }}>← 返回列表</Link>
      </div>

      <h1 style={{ margin: '0 0 2rem 0', color: '#1d1d1f' }}>创建读书会</h1>

      {error && (
        <div style={{ padding: '1rem', backgroundColor: '#fff2f2', color: '#ff3b30', borderRadius: 8, marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: '#1d1d1f', fontWeight: 500 }}>
            书名
          </label>
          <input
            type="text"
            value={formData.book_name}
            onChange={(e) => setFormData({ ...formData, book_name: e.target.value })}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d2d2d7',
              borderRadius: 8,
              fontSize: '1rem',
              boxSizing: 'border-box',
            }}
            placeholder="请输入书名"
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: '#1d1d1f', fontWeight: 500 }}>
            开始时间
          </label>
          <input
            type="datetime-local"
            value={formData.start_time}
            onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d2d2d7',
              borderRadius: 8,
              fontSize: '1rem',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: '#1d1d1f', fontWeight: 500 }}>
            主持人姓名
          </label>
          <input
            type="text"
            value={formData.host_name}
            onChange={(e) => setFormData({ ...formData, host_name: e.target.value })}
            required
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d2d2d7',
              borderRadius: 8,
              fontSize: '1rem',
              boxSizing: 'border-box',
            }}
            placeholder="请输入主持人姓名"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '0.875rem',
            backgroundColor: '#0071e3',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            fontSize: '1rem',
            fontWeight: 500,
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? '创建中...' : '创建读书会'}
        </button>
      </form>
    </div>
  )
}
