const express = require('express');
const User = require('../models/User');

const router = express.Router();
const isLocalDemo = () => process.env.LOCAL_DEMO_MODE === 'true';

const toPublicPlayer = (u) => {
  const first = u.personalInfo?.firstName || '';
  const last = u.personalInfo?.lastName || '';
  const fullName = `${first} ${last}`.trim() || u.username || 'HKN Player';

  return {
    memberId: u.memberId || '',
    name: fullName,
    gender: u.personalInfo?.gender || '',
    city: u.contactInfo?.address?.city || u.contactInfo?.address?.district || 'Sarsa',
    villageCity: u.contactInfo?.address?.city || '',
    location: [u.contactInfo?.address?.city, u.contactInfo?.address?.district, u.contactInfo?.address?.state].filter(Boolean).join(', ') || 'Sarsa, Kurukshetra, Haryana',
    photo: u.documents?.photo || u.documents?.photograph || u.personalInfo?.photo || '',
    category: u.role === 'coach' ? 'Coach' : 'Regular Player',
    isVerified: Boolean(u.isVerified),
    achievements: (u.achievements || []).map((a) => ({
      title: a.title || '',
      eventName: a.eventName || '',
      position: a.position || '',
      level: a.level || '',
      venue: a.venue || '',
      role: a.role || '',
      date: a.date || '',
      description: a.description || '',
      proofUrl: a.proofUrl || '',
      proofName: a.proofName || '',
      proofType: a.proofType || '',
      stamp: a.stamp || 'HKN SARSA',
    })),
  };
};

// GET /api/players
router.get('/', async (req, res) => {
  try {
    if (isLocalDemo()) {
      const store = require('../utils/localStore');
      const rawUsers = typeof store.getUsers === 'function' ? store.getUsers() : [];
      return res.json(rawUsers.map(toPublicPlayer).filter((p) => p.memberId));
    }

    const users = await User.find({ role: { $in: ['athlete', 'coach', 'user'] } })
      .select('memberId username role isVerified personalInfo.firstName personalInfo.lastName personalInfo.gender personalInfo.photo contactInfo.address.city contactInfo.address.district contactInfo.address.state documents.photo documents.photograph achievements')
      .sort({ createdAt: -1 })
      .lean();

    return res.json(users.map(toPublicPlayer));
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load players', error: err.message });
  }
});

// GET /api/players/:memberId
router.get('/:memberId', async (req, res) => {
  try {
    const memberId = String(req.params.memberId || '').trim();
    if (isLocalDemo()) {
      const store = require('../utils/localStore');
      const rawUsers = typeof store.getUsers === 'function' ? store.getUsers() : [];
      const found = rawUsers.find((u) => String(u.memberId || '').toUpperCase() === memberId.toUpperCase());
      if (!found) return res.status(404).json({ message: 'Player not found' });
      return res.json(toPublicPlayer(found));
    }

    const user = await User.findOne({ memberId })
      .select('memberId username role isVerified personalInfo.firstName personalInfo.lastName personalInfo.gender personalInfo.photo contactInfo.address.city contactInfo.address.district contactInfo.address.state documents.photo documents.photograph achievements')
      .lean();

    if (!user) return res.status(404).json({ message: 'Player not found' });
    return res.json(toPublicPlayer(user));
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load player profile', error: err.message });
  }
});

module.exports = router;
