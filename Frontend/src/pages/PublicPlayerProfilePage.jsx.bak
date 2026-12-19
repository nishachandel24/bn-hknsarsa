import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { RiArrowLeftLine, RiFileTextLine, RiMapPin2Line, RiTrophyLine, RiUserLine } from 'react-icons/ri'
import { getPublicPlayers } from '../utils/publicPlayers'
import './hknSarsaPlayers.css'

const PublicPlayerProfilePage = () => {
  const { memberId } = useParams()
  const player = useMemo(
    () => getPublicPlayers().find((p) => p.memberId === decodeURIComponent(memberId || '')),
    [memberId]
  )

  if (!player) {
    return (
      <section className="hkn-players-page">
        <Link to="/players" className="hkn-public-back"><RiArrowLeftLine /> Back to Players</Link>
        <div className="hkn-players-empty">
          <h2>Player profile not found</h2>
          <p>This profile may not be registered on this device yet.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="hkn-players-page">
      <Link to="/players" className="hkn-public-back"><RiArrowLeftLine /> Back to All Players</Link>

      <div className="hkn-public-hero">
        <div className="hkn-public-photo">
          {player.photo ? (
            <img src={player.photo} alt={player.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <RiUserLine size={52} />
          )}
        </div>
        <div className="hkn-public-hero-copy">
          <span className="hkn-player-id-pill" style={{ background: '#f7d229', color: '#071521' }}>
            {player.memberId} · {player.role}
          </span>
          <h1>{player.name}</h1>
          <p style={{ margin: 0, color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: 6 }}>
            <RiMapPin2Line /> {player.location}
          </p>
        </div>
      </div>

      <div className="hkn-public-stats">
        <div className="hkn-public-stat">
          <small>Age / Gender</small>
          <strong>{[player.age ? `${player.age} yrs` : '', player.gender].filter(Boolean).join(' · ') || '—'}</strong>
        </div>
        <div className="hkn-public-stat">
          <small>Academy Category</small>
          <strong>{player.eventName}</strong>
        </div>
        <div className="hkn-public-stat">
          <small>Experience Level</small>
          <strong>{player.experience || 'Beginner'}</strong>
        </div>
        {player.schoolName && (
          <div className="hkn-public-stat">
            <small>School</small>
            <strong>{player.schoolName}</strong>
          </div>
        )}
      </div>

      <h2 className="hkn-public-section-title">Achievements &amp; Highlights</h2>
      {player.achievements.length === 0 ? (
        <div className="hkn-players-empty">
          <p>No public achievements added yet.</p>
        </div>
      ) : (
        <div className="hkn-players-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))' }}>
          {player.achievements.map((ach, idx) => {
            const isImg = ach.proofUrl && String(ach.proofType || '').startsWith('image/')
            return (
              <article key={idx} className="hkn-player-card" style={{ textAlign: 'left' }}>
                {isImg ? (
                  <a href={ach.proofUrl} target="_blank" rel="noreferrer" style={{ display: 'block', height: 170, overflow: 'hidden' }}>
                    <img src={ach.proofUrl} alt={ach.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </a>
                ) : (
                  <div style={{ padding: '18px 20px', background: 'linear-gradient(135deg, #071521, #155e95)', color: '#f7d229', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                      <RiTrophyLine size={18} /> HKN Sarsa Honour
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800 }}>{ach.date || ''}</span>
                  </div>
                )}
                <div style={{ padding: 20 }}>
                  {ach.eventName && (
                    <span className="hkn-player-id-pill" style={{ marginBottom: 8 }}>{ach.eventName}</span>
                  )}
                  <h3 style={{ margin: '6px 0 8px', color: '#071521', fontSize: '1.1rem', fontWeight: 800 }}>{ach.title}</h3>
                  {ach.description && <p style={{ margin: 0, color: '#475569', fontSize: '0.88rem', lineHeight: 1.5 }}>{ach.description}</p>}
                  {ach.proofUrl && !isImg && (
                    <a href={ach.proofUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 12, fontSize: '0.78rem', fontWeight: 800, color: '#0f4c81' }}>
                      <RiFileTextLine /> View Proof
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default PublicPlayerProfilePage
