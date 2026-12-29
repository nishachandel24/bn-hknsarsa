const express = require('express');
const { protect } = require('../middleware/auth');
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
    bio: String(u.bio || '').slice(0, 140),
    skills: Array.isArray(u.skills) ? u.skills.slice(0, 4) : [],
    joiningDate: u.joiningDate || u.verifiedAt || u.createdAt || '',
    city: u.contactInfo?.address?.city || u.contactInfo?.address?.district || 'Sarsa',
    villageCity: u.contactInfo?.address?.city || '',
    location: [u.contactInfo?.address?.city, u.contactInfo?.address?.district, u.contactInfo?.address?.state].filter(Boolean).join(', ') || 'Sarsa, Kurukshetra, Haryana',
    photo: u.documents?.photo || u.documents?.photograph || u.personalInfo?.photo || '',
    category: u.role === 'coach' ? 'Coach' : u.role === 'club' ? 'Club / Team' : 'Regular Player',
    isVerified: Boolean(u.isVerified),
    followersCount: Number(u.followersCount || 0),
    achievements: (u.achievements || []).map((a) => ({
      _id: a._id ? String(a._id) : '',
      title: a.title || '',
      eventName: a.eventName || '',
      position: a.position || '',
      level: a.level || '',
      venue: a.venue || '',
      role: a.role || '',
      date: a.date || '',
      description: a.description || '',
      proofUrl: a.proofUrl || '',
      proofUrls: Array.isArray(a.proofUrls) ? a.proofUrls.filter(Boolean) : [],
      proofName: a.proofName || '',
      proofType: a.proofType || '',
      taggedMembers: Array.isArray(a.taggedMembers) ? a.taggedMembers.filter(Boolean) : [],
      stamp: a.stamp || 'HKN SARSA',
      likes: Number(a.likes || 0),
      comments: Array.isArray(a.comments) ? a.comments.map((c) => ({
        name: c.name || 'Supporter',
        text: c.text || '',
        createdAt: c.createdAt || null,
      })) : [],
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

    const users = await User.find({ role: { $in: ['athlete', 'user'] },
      $or: [{ isVerified: true }, { verificationStatus: { $in: ['approved', 'verified'] } }] })
      .select('memberId username role isVerified followersCount personalInfo.firstName personalInfo.lastName personalInfo.gender personalInfo.photo contactInfo.address.city contactInfo.address.district contactInfo.address.state documents.photo documents.photograph bio skills achievements')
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
      .select('memberId username role isVerified followersCount personalInfo.firstName personalInfo.lastName personalInfo.gender personalInfo.photo contactInfo.address.city contactInfo.address.district contactInfo.address.state documents.photo documents.photograph bio skills achievements')
      .lean();

    if (!user) return res.status(404).json({ message: 'Player not found' });
    return res.json(toPublicPlayer(user));
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load player profile', error: err.message });
  }
});

// POST /api/players/:memberId/follow
router.post('/:memberId/follow', protect, async (req, res) => {
  try {
    const memberId = String(req.params.memberId || '').trim();
    const shouldFollow = req.body?.action !== 'unfollow';
    if (isLocalDemo()) {
      const result = require('../utils/localStore').updateFollow(memberId, req.user?._id || req.user?.id, shouldFollow);
      if (!result) return res.status(404).json({ message: 'Player not found' });
      if (result.selfFollow) return res.status(400).json({ message: 'You cannot follow your own profile.' });
      return res.json(result);
    }
    const user = await User.findOne({ memberId });
    if (!user) return res.status(404).json({ message: 'Player not found' });
    const followerId = String(req.user?._id || req.user?.id || '');
    if (!followerId) return res.status(401).json({ message: 'Please sign in to follow players.' });
    if (String(user._id) === followerId) return res.status(400).json({ message: 'You cannot follow your own profile.' });

    const followers = Array.isArray(user.followers) ? user.followers : [];
    const alreadyFollowing = followers.some((id) => String(id) === followerId);
    if (shouldFollow && !alreadyFollowing) {
      user.followers.push(req.user._id || req.user.id);
      user.followersCount = Number(user.followersCount || 0) + 1;
    } else if (!shouldFollow && alreadyFollowing) {
      user.followers = followers.filter((id) => String(id) !== followerId);
      user.followersCount = Math.max(0, Number(user.followersCount || 0) - 1);
    }
    await user.save();
    return res.json({ followersCount: user.followersCount, isFollowing: shouldFollow });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update follow status', error: err.message });
  }
});

