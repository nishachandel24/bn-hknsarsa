const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();
const OWNER_EMAILS = ['hknsarsa@gmail.com', 'nisha070706@gmail.com'];

const isReviewer = (user) => {
  if (!user) return false;
  const email = String(user.email || '').trim().toLowerCase();
  return user.role === 'coach' || user.role === 'owner' || user.role === 'admin' || OWNER_EMAILS.includes(email);
};

const requireReviewer = (req, res, next) => {
  if (!isReviewer(req.user)) {
    return res.status(403).json({ message: 'Only Coach or Owner can manage verification requests.' });
  }
  return next();
};

const reviewerName = (user) => {
  const first = user.personalInfo?.firstName || '';
  const last = user.personalInfo?.lastName || '';
  return `${first} ${last}`.trim() || user.username || user.email || 'Coach / Owner';
};

// GET /api/verifications?status=pending|approved|rejected|all
router.get('/', protect, requireReviewer, async (req, res) => {
  try {
    const status = String(req.query.status || 'all').toLowerCase();
    const filter = { role: { $in: ['athlete', 'club', 'user'] } };
    if (status === 'pending') {
      filter.verificationStatus = { $in: ['pending', null, ''] };
    } else if (status === 'approved' || status === 'verified') {
      filter.verificationStatus = { $in: ['approved', 'verified'] };
    } else if (status === 'rejected') {
      filter.verificationStatus = 'rejected';
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load verification requests', error: err.message });
  }
});

// POST /api/verifications/:userId/approve
router.post('/:userId/approve', protect, requireReviewer, async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(
      req.params.userId,
      {
        $set: {
          isVerified: true,
          verificationStatus: 'verified',
          verificationNote: '',
          flaggedDocuments: [],
          verifiedByName: reviewerName(req.user),
          verifiedAt: new Date(),
        },
      },
      { new: true, runValidators: false }
    ).select('-password');
    if (!updated) return res.status(404).json({ message: 'User not found' });
    return res.json({ message: 'Player verified successfully.', user: updated });
  } catch (err) {
    return res.status(500).json({ message: `Failed to approve user: ${err.message}` });
  }
});

// POST /api/verifications/:userId/reject
router.post('/:userId/reject', protect, requireReviewer, async (req, res) => {
  try {
    const reason = String(req.body?.reason || '').trim();
    const flaggedDocuments = Array.isArray(req.body?.flaggedDocuments)
      ? req.body.flaggedDocuments.map((d) => String(d).trim()).filter(Boolean)
      : [];

    if (!reason && flaggedDocuments.length === 0) {
      return res.status(400).json({ message: 'Please select wrong document(s) or write a rejection reason.' });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.userId,
      {
        $set: {
          isVerified: false,
          verificationStatus: 'rejected',
          verificationNote: reason,
          flaggedDocuments,
          verifiedByName: reviewerName(req.user),
          verifiedAt: new Date(),
        },
      },
      { new: true, runValidators: false }
    ).select('-password');
    if (!updated) return res.status(404).json({ message: 'User not found' });
    return res.json({ message: 'Verification cancelled with feedback.', user: updated });
  } catch (err) {
    return res.status(500).json({ message: `Failed to reject user: ${err.message}` });
  }
});

// DELETE /api/verifications/:userId
router.delete('/:userId', protect, requireReviewer, async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.userId);
    if (!deleted) return res.status(404).json({ message: 'User not found' });
    return res.json({ message: 'Registration request deleted.', deletedId: String(req.params.userId) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete user', error: err.message });
  }
});

module.exports = router;
