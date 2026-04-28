'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ReadingClub } from './types'
import { fetchClubs } from './lib/api'

export default function Home() {
  const [clubs, setClubs] = useState<ReadingClub[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadClubs()
  }, [])

  const loadClubs = async () => {
    try {
      const data = await fetchClubs()
      setClubs(data)
    } catch (error) {
      console.error('Failed to load clubs:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, color: '#1d1d1f' }}>📚 团队读书会</h1>
        <Link
          href="/create"
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#0071e3',
            color: 'white',
            borderRadius: 8,
            textDecoration: 'none',
            fontWeight: 500,
          }}
        >
          创建读书会
        </Link>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: '#6e6e73' }}>加载中...</p>
      ) : clubs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', backgroundColor: 'white', borderRadius: 12 }}>
          <p style={{ color: '#6e6e73', fontSize: '1.1rem' }}>暂无读书会，点击上方按钮创建第一个吧！</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {clubs.map((club) => (
            <Link
              key={club.id}
              href={`/clubs/${club.id}`}
              style={{
                padding: '1.5rem',
                backgroundColor: 'white',
                borderRadius: 12,
                textDecoration: 'none',
                color: 'inherit',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'
              }}
            >
              <h3 style={{ margin: '0 0 0.75rem 0', color: '#1d1d1f', fontSize: '1.25rem' }}>
                {club.book_name}
              </h3>
              <div style={{ display: 'flex', gap: '1.5rem', color: '#6e6e73', fontSize: '0.9rem' }}>
                <span>👤 {club.host_name}</span>
                <span>📅 {club.start_time}</span>
                {club.review_collection_active && (
                  <span style={{ color: '#34c759' }}>✍️ 书评选集中</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
