import api from '../api/apiConfig'

const normalizePlayer = (p) => {
  if (!p) return null
  const locationParts = [p.villageCity || p.city || ''].filter(Boolean)
  return {
    memberId: p.memberId || '',
    name: p.name || 'HKN Sarsa Player',
    role: p.category || 'Player',
    gender: p.gender || '',
    villageCity: p.villageCity || p.city || '',
    location: p.location || locationParts.join(', ') || 'Sarsa, Kurukshetra, Haryana',
    schoolName: p.schoolName || '',
    experience: p.experience || '',
    eventName: p.eventName || 'HKN Sarsa Regular Admission',
    photo: p.photo || '',
    isVerified: Boolean(p.isVerified),
    followersCount: Number(p.followersCount || 0),
    achievements: Array.isArray(p.achievements) ? p.achievements : [],
  }
}

export const fetchPublicPlayers = async () => {
  const { data } = await api.get('/players')
  const list = Array.isArray(data) ? data : []
  return list.map(normalizePlayer).filter((p) => p && p.memberId)
}

export const fetchPublicPlayerById = async (memberId) => {
  if (!memberId) return null
  const { data } = await api.get(`/players/${encodeURIComponent(memberId)}`)
  return normalizePlayer(data)
}

// Legacy sync fallback kept empty so stale localStorage records never show up
export const getPublicPlayers = () => []
