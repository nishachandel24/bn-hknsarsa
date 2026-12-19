export const getPublicPlayers = () => {
  try {
    const rawUsers = JSON.parse(localStorage.getItem('hknSarsaUsers') || '[]')
    const latest = JSON.parse(localStorage.getItem('hknSarsaLatestRegistration') || 'null')

    const toPublicRecord = (entry) => {
      const reg = entry?.registration || entry
      if (!reg) return null
      const role = entry?.role || reg?.role || 'player'
      if (role !== 'player') return null

      const name =
        reg.name ||
        `${entry?.personalInfo?.firstName || ''} ${entry?.personalInfo?.lastName || ''}`.trim() ||
        entry?.username ||
        'HKN Sarsa Player'
      const memberId = reg.memberId || `HKN-P-${String(entry?._id || 'DEMO').slice(-5).toUpperCase()}`
      const locationParts = [
        reg.villageCity || entry?.contactInfo?.address?.city || '',
        reg.district || entry?.contactInfo?.address?.district || '',
        reg.state || entry?.contactInfo?.address?.state || '',
      ].filter(Boolean)

      return {
        memberId,
        name,
        role: 'Player',
        gender: reg.gender || entry?.personalInfo?.gender || '',
        villageCity: reg.villageCity || entry?.contactInfo?.address?.city || '',
        location: locationParts.join(', ') || 'Sarsa, Kurukshetra, Haryana',
        schoolName: reg.schoolName || '',
        experience: reg.experience || 'Beginner',
        eventName: reg.eventName || 'HKN Sarsa Regular Admission',
        photo: reg.photo || entry?.documents?.photograph || '',
        achievements: Array.isArray(entry?.achievements) ? entry.achievements : [],
      }
    }

    const mapped = rawUsers.map(toPublicRecord).filter(Boolean)
    const seen = new Set(mapped.map((p) => p.memberId))

    if (latest) {
      const latestRec = toPublicRecord(latest)
      if (latestRec && !seen.has(latestRec.memberId)) {
        mapped.unshift(latestRec)
      }
    }

    return mapped
  } catch {
    return []
  }
}