// GET /api/players/:memberId/follow-status
router.get('/:memberId/follow-status', protect, async (req, res) => {
  try {
    if (isLocalDemo()) {
      const store = require('../utils/localStore');
      const target = store.findByMemberId(req.params.memberId);
      if (!target) return res.status(404).json({ message: 'Player not found' });
      const followers = Array.isArray(target.followers) ? target.followers : [];
      return res.json({ isFollowing: followers.includes(req.user?._id || req.user?.id) });
    }
    const user = await User.findOne({ memberId: String(req.params.memberId || '').trim() }).select('followers');
    if (!user) return res.status(404).json({ message: 'Player not found' });
    const followerId = String(req.user?._id || req.user?.id || '');
    return res.json({ isFollowing: (user.followers || []).some((id) => String(id) === followerId) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load follow status', error: err.message });
  }
});

// GET /api/players/:memberId/followers
router.get('/:memberId/followers', async (req, res) => {
  try {
    if (isLocalDemo()) {
      const result = require('../utils/localStore').getPublicFollowers(req.params.memberId);
      if (!result) return res.status(404).json({ message: 'Player not found' });
      return res.json(result);
    }
    const user = await User.findOne({ memberId: String(req.params.memberId || '').trim() })
      .select('followers followersCount')
      .populate({
        path: 'followers',
        select: 'memberId username personalInfo.firstName personalInfo.lastName personalInfo.photo documents.photo documents.photograph',
      });
    if (!user) return res.status(404).json({ message: 'Player not found' });
    const followers = (user.followers || []).map((follower) => ({
      id: String(follower._id),
      memberId: follower.memberId || '',
      name: `${follower.personalInfo?.firstName || ''} ${follower.personalInfo?.lastName || ''}`.trim() || follower.username || 'HKN Player',
      photo: follower.documents?.photo || follower.documents?.photograph || follower.personalInfo?.photo || '',
    }));
    return res.json({ followers, followersCount: Number(user.followersCount || 0) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load followers', error: err.message });
  }
});

// POST /api/players/:memberId/achievements/:index/like
router.post('/:memberId/achievements/:index/like', protect, async (req, res) => {
  try {
    const memberId = String(req.params.memberId || '').trim();
    const idx = Number(req.params.index);
    const user = await User.findOne({ memberId });
    if (!user || !Array.isArray(user.achievements) || !user.achievements[idx]) {
      return res.status(404).json({ message: 'Achievement not found' });
    }
    user.achievements[idx].likes = Number(user.achievements[idx].likes || 0) + 1;
    await user.save();
    return res.json({ likes: user.achievements[idx].likes });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to like achievement', error: err.message });
  }
});

// POST /api/players/:memberId/achievements/:index/comment
router.post('/:memberId/achievements/:index/comment', protect, async (req, res) => {
  try {
    const memberId = String(req.params.memberId || '').trim();
    const idx = Number(req.params.index);
    const name = String(req.body?.name || 'Supporter').trim().slice(0, 60) || 'Supporter';
    const text = String(req.body?.text || '').trim().slice(0, 400);
    if (!text) return res.status(400).json({ message: 'Please write a comment.' });

    const user = await User.findOne({ memberId });
    if (!user || !Array.isArray(user.achievements) || !user.achievements[idx]) {
      return res.status(404).json({ message: 'Achievement not found' });
    }
    if (!Array.isArray(user.achievements[idx].comments)) {
      user.achievements[idx].comments = [];
    }
    const authName = `${req.user?.personalInfo?.firstName || ''} ${req.user?.personalInfo?.lastName || ''}`.trim() || req.user?.username || name;
    user.achievements[idx].comments.push({ name: authName, text, createdAt: new Date() });
    await user.save();
    return res.status(201).json({ comments: user.achievements[idx].comments });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to post comment', error: err.message });
  }
});

module.exports = router;
