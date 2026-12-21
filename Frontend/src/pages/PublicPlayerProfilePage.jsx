import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  RiArrowLeftLine,
  RiChat3Line,
  RiExternalLinkLine,
  RiHeartFill,
  RiHeartLine,
  RiMapPin2Line,
  RiSendPlane2Line,
  RiShareForwardLine,
  RiShieldCheckLine,
  RiTrophyLine,
  RiUserLine,
} from 'react-icons/ri'
import api from '../api/apiConfig'
import { fetchPublicPlayerById } from '../utils/publicPlayers'
import './hknSarsaPlayers.css'

export default function PublicPlayerProfilePage() {
  const { memberId } = useParams()
  const [player, setPlayer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [openComments, setOpenComments] = useState({})
  const [likedMap, setLikedMap] = useState({})
  const [commentDraft, setCommentDraft] = useState({})
  const [nameDraft, setNameDraft] = useState({})
  const [busyIdx, setBusyIdx] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setNotFound(false)
    fetchPublicPlayerById(memberId)
      .then((data) => {
        if (!active) return
        if (data && data.memberId) {
          setPlayer(data)
        } else {
          setNotFound(true)
        }
      })
      .catch(() => {
        if (active) setNotFound(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [memberId])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const handleLike = async (idx) => {
    if (likedMap[idx] || busyIdx === idx) return
    setBusyIdx(idx)
    try {
      const { data } = await api.post(`/players/${encodeURIComponent(memberId)}/achievements/${idx}/like`)
      setLikedMap((prev) => ({ ...prev, [idx]: true }))
      setPlayer((prev) => {
        if (!prev) return prev
        const next = [...prev.achievements]
        next[idx] = { ...next[idx], likes: data.likes }
        return { ...prev, achievements: next }
      })
    } catch {
      showToast('Could not save like right now.')
    } finally {
      setBusyIdx(null)
    }
  }

  const handleComment = async (e, idx) => {
    e.preventDefault()
    const text = String(commentDraft[idx] || '').trim()
    if (!text) return
    const name = String(nameDraft[idx] || 'Supporter').trim() || 'Supporter'
    setBusyIdx(idx)
    try {
      const { data } = await api.post(`/players/${encodeURIComponent(memberId)}/achievements/${idx}/comment`, { name, text })
      setCommentDraft((prev) => ({ ...prev, [idx]: '' }))
      setPlayer((prev) => {
        if (!prev) return prev
        const next = [...prev.achievements]
        next[idx] = { ...next[idx], comments: data.comments }
        return { ...prev, achievements: next }
      })
      showToast('Comment posted!')
    } catch {
      showToast('Could not post comment right now.')
    } finally {
      setBusyIdx(null)
    }
  }

  const handleShare = async (achievement) => {
    const shareUrl = window.location.href
    const shareText = `Check out ${player.name}'s achievement at HKN Sarsa: ${achievement.title}${achievement.position ? ` (${achievement.position})` : ''}!`
    if (navigator.share) {
      try {
        await navigator.share({ title: `${player.name} · HKN Sarsa`, text: shareText, url: shareUrl })
        return
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`)
      showToast('Achievement link copied to clipboard!')
    } catch {
      showToast('Copy the page URL from your browser to share.')
    }
  }

  if (loading) {
    return (
      <section className="hkn-players-page" style={{ minHeight: '60vh', textAlign: 'center', paddingTop: '80px' }}>
        <p style={{ fontSize: '15px', fontWeight: 700, color: '#475569' }}>Loading athlete profile...</p>
      </section>
    )
  }

  if (notFound || !player) {
    return (
      <section className="hkn-players-page" style={{ minHeight: '60vh' }}>
        <Link to="/players" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#0b1f3a', marginBottom: '24px', textDecoration: 'none' }}>
          <RiArrowLeftLine /> Back to Players
        </Link>
        <div style={{ background: 'rgba(255,255,255,0.85)', border: '1.5px dashed #cbd5e1', borderRadius: '24px', padding: '56px 24px', textAlign: 'center', color: '#475569' }}>
          <p style={{ fontSize: '18px', fontWeight: 800, color: '#0b1f3a', marginBottom: '6px' }}>Player profile not found</p>
          <p style={{ fontSize: '14px' }}>This Member ID may have been removed or does not exist in our records.</p>
        </div>
      </section>
    )
  }

  const achievements = Array.isArray(player.achievements) ? player.achievements : []

  return (
    <section className="hkn-players-page" style={{ minHeight: '65vh' }}>
      {toast && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999, background: '#0b1f3a', color: '#fff', padding: '12px 18px', borderRadius: '14px', fontSize: '13px', fontWeight: 700, boxShadow: '0 10px 30px rgba(0,0,0,0.22)' }}>
          {toast}
        </div>
      )}

      <Link to="/players" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#0b1f3a', marginBottom: '24px', textDecoration: 'none' }}>
        <RiArrowLeftLine /> Back to Players
      </Link>

      <div style={{ background: '#fff', borderRadius: '28px', overflow: 'hidden', boxShadow: '0 18px 45px rgba(11,31,58,0.08)', border: '1px solid #e2e8f0', maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ background: 'linear-gradient(135deg, #0b1f3a 0%, #15406b 100%)', padding: '36px 32px', color: '#fff', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '24px' }}>
          <div style={{ width: '112px', height: '112px', borderRadius: '50%', border: '4px solid #f5c451', overflow: 'hidden', background: '#1e3a5f', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {player.photo ? (
              <img src={player.photo} alt={player.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <RiUserLine size={48} color="#cbd5e1" />
            )}
          </div>
          <div style={{ flex: 1, minWidth: '220px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ background: 'rgba(245,196,81,0.2)', color: '#fde68a', padding: '4px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.06em' }}>
                {player.memberId}
              </span>
              {player.isVerified && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(16,185,129,0.2)', color: '#6ee7b7', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700 }}>
                  <RiShieldCheckLine /> Verified Athlete
                </span>
              )}
            </div>
            <h1 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.25rem)', fontWeight: 900, margin: '0 0 8px 0', color: '#fff' }}>{player.name}</h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '13px', color: '#cbd5e1', fontWeight: 600 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><RiMapPin2Line /> {player.location || player.villageCity || 'Sarsa, Kurukshetra, Haryana'}</span>
              {player.gender && <span>{player.gender}</span>}
              <span>{player.role || 'Regular Player'}</span>
            </div>
          </div>
        </div>

        <div style={{ padding: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '22px' }}>
            <h2 style={{ fontSize: '21px', fontWeight: 900, color: '#0b1f3a', margin: 0, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <RiTrophyLine color="#d97706" /> Achievements ({achievements.length})
            </h2>
            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Like, comment &amp; share athlete milestones</span>
          </div>

          {achievements.length === 0 ? (
            <div style={{ background: '#f8fafc', border: '1.5px dashed #cbd5e1', borderRadius: '20px', padding: '42px 20px', textAlign: 'center', color: '#64748b' }}>
              <RiTrophyLine size={38} color="#cbd5e1" style={{ marginBottom: '8px' }} />
              <p style={{ fontWeight: 700, color: '#334155', margin: '0 0 4px 0' }}>No achievements posted yet</p>
              <p style={{ fontSize: '13px', margin: 0 }}>Medals and tournament wins shared by this athlete will show up here.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {achievements.map((a, idx) => {
                const isImageProof = a.proofUrl && (a.proofType?.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(a.proofUrl))
                const comments = Array.isArray(a.comments) ? a.comments : []
                const isOpen = Boolean(openComments[idx])
                return (
                  <article
                    key={`${a._id || a.title}-${idx}`}
                    style={{ background: '#fff', border: '1px solid #e2e8f0', borderTop: '5px solid #0b1f3a', borderRadius: '22px', padding: '24px', boxShadow: '0 8px 24px rgba(11,31,58,0.05)' }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '10px', marginBottom: '10px' }}>
                      <span style={{ background: '#fef3c7', color: '#92400e', padding: '4px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {a.level || 'Achievement'}{a.position ? ` · ${a.position}` : ''}
                      </span>
                      <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
                        {[a.date, a.venue].filter(Boolean).join(' · ')}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '20px', fontWeight: 900, color: '#0b1f3a', margin: '6px 0 4px 0' }}>{a.title}</h3>
                    {a.eventName && <p style={{ fontSize: '14px', fontWeight: 700, color: '#334155', margin: '0 0 8px 0' }}>{a.eventName}</p>}
                    {a.description && <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.6, margin: '6px 0 12px 0' }}>{a.description}</p>}

                    {isImageProof && (
                      <div style={{ margin: '12px 0', borderRadius: '14px', overflow: 'hidden', border: '1px solid #e2e8f0', maxHeight: '340px', background: '#f8fafc' }}>
                        <img src={a.proofUrl} alt={a.title} style={{ width: '100%', maxHeight: '340px', objectFit: 'contain', display: 'block' }} />
                      </div>
                    )}

                    {a.proofUrl && (
                      <div style={{ marginBottom: '14px' }}>
                        <a href={a.proofUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#e0f2fe', color: '#0369a1', padding: '6px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: 800, textDecoration: 'none' }}>
                          View Proof Certificate <RiExternalLinkLine size={14} />
                        </a>
                      </div>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', paddingTop: '14px', borderTop: '1px solid #f1f5f9' }}>
                      <button
                        type="button"
                        onClick={() => handleLike(idx)}
                        disabled={busyIdx === idx}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '999px', border: likedMap[idx] ? '1px solid #fecdd3' : '1px solid #e2e8f0', background: likedMap[idx] ? '#fff1f2' : '#f8fafc', color: likedMap[idx] ? '#e11d48' : '#334155', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        {likedMap[idx] ? <RiHeartFill size={16} /> : <RiHeartLine size={16} />}
                        <span>{a.likes || 0} {a.likes === 1 ? 'Like' : 'Likes'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOpenComments((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '999px', border: '1px solid #e2e8f0', background: isOpen ? '#eff6ff' : '#f8fafc', color: isOpen ? '#1d4ed8' : '#334155', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        <RiChat3Line size={16} />
                        <span>{comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleShare(a)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '999px', border: '1px solid #e2e8f0', background: '#f8fafc', color: '#334155', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        <RiShareForwardLine size={16} />
                        <span>Share</span>
                      </button>
                    </div>

                    {isOpen && (
                      <div style={{ marginTop: '14px', background: '#f8fafc', borderRadius: '16px', padding: '14px', border: '1px solid #e2e8f0' }}>
                        <form onSubmit={(e) => handleComment(e, idx)} style={{ display: 'grid', gap: '8px', marginBottom: comments.length ? '12px' : 0 }}>
                          <input
                            type="text"
                            value={nameDraft[idx] || ''}
                            onChange={(e) => setNameDraft((prev) => ({ ...prev, [idx]: e.target.value }))}
                            placeholder="Your name (optional)"
                            style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                          />
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                              type="text"
                              value={commentDraft[idx] || ''}
                              onChange={(e) => setCommentDraft((prev) => ({ ...prev, [idx]: e.target.value }))}
                              placeholder="Write a congratulatory comment..."
                              style={{ flex: 1, padding: '9px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                            />
                            <button
                              type="submit"
                              disabled={busyIdx === idx}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '9px 14px', borderRadius: '10px', border: 'none', background: '#0b1f3a', color: '#fff', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              <RiSendPlane2Line /> Post
                            </button>
                          </div>
                        </form>
                        <div style={{ display: 'grid', gap: '8px' }}>
                          {comments.map((c, cIdx) => (
                            <div key={cIdx} style={{ background: '#fff', borderRadius: '10px', padding: '9px 12px', border: '1px solid #e2e8f0' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 800, color: '#0b1f3a', marginBottom: '2px' }}>
                                <span>{c.name || 'Supporter'}</span>
                                {c.createdAt && <span style={{ color: '#94a3b8', fontWeight: 600 }}>{new Date(c.createdAt).toLocaleDateString()}</span>}
                              </div>
                              <p style={{ fontSize: '13px', color: '#334155', margin: 0 }}>{c.text}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
