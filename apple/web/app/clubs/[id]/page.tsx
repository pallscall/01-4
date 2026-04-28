'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ReadingClub, Member, Review } from '../../types'
import { fetchClub, fetchMembers, fetchReviews, signupMember, cancelSignup, toggleReviewCollection, submitReview } from '../../lib/api'

export default function ClubDetail({ params }: { params: { id: string } }) {
  const clubId = parseInt(params.id)
  const [club, setClub] = useState<ReadingClub | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [nickname, setNickname] = useState('')
  const [reviewContent, setReviewContent] = useState('')
  const [isHost, setIsHost] = useState(false)
  const [hostName, setHostName] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    loadData()
  }, [clubId])

  const loadData = async () => {
    try {
      const [clubData, membersData, reviewsData] = await Promise.all([
        fetchClub(clubId),
        fetchMembers(clubId),
        fetchReviews(clubId),
      ])
      setClub(clubData)
      setMembers(membersData)
      setReviews(reviewsData)
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nickname.trim()) return

    setError('')
    setSuccess('')
    try {
      await signupMember(clubId, nickname.trim())
      setSuccess('报名成功！')
      setNickname('')
      loadData()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleCancelSignup = async () => {
    if (!nickname.trim()) return

    setError('')
    setSuccess('')
    try {
      await cancelSignup(clubId, nickname.trim())
      setSuccess('取消报名成功！')
      loadData()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleToggleReviewCollection = async () => {
    try {
      const result = await toggleReviewCollection(clubId)
      setClub({ ...club!, review_collection_active: result.review_collection_active })
    } catch (err) {
      console.error('Failed to toggle review collection:', err)
    }
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nickname.trim() || !reviewContent.trim()) return

    setError('')
    setSuccess('')
    try {
      await submitReview(clubId, nickname.trim(), reviewContent.trim())
      setSuccess('书评提交成功！')
      setReviewContent('')
      loadData()
    } catch (err: any) {
      setError(err.message)
    }
  }

  if (loading) {
    return (
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '4rem 2rem', textAlign: 'center' }}>
        <p style={{ color: '#6e6e73' }}>加载中...</p>
      </div>
    )
  }

  if (!club) {
    return (
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '4rem 2rem', textAlign: 'center' }}>
        <p style={{ color: '#ff3b30' }}>读书会不存在</p>
        <Link href="/" style={{ color: '#0071e3', textDecoration: 'none' }}>返回列表</Link>
      </div>
    )
  }

  const isMember = members.some((m) => m.nickname === nickname.trim())

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <Link href="/" style={{ color: '#0071e3', textDecoration: 'none' }}>← 返回列表</Link>
      </div>

      <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: 12, marginBottom: '2rem', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <h1 style={{ margin: '0 0 1rem 0', color: '#1d1d1f' }}>📖 {club.book_name}</h1>
        <div style={{ display: 'flex', gap: '2rem', color: '#6e6e73', marginBottom: '1.5rem' }}>
          <span>👤 主持人: {club.host_name}</span>
          <span>📅 开始时间: {club.start_time}</span>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.875rem', color: '#6e6e73' }}>
              输入昵称进行操作
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value)
                setIsHost(e.target.value.trim() === club.host_name)
                setHostName(e.target.value.trim())
              }}
              style={{
                padding: '0.5rem',
                border: '1px solid #d2d2d7',
                borderRadius: 6,
                width: 200,
              }}
              placeholder="请输入昵称"
            />
          </div>
        </div>

        {isHost && (
          <div style={{ marginTop: '1rem' }}>
            <button
              onClick={handleToggleReviewCollection}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: club.review_collection_active ? '#ff9500' : '#34c759',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                cursor: 'pointer',
              }}
            >
              {club.review_collection_active ? '关闭书评收集' : '开启书评收集'}
            </button>
            <span style={{ marginLeft: '0.75rem', color: '#6e6e73', fontSize: '0.875rem' }}>
              当前状态: {club.review_collection_active ? '✅ 收集中' : '⏸️ 已关闭'}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div style={{ padding: '0.75rem 1rem', backgroundColor: '#fff2f2', color: '#ff3b30', borderRadius: 8, marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{ padding: '0.75rem 1rem', backgroundColor: '#f0fff4', color: '#34c759', borderRadius: 8, marginBottom: '1rem' }}>
          {success}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <h2 style={{ margin: '0 0 1rem 0', color: '#1d1d1f', fontSize: '1.25rem' }}>
            👥 报名成员 ({members.length})
          </h2>

          {nickname && (
            <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
              {!isMember ? (
                <button
                  onClick={handleSignup}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    backgroundColor: '#0071e3',
                    color: 'white',
                    border: 'none',
                    borderRadius: 6,
                    cursor: 'pointer',
                  }}
                >
                  报名参加
                </button>
              ) : (
                <button
                  onClick={handleCancelSignup}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    backgroundColor: '#ff3b30',
                    color: 'white',
                    border: 'none',
                    borderRadius: 6,
                    cursor: 'pointer',
                  }}
                >
                  取消报名
                </button>
              )}
            </div>
          )}

          {members.length === 0 ? (
            <p style={{ color: '#6e6e73', textAlign: 'center', padding: '1rem' }}>暂无成员报名</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 300, overflowY: 'auto' }}>
              {members.map((member) => (
                <div
                  key={member.id}
                  style={{
                    padding: '0.5rem 0.75rem',
                    backgroundColor: member.nickname === club.host_name ? '#e8f4ff' : '#f5f5f7',
                    borderRadius: 6,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span>{member.nickname}</span>
                  {member.nickname === club.host_name && (
                    <span style={{ fontSize: '0.75rem', color: '#0071e3' }}>主持人</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <h2 style={{ margin: '0 0 1rem 0', color: '#1d1d1f', fontSize: '1.25rem' }}>
            ✍️ 一句话书评 ({reviews.length})
          </h2>

          {club.review_collection_active && nickname && (
            <div style={{ marginBottom: '1rem' }}>
              <textarea
                value={reviewContent}
                onChange={(e) => setReviewContent(e.target.value)}
                placeholder="写下你的一句话书评..."
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d2d2d7',
                  borderRadius: 6,
                  resize: 'vertical',
                  minHeight: 80,
                  marginBottom: '0.5rem',
                  boxSizing: 'border-box',
                  fontSize: '0.875rem',
                }}
              />
              <button
                onClick={handleSubmitReview}
                disabled={!reviewContent.trim()}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  backgroundColor: reviewContent.trim() ? '#34c759' : '#d2d2d7',
                  color: 'white',
                  border: 'none',
                  borderRadius: 6,
                  cursor: reviewContent.trim() ? 'pointer' : 'not-allowed',
                }}
              >
                提交书评
              </button>
            </div>
          )}

          {!club.review_collection_active && (
            <p style={{ color: '#6e6e73', textAlign: 'center', padding: '1rem', fontSize: '0.875rem' }}>
              书评收集暂未开启
            </p>
          )}

          {club.review_collection_active && !nickname && (
            <p style={{ color: '#6e6e73', textAlign: 'center', padding: '1rem', fontSize: '0.875rem' }}>
              请先输入昵称再提交书评
            </p>
          )}

          {reviews.length === 0 ? (
            club.review_collection_active && (
              <p style={{ color: '#6e6e73', textAlign: 'center', padding: '1rem' }}>暂无书评</p>
            )
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: 350, overflowY: 'auto' }}>
              {reviews.map((review) => (
                <div
                  key={review.id}
                  style={{
                    padding: '0.75rem',
                    backgroundColor: '#f5f5f7',
                    borderRadius: 8,
                  }}
                >
                  <div style={{ fontWeight: 500, color: '#1d1d1f', marginBottom: '0.25rem' }}>
                    {review.nickname}
                  </div>
                  <div style={{ color: '#424245', fontSize: '0.9rem' }}>{review.content}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
