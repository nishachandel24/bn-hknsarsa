import { useAuth } from '../context/AuthContext'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { RiArrowRightUpLine, RiMapPin2Line, RiTeamLine, RiTrophyLine, RiUserLine } from 'react-icons/ri'
import { fetchPublicPlayers } from '../utils/publicPlayers'
import './hknSarsaPlayers.css'

const PlayersDirectoryPage = () => {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [genderFilter, setGenderFilter] = useState('All')
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchPublicPlayers()
      .then((list) => { if (active) setPlayers(list) })
      .catch((err) => {
        console.error('Failed to load players from server:', err)
        if (active) setPlayers([])
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return players.filter((p) => {
      const matchesGender = genderFilter === 'All' || p.gender === genderFilter
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.memberId.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      return matchesGender && matchesQuery
    })
  }, [players, search, genderFilter])

  return (
    <section className="hkn-players-page" aria-labelledby="players-directory-title">
      <div className="hkn-players-head">
        <div>
          <span className="hkn-players-eyebrow"><RiTeamLine /> Community Showcase</span>
          <h1 id="players-directory-title">Meet Our <em>Players.</em></h1>
          <p>
            Explore registered athletes of HKN Sarsa. Only public sports profiles are shown here—private contact
            details and verification documents stay protected.
          </p>
        </div>
        {!user && (
        <Link to="/register" className="hkn-player-view-btn" style={{ marginTop: 0 }}>
          Join as a Player <RiArrowRightUpLine />
        </Link>
        )}
      </div>

      <div className="hkn-players-filters">
        <input
          className="hkn-players-search"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search player by name, city, or Member ID..."
        />
        <select
          className="hkn-players-select"
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value)}
          aria-label="Filter by gender"
        >
          <option value="All">All Players</option>
          <option value="Male">Boys / Male</option>
          <option value="Female">Girls / Female</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="hkn-players-empty">
          <h3>No players found</h3>
          <p>Register a player on the Registration page to see them appear in the HKN Sarsa community directory.</p>
        </div>
      ) : (
        <div className="hkn-players-grid">
          {filtered.map((player) => (
            <article key={player.memberId} className="hkn-player-card">
              <div className="hkn-player-card-top" />
              <div className="hkn-player-avatar-wrap">
                <div className="hkn-player-avatar">
                  {player.photo ? (
                    <img decoding="async" loading="lazy" src={player.photo} alt={player.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <RiUserLine size={34} />
                  )}
                </div>
              </div>
              <div className="hkn-player-card-body">
                <h3>{player.name}</h3>
                <span className="hkn-player-id-pill">{player.memberId}</span>
                <span className="hkn-player-meta">
                  <RiMapPin2Line /> {player.villageCity || player.location}
                </span>
                <div className="hkn-player-chips">
                  {player.age && <span className="hkn-player-chip">{player.age} yrs</span>}
                  {player.gender && <span className="hkn-player-chip">{player.gender}</span>}
                  <span className="hkn-player-chip hkn-player-chip--gold">
                    <RiTrophyLine style={{ verticalAlign: '-2px', marginRight: 3 }} />
                    {player.achievements.length} {player.achievements.length === 1 ? 'Achievement' : 'Achievements'}
                  </span>
                </div>
                <Link to={`/players/${encodeURIComponent(player.memberId)}`} className="hkn-player-view-btn">
                  View Profile <RiArrowRightUpLine />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default PlayersDirectoryPage
