import { forceScrollToTop } from '../components/common/ScrollToTop'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  RiArrowLeftLine,
  RiChat3Line,
  RiCheckLine,
  RiCloseLine,
  RiExternalLinkLine,
  RiHeartFill,
  RiHeartLine,
  RiMapPin2Line,
  RiSendPlane2Line,
  RiShareForwardLine,
  RiShieldCheckLine,
  RiTrophyLine,
  RiUserAddLine,
  RiUserLine,
} from 'react-icons/ri'
import api from '../api/apiConfig'
import { useAuth } from '../context/AuthContext'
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
  const [expandedText, setExpandedText] = useState({})
  const [busyIdx, setBusyIdx] = useState(null)
  const [isFollowing, setIsFollowing] = useState(false)
  const [followBusy, setFollowBusy] = useState(false)
  const [followersOpen, setFollowersOpen] = useState(false)
  const [followers, setFollowers] = useState([])
  const [followersLoading, setFollowersLoading] = useState(false)
  const [lightboxUrl, setLightboxUrl] = useState('')
  const [toast, setToast] = useState('')
  const { user } = useAuth()

  useEffect(() => {
    forceScrollToTop();
    const _t = setTimeout(forceScrollToTop, 120);
    return () => clearTimeout(_t);
  }, []);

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

  useEffect(() => {
    let active = true
    setIsFollowing(false)
    if (!user || !memberId) return () => { active = false }
    api.get(`/players/${encodeURIComponent(memberId)}/follow-status`)
      .then(({ data }) => { if (active) setIsFollowing(Boolean(data?.isFollowing)) })
      .catch(() => { if (active) setIsFollowing(false) })
    return () => { active = false }
  }, [memberId, user?._id, user?.id])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const handleFollow = async () => {
    if (!user) { showToast('Please log in or register to follow, like, or comment.'); return }
    if (followBusy || !player) return
    setFollowBusy(true)
    const nextAction = isFollowing ? 'unfollow' : 'follow'
    try {
      const { data } = await api.post(`/players/${encodeURIComponent(memberId)}/follow`, { action: nextAction })
      setIsFollowing(!isFollowing)
      setPlayer((prev) => prev ? { ...prev, followersCount: data.followersCount } : prev)
      showToast(!isFollowing ? `You're now following ${player.name}` : `Unfollowed ${player.name}`)
    } catch {
      showToast('Could not update follow right now.')
    } finally {
      setFollowBusy(false)
    }
  }

  const handleShowFollowers = async () => {
    setFollowersOpen(true)
    setFollowersLoading(true)
    try {
      const { data } = await api.get(`/players/${encodeURIComponent(memberId)}/followers`)
      setFollowers(Array.isArray(data?.followers) ? data.followers : [])
      setPlayer((prev) => prev ? { ...prev, followersCount: Number(data?.followersCount ?? prev.followersCount ?? 0) } : prev)
    } catch {
      showToast('Could not load the follower list right now.')
    } finally {
      setFollowersLoading(false)
    }
  }

  const handleLike = async (idx) => {
    if (!user) { showToast('Please log in or register to follow, like, or comment.'); return }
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
    if (!user) { showToast('Please log in or register to follow, like, or comment.'); return }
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
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`)
      showToast('Link copied to clipboard!')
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
        <div style={{ background: 'rgba(255,255,255,0.9)', border: '1.5px dashed #cbd5e1', borderRadius: '24px', padding: '56px 24px', textAlign: 'center', color: '#475569' }}>
          <p style={{ fontSize: '18px', fontWeight: 800, color: '#0b1f3a', marginBottom: '6px' }}>Player profile not found</p>
          <p style={{ fontSize: '14px' }}>This Member ID may have been removed or does not exist in our records.</p>
        </div>
      </section>
    )
  }

  const achievements = Array.isArray(player.achievements) ? player.achievements : []

  const renderMediaFrame = (url, alt) => (
    <button
      type="button"
      onClick={() => setLightboxUrl(url)}
      aria-label="Open full image"
      style={{
        position: 'relative',
        display: 'block',
        width: '100%',
        height: '380px',
        padding: 0,
        border: 'none',
        overflow: 'hidden',
        cursor: 'zoom-in',
        background: '#0f172a',
      }}
    >
      <img
        src={url}
        alt=""
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'blur(22px) brightness(0.55)',
          transform: 'scale(1.15)',
        }}
      />
      <img
        src={url}
        alt={alt}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          zIndex: 1,
        }}
      />
    </button>
  )

  return (
    <section className="hkn-players-page" style={{ minHeight: '70vh', background: '#f3f2ef', paddingTop: '28px', paddingBottom: '64px' }}>
      {toast && (
        <div style={{ position: 'fixed', top: '114px', left: '50%', transform: 'translateX(-50%)', zIndex: 10000, background: '#0b223d', color: '#ffffff', border: '1px solid #f7d229', padding: '12px 22px', borderRadius: '999px', fontSize: '14px', fontWeight: 700, boxShadow: '0 14px 36px rgba(11, 34, 61, 0.28)', maxWidth: '90vw', textAlign: 'center'}}>
          {toast}
        </div>
      )}

      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl('')}
          style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(2,6,23,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl('')}
            style={{ position: 'absolute', top: '20px', right: '20px', width: '40px', height: '40px', borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.18)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <RiCloseLine size={24} />
          </button>
          <img
            src={lightboxUrl}
            alt="Full achievement proof"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '94vw', maxHeight: '88vh', objectFit: 'contain', borderRadius: '12px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
          />
        </div>
      )}
      {followersOpen && (
        <div
          role="presentation"
          onClick={() => setFollowersOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'grid', placeItems: 'center', padding: 16, background: 'rgba(7, 22, 40, .58)' }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="followers-dialog-title"
            onClick={(e) => e.stopPropagation()}
            style={{ width: 'min(100%, 440px)', maxHeight: 'min(75vh, 620px)', overflowY: 'auto', borderRadius: 20, background: '#fff', padding: 20, boxShadow: '0 24px 70px rgba(0,0,0,.25)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <h2 id="followers-dialog-title" style={{ margin: 0, color: '#0b223d', fontSize: 20, fontWeight: 900 }}>Followers</h2>
              <button type="button" onClick={() => setFollowersOpen(false)} aria-label="Close followers" style={{ border: 0, background: '#f1f5f9', color: '#334155', borderRadius: 999, width: 34, height: 34, cursor: 'pointer', fontSize: 20 }}>×</button>
            </div>
            {followersLoading ? (
              <p style={{ color: '#64748b', fontSize: 14 }}>Loading followers...</p>
            ) : followers.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: 14 }}>No follower profiles are available yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {followers.map((follower) => (
                  follower.memberId ? (
                    <Link key={follower.memberId} to={`/players/${encodeURIComponent(follower.memberId)}`} onClick={() => setFollowersOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 10px', borderRadius: 12, color: '#0b223d', textDecoration: 'none', background: '#f8fafc' }}>
                      {follower.photo ? <img src={follower.photo} alt="" style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }} /> : <span style={{ display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: '50%', background: '#e2e8f0' }}><RiUserLine /></span>}
                      <span style={{ fontWeight: 800, fontSize: 13 }}>{follower.name}</span>
                    </Link>
                  ) : (
                    <div key={follower.id || follower.name} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 10px', borderRadius: 12, color: '#0b223d', background: '#f8fafc' }}>
                      {follower.photo ? <img src={follower.photo} alt="" style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }} /> : <span style={{ display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: '50%', background: '#e2e8f0' }}><RiUserLine /></span>}
                      <span style={{ fontWeight: 800, fontSize: 13 }}>{follower.name}</span>
                    </div>
                  )
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '0 12px' }}>
        <Link to="/players" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#0b1f3a', marginBottom: '16px', textDecoration: 'none', fontSize: '14px' }}>
          <RiArrowLeftLine /> Back to Players
        </Link>

        {/* Rich Profile Header Card (LinkedIn style) */}
        <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e0dfdc', marginBottom: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <div style={{ height: '112px', background: 'linear-gradient(125deg, #0b1f3a 0%, #15406b 55%, #1d5b8f 100%)', position: 'relative' }} />
          <div style={{ padding: '0 24px 22px 24px', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px', marginTop: '-56px', marginBottom: '12px' }}>
              <div style={{ width: '112px', height: '112px', borderRadius: '50%', border: '4px solid #fff', overflow: 'hidden', background: '#0b1f3a', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(11,31,58,0.18)' }}>
                {player.photo ? (
                  <img src={player.photo} alt={player.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <RiUserLine size={48} color="#cbd5e1" />
                )}
              </div>
              {(player.bio || (player.skills && player.skills.length > 0)) && (
                <div style={{ flex: '1 1 200px', minWidth: 0, paddingBottom: 8 }}>
                  {player.bio && (
                    <p style={{ margin: '0 0 8px', fontSize: 13, lineHeight: 1.45, color: '#e2e8f0', fontWeight: 500 }}>
                      {String(player.bio).slice(0, 140)}
                    </p>
                  )}
                  {Array.isArray(player.skills) && player.skills.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {player.skills.slice(0, 4).map((sk, i) => (
                        <span key={i} style={{ padding: '2px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: 'rgba(247,210,41,0.16)', color: '#f7d229', border: '1px solid rgba(247,210,41,0.35)' }}>
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={handleFollow}
                disabled={followBusy || user?.memberId === memberId}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 18px',
                  borderRadius: '999px',
                  border: isFollowing ? '1.5px solid #0b1f3a' : 'none',
                  background: isFollowing ? '#fff' : '#0a66c2',
                  color: isFollowing ? '#0b1f3a' : '#fff',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  marginBottom: '6px',
                }}
              >
                {isFollowing ? <><RiCheckLine size={16} /> Following</> : <><RiUserAddLine size={16} /> Follow</>}
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', margin: 0 }}>{player.name}</h1>
              {player.isVerified && <RiShieldCheckLine size={20} color="#0a66c2" title="Verified HKN Sarsa Athlete" />}
            </div>

            <p style={{ fontSize: '14px', color: '#334155', margin: '4px 0 8px 0', fontWeight: 500 }}>
              {player.role || 'Regular Player'} at HKN Sarsa{player.gender ? ` · ${player.gender}` : ''}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '13px', color: '#64748b', fontWeight: 600 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><RiMapPin2Line /> {player.location || player.villageCity || 'Sarsa, Kurukshetra, Haryana'}</span>
              <button type="button" onClick={handleShowFollowers} style={{ border: 0, padding: 0, background: 'transparent', color: '#0a66c2', cursor: 'pointer', font: 'inherit', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 2 }}>{player.followersCount || 0} {player.followersCount === 1 ? 'follower' : 'followers'}</button>
              <span>{achievements.length} {achievements.length === 1 ? 'achievement' : 'achievements'}</span>
              <span style={{ background: player.isActive === false || player.status === 'inactive' ? '#f1f5f9' : '#dcfce7', color: player.isActive === false || player.status === 'inactive' ? '#475569' : '#166534', padding: '2px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: 800 }}>{player.isActive === false || player.status === 'inactive' ? 'Inactive Player' : 'Active Player'}{(player.joiningDate || player.verifiedAt || player.createdAt) ? ` • HKN Sarsa Player from ${new Date(player.joiningDate || player.verifiedAt || player.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}` : ''}</span>
            </div>
          </div>
        </div>

        {/* Feed Section */}
        <div style={{ display: 'grid', gap: '14px' }}>
          {achievements.length === 0 ? (
            <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e0dfdc', padding: '44px 20px', textAlign: 'center', color: '#64748b' }}>
              <RiTrophyLine size={36} color="#cbd5e1" style={{ marginBottom: '8px' }} />
              <p style={{ fontWeight: 700, color: '#334155', margin: '0 0 4px 0' }}>No achievements posted yet</p>
              <p style={{ fontSize: '13px', margin: 0 }}>Tournament highlights, insights, and medals shared by this athlete will appear here.</p>
            </div>
          ) : (
            achievements.map((a, idx) => {
              const allMedia = [a.proofUrl, ...(Array.isArray(a.proofUrls) ? a.proofUrls : [])].filter(Boolean)
              const imageUrls = allMedia.filter((u) => /\.(png|jpe?g|webp|gif)(\?|$)/i.test(u) || (u === a.proofUrl && a.proofType?.startsWith('image/')))
              const uniqueImages = [...new Set(imageUrls)]
              const comments = Array.isArray(a.comments) ? a.comments : []
              const tagged = Array.isArray(a.taggedMembers) ? a.taggedMembers : []
              const isOpen = Boolean(openComments[idx])
              const desc = a.description || ''
              const isLong = desc.length > 160 && !expandedText[idx]

              return (
                <article
                  key={`${a._id || a.title}-${idx}`}
                  style={{ background: '#fff', border: '1px solid #e0dfdc', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
                >
                  {/* LinkedIn-style Post Header */}
                  <div style={{ padding: '16px 18px 10px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '50%', overflow: 'hidden', background: '#0b1f3a', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {player.photo ? (
                          <img src={player.photo} alt={player.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <RiUserLine size={24} color="#cbd5e1" />
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '15px', color: '#0f172a' }}>{player.name}</strong>
                          {player.isVerified && <RiShieldCheckLine size={15} color="#0a66c2" />}
                          <span style={{ color: '#64748b', fontSize: '13px' }}>·</span>
                          <button
                            type="button"
                            onClick={handleFollow}
                            style={{ background: 'none', border: 'none', padding: 0, color: '#0a66c2', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
                          >
                            {isFollowing ? 'Following' : 'Follow'}
                          </button>
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {[a.level || 'Achievement', a.position, a.date, a.venue].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Post Text */}
                  <div style={{ padding: '0 18px 12px 18px' }}>
                    <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0b1f3a', margin: '0 0 4px 0' }}>
                      {a.title}
                      {a.eventName ? <span style={{ fontWeight: 500, color: '#475569' }}> — {a.eventName}</span> : null}
                    </h3>
                    {desc && (
                      <p style={{ fontSize: '14px', color: '#1e293b', lineHeight: 1.55, margin: '4px 0 0 0' }}>
                        {isLong ? `${desc.slice(0, 160)}... ` : desc}
                        {isLong && (
                          <button
                            type="button"
                            onClick={() => setExpandedText((prev) => ({ ...prev, [idx]: true }))}
                            style={{ background: 'none', border: 'none', padding: 0, color: '#64748b', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}
                          >
                            more
                          </button>
                        )}
                      </p>
                    )}

                    {tagged.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                        {tagged.map((tid) => (
                          <Link
                            key={tid}
                            to={`/players/${encodeURIComponent(tid)}`}
                            style={{ background: '#eff6ff', color: '#0a66c2', padding: '3px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}
                          >
                            @{tid}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Full-bleed Balanced Media (1 image framed cleanly OR 2-up collage grid) */}
                  {uniqueImages.length === 1 && renderMediaFrame(uniqueImages[0], a.title)}
                  {uniqueImages.length >= 2 && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px', background: '#fff' }}>
                      {uniqueImages.slice(0, 4).map((url, mIdx) => (
                        <button
                          key={mIdx}
                          type="button"
                          onClick={() => setLightboxUrl(url)}
                          style={{ position: 'relative', height: '260px', padding: 0, border: 'none', overflow: 'hidden', cursor: 'zoom-in', background: '#0f172a' }}
                        >
                          <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        </button>
                      ))}
                    </div>
                  )}

                  {a.proofUrl && uniqueImages.length === 0 && (
                    <div style={{ padding: '0 18px 12px 18px' }}>
                      <a href={a.proofUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#e0f2fe', color: '#0369a1', padding: '7px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 800, textDecoration: 'none' }}>
                        View Proof Document <RiExternalLinkLine size={14} />
                      </a>
                    </div>
                  )}

                  {/* Engagement Counts Row */}
                  <div style={{ padding: '10px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <span style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#e11d48', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><RiHeartFill size={11} /></span>
                      {a.likes || 0}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenComments((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      style={{ background: 'none', border: 'none', padding: 0, color: '#64748b', fontSize: '12px', cursor: 'pointer' }}
                    >
                      {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                    </button>
                  </div>

                  {/* Clean LinkedIn-style Action Bar */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', padding: '4px 8px' }}>
                    <button
                      type="button"
                      onClick={() => handleLike(idx)}
                      disabled={busyIdx === idx}
                      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '11px 8px', border: 'none', borderRadius: '8px', background: 'transparent', color: likedMap[idx] ? '#e11d48' : '#475569', fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      {likedMap[idx] ? <RiHeartFill size={18} /> : <RiHeartLine size={18} />} Like
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenComments((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '11px 8px', border: 'none', borderRadius: '8px', background: isOpen ? '#eff6ff' : 'transparent', color: isOpen ? '#0a66c2' : '#475569', fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      <RiChat3Line size={18} /> Comment
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(a)}
                      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '11px 8px', border: 'none', borderRadius: '8px', background: 'transparent', color: '#475569', fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      <RiShareForwardLine size={18} /> Share
                    </button>
                  </div>

                  {/* Comments Drawer */}
                  {isOpen && (
                    <div style={{ padding: '14px 18px 18px 18px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                      {user ? (
                        <form onSubmit={(e) => handleComment(e, idx)} style={{ display: 'grid', gap: '8px', marginBottom: comments.length ? '12px' : 0 }}>
                        <input
                          type="text"
                          value={nameDraft[idx] || ''}
                          onChange={(e) => setNameDraft((prev) => ({ ...prev, [idx]: e.target.value }))}
                          placeholder="Your name (optional)"
                          style={{ padding: '8px 12px', borderRadius: '999px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                        />
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <input
                            type="text"
                            value={commentDraft[idx] || ''}
                            onChange={(e) => setCommentDraft((prev) => ({ ...prev, [idx]: e.target.value }))}
                            placeholder="Add a comment..."
                            style={{ flex: 1, padding: '9px 14px', borderRadius: '999px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                          />
                          <button
                            type="submit"
                            disabled={busyIdx === idx}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '9px 16px', borderRadius: '999px', border: 'none', background: '#0a66c2', color: '#fff', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                          >
                            <RiSendPlane2Line /> Post
                          </button>
                        </div>
                      </form>
                      ) : (
                        <div style={{ padding: '10px 14px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569', fontSize: '13px', marginBottom: comments.length ? '12px' : 0 }}>
                          Please <Link to="/login" style={{ color: '#0b223d', fontWeight: 700, textDecoration: 'underline' }}>log in</Link> or <Link to="/register" style={{ color: '#0b223d', fontWeight: 700, textDecoration: 'underline' }}>register</Link> to post a comment.
                        </div>
                      )}
                      <div style={{ display: 'grid', gap: '8px' }}>
                        {comments.map((c, cIdx) => (
                          <div key={cIdx} style={{ background: '#f1f5f9', borderRadius: '12px', padding: '10px 14px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 800, color: '#0f172a', marginBottom: '2px' }}>
                              <span>{c.name || 'Supporter'}</span>
                              {c.createdAt && <span style={{ color: '#64748b', fontWeight: 500 }}>{new Date(c.createdAt).toLocaleDateString()}</span>}
                            </div>
                            <p style={{ fontSize: '13px', color: '#1e293b', margin: 0 }}>{c.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              )
            })
          )}
        </div>
      </div>
    </section>
  )
}
