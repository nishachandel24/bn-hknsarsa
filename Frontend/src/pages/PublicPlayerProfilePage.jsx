import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  RiArrowLeftLine,
  RiExternalLinkLine,
  RiMapPin2Line,
  RiShieldCheckLine,
  RiTrophyLine,
  RiUserLine,
} from 'react-icons/ri'
import { fetchPublicPlayerById } from '../utils/publicPlayers'
import './hknSarsaPlayers.css'

export default function PublicPlayerProfilePage() {
  const { memberId } = useParams()
  const [player, setPlayer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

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

  if (loading) {
    return (
      <section className="hkn-players-page" style={{ minHeight: '60vh', textAlign: 'center', paddingTop: '80px' }}>
        <p style={{ fontSize: '15px', fontWeight: 600, color: '#475569' }}>Loading player profile from HKN Sarsa...</p>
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
    <section className="hkn-players-page" style={{ minHeight: '60vh' }}>
      <Link to="/players" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#0b1f3a', marginBottom: '24px', textDecoration: 'none' }}>
        <RiArrowLeftLine /> Back to Players
      </Link>

      <div style={{ background: '#fff', borderRadius: '28px', overflow: 'hidden', boxShadow: '0 18px 45px rgba(11,31,58,0.08)', border: '1px solid #e2e8f0', maxWidth: '880px', margin: '0 auto' }}>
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
              <span style={{ background: 'rgba(245,196,81,0.18)', color: '#fde68a', padding: '4px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.06em' }}>
                {player.memberId}
              </span>
              {player.isVerified && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(16,185,129,0.2)', color: '#6ee7b7', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700 }}>
                  <RiShieldCheckLine /> Verified Athlete
                </span>
              )}
            </div>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 900, margin: '0 0 8px 0', color: '#fff' }}>{player.name}</h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '13px', color: '#cbd5e1', fontWeight: 600 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><RiMapPin2Line /> {player.location || player.villageCity || 'Sarsa, Kurukshetra, Haryana'}</span>
              {player.gender && <span>{player.gender}</span>}
              <span>{player.role || 'Regular Player'}</span>
            </div>
          </div>
        </div>

        <div style={{ padding: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#0b1f3a', margin: 0, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <RiTrophyLine color="#d97706" /> Achievements ({achievements.length})
            </h2>
            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Public sports profile · Private details stay protected</span>
          </div>

          {achievements.length === 0 ? (
            <div style={{ background: '#f8fafc', border: '1.5px dashed #cbd5e1', borderRadius: '20px', padding: '40px 20px', textAlign: 'center', color: '#64748b' }}>
              <RiTrophyLine size={36} color="#cbd5e1" style={{ marginBottom: '8px' }} />
              <p style={{ fontWeight: 700, color: '#334155', margin: '0 0 4px 0' }}>No achievements added yet</p>
              <p style={{ fontSize: '13px', margin: 0 }}>Tournament highlights and medals added by this player will appear here automatically.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              {achievements.map((a, idx) => (
                <article
                  key={`${a.title}-${a.date}-${idx}`}
                  style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderLeft: '6px solid #0b1f3a', borderRadius: '18px', padding: '20px 22px' }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                    <span style={{ background: '#fef3c7', color: '#92400e', padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {a.level || 'Achievement'}{a.position ? ` · ${a.position}` : ''}
                    </span>
                    <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
                      {[a.date, a.venue].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#0b1f3a', margin: '6px 0 4px 0' }}>{a.title}</h3>
                  {a.eventName && <p style={{ fontSize: '13px', fontWeight: 700, color: '#334155', margin: '0 0 6px 0' }}>{a.eventName}</p>}
                  {a.description && <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.55, margin: '6px 0 0 0' }}>{a.description}</p>}
                  {a.proofUrl && (
                    <div style={{ marginTop: '12px' }}>
                      <a
                        href={a.proofUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#e0f2fe', color: '#0369a1', padding: '7px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: 800, textDecoration: 'none' }}
                      >
                        View Proof Certificate <RiExternalLinkLine size={14} />
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
