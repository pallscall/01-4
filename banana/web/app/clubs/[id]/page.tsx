'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  getBookClub,
  joinBookClub,
  leaveBookClub,
  toggleReviewCollection,
  submitReview,
  BookClubDetail,
} from '@/lib/api'

export default function ClubDetail() {
  const params = useParams()
  const router = useRouter()
  const clubId = Number(params.id)

  const [data, setData] = useState<BookClubDetail | null>(null)
  const [nickname, setNickname] = useState('')
  const [reviewContent, setReviewContent] = useState('')
  const [reviewNickname, setReviewNickname] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    if (clubId) {
      loadClub()
    }
  }, [clubId])

  async function loadClub() {
    try {
      const clubData = await getBookClub(clubId)
      setData(clubData)
    } catch (error) {
      console.error('加载读书会详情失败:', error)
    }
  }

  function showMessage(type: string, text: string) {
    setMessage({ type, text })
    setTimeout(() => setMessage({ type: '', text: '' }), 3000)
  }

  async function handleJoin() {
    if (!nickname.trim()) return
    setLoading(true)
    try {
      await joinBookClub(clubId, nickname.trim())
      showMessage('success', '报名成功！')
      loadClub()
    } catch (error: any) {
      showMessage('error', error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleLeave() {
    if (!nickname.trim()) return
    setLoading(true)
    try {
      await leaveBookClub(clubId, nickname.trim())
      showMessage('success', '取消报名成功！')
      loadClub()
    } catch (error: any) {
      showMessage('error', error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleToggleReviewCollection(active: boolean) {
    setLoading(true)
    try {
      await toggleReviewCollection(clubId, active)
      showMessage('success', `书评收集已${active ? '开启' : '关闭'}`)
      loadClub()
    } catch (error) {
      showMessage('error', '操作失败')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmitReview() {
    if (!reviewNickname.trim() || !reviewContent.trim()) return
    setLoading(true)
    try {
      await submitReview(clubId, reviewNickname.trim(), reviewContent.trim())
      showMessage('success', '书评提交成功！')
      setReviewContent('')
      loadClub()
    } catch (error: any) {
      showMessage('error', error.message)
    } finally {
      setLoading(false)
    }
  }

  if (!data) {
    return (
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem', textAlign: 'center' }}>
        加载中...
      </div>
    )
  }

  const { club, members, reviews } = data

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem' }}>
      <button
        onClick={() => router.push('/')}
        style={{
          background: 'none',
          border: 'none',
          color: '#2563eb',
          cursor: 'pointer',
          fontSize: '1rem',
          marginBottom: '1.5rem',
          padding: 0,
        }}
      >
        ← 返回列表
      </button>

      {message.text && (
        <div
          style={{
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            background: message.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: message.type === 'success' ? '#166534' : '#991b1b',
          }}
        >
          {message.text}
        </div>
      )}

      <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', border: '1px solid #e5e7eb', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', margin: '0 0 1.5rem 0', color: '#1a1a1a' }}>
          📖 {club.book_title}
        </h1>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <p style={{ margin: '0.5rem 0', color: '#666' }}>
              <strong>主持人：</strong> {club.host_name}
            </p>
            <p style={{ margin: '0.5rem 0', color: '#666' }}>
              <strong>开始时间：</strong> {club.start_time}
            </p>
          </div>
          <div>
            <p style={{ margin: '0.5rem 0', color: '#666' }}>
              <strong>报名人数：</strong> {members.length} 人
            </p>
            <p style={{ margin: '0.5rem 0', color: '#666' }}>
              <strong>书评收集：</strong>
              <span style={{ color: club.review_collection_active ? '#16a34a' : '#dc2626' }}>
                {club.review_collection_active ? ' 进行中' : ' 未开启'}
              </span>
            </p>
          </div>
        </div>

        <div style={{ padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem' }}>成员报名</h3>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input
              type="text"
              placeholder="请输入你的昵称"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              style={{
                flex: 1,
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '1rem',
              }}
            />
            <button
              onClick={handleJoin}
              disabled={loading || !nickname.trim()}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
              }}
            >
              报名
            </button>
            <button
              onClick={handleLeave}
              disabled={loading || !nickname.trim()}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#dc2626',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
              }}
            >
              取消报名
            </button>
          </div>
          <div>
            <strong style={{ color: '#444' }}>已报名成员：</strong>
            {members.length === 0 ? (
              <span style={{ color: '#999', marginLeft: '0.5rem' }}>暂无成员</span>
            ) : (
              <div style={{ marginTop: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {members.map((member) => (
                  <span
                    key={member.id}
                    style={{
                      padding: '0.25rem 0.75rem',
                      background: '#e0e7ff',
                      color: '#3730a3',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                    }}
                  >
                    {member.nickname}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', border: '1px solid #e5e7eb', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', margin: '0 0 1.5rem 0' }}>✍️ 一句话书评</h2>
        
        <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #e5e7eb' }}>
          <p style={{ margin: '0 0 1rem 0', color: '#666' }}>
            <strong>主持人操作：</strong>
            {club.review_collection_active ? (
              <button
                onClick={() => handleToggleReviewCollection(false)}
                disabled={loading}
                style={{
                  marginLeft: '1rem',
                  padding: '0.5rem 1rem',
                  background: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                关闭书评收集
              </button>
            ) : (
              <button
                onClick={() => handleToggleReviewCollection(true)}
                disabled={loading}
                style={{
                  marginLeft: '1rem',
                  padding: '0.5rem 1rem',
                  background: '#16a34a',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                开启书评收集
              </button>
            )}
          </p>
        </div>

        {club.review_collection_active && (
          <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#f0fdf4', borderRadius: '8px' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem' }}>提交书评</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <input
                type="text"
                placeholder="你的昵称"
                value={reviewNickname}
                onChange={(e) => setReviewNickname(e.target.value)}
                style={{
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '1rem',
                }}
              />
              <textarea
                placeholder="写下你的一句话书评..."
                value={reviewContent}
                onChange={(e) => setReviewContent(e.target.value)}
                rows={3}
                style={{
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  resize: 'vertical',
                }}
              />
              <button
                onClick={handleSubmitReview}
                disabled={loading || !reviewNickname.trim() || !reviewContent.trim()}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#16a34a',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                  alignSelf: 'flex-start',
                }}
              >
                提交书评
              </button>
            </div>
          </div>
        )}

        <div>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem' }}>
            书评汇总 ({reviews.length})
          </h3>
          {reviews.length === 0 ? (
            <p style={{ color: '#999' }}>暂无书评</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {reviews.map((review) => (
                <div
                  key={review.id}
                  style={{
                    padding: '1rem',
                    background: '#f9fafb',
                    borderRadius: '8px',
                    borderLeft: '4px solid #2563eb',
                  }}
                >
                  <p style={{ margin: 0, color: '#333', fontSize: '1rem' }}>
                    "{review.content}"
                  </p>
                  <p style={{ margin: '0.5rem 0 0 0', color: '#666', fontSize: '0.875rem' }}>
                    —— {review.nickname}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
