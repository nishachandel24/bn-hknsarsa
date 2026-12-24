const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

// GET /api/notifications
router.get('/', protect, async (req, res) => {
  try {
    const items = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    const unreadCount = items.filter((n) => !n.read).length;
    return res.json({ notifications: items, unreadCount });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load notifications', error: err.message });
  }
});

// PATCH /api/notifications/:id/read
router.patch('/:id/read', protect, async (req, res) => {
  try {
    const updated = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { $set: { read: true } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Notification not found' });
    return res.json({ notification: updated });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update notification', error: err.message });
  }
});

// POST /api/notifications/read-all
router.post('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { $set: { read: true } }
    );
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to mark all as read', error: err.message });
  }
});

module.exports = router;
