
const sendApprovalEmail = async (toEmail, playerName, memberId) => {
  try {
    const user = process.env.SMTP_USER || process.env.EMAIL_USER || process.env.GMAIL_USER;
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS || process.env.GMAIL_PASS;
    if (!user || !pass || !toEmail) return false;
    let nodemailer;
    try { nodemailer = require('nodemailer'); } catch { return false; }

    const transporter = process.env.SMTP_HOST
      ? nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: { user, pass }
        })
      : nodemailer.createTransport({
          service: 'gmail',
          auth: { user, pass }
        });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || `"HKN Sarsa" <${user}>`,
      to: toEmail,
      subject: 'Your HKN Sarsa Registration is Approved!',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;">
          <h2 style="color:#0f2f46;margin-top:0;">Congratulations, ${playerName}!</h2>
          <p style="color:#334155;font-size:15px;">Your HKN Sarsa registration profile has been <strong>verified and approved</strong> by the Coach/Owner.</p>
          ${memberId ? `<p style="color:#0f4c81;font-weight:bold;">Member ID: ${memberId}</p>` : ''}
          <p style="color:#334155;font-size:14px;">You can now manage your profile, add achievements, appear in the Players directory, and download your official ID card.</p>
          <a href="https://bnhknsarsa.netlify.app/profile" style="display:inline-block;margin-top:12px;padding:10px 20px;background:#0f2f46;color:#fff;text-decoration:none;border-radius:10px;font-weight:bold;">Open My Profile</a>
        </div>
      `
    });
    return true;
  } catch (err) {
    console.warn('Approval email failed:', err.message);
    return false;
  }
};

const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { sendAccountStatusEmail } = require('../utils/emailService');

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
    const roleParam = String(req.query.role || 'all').toLowerCase();
    const filter = { role: roleParam === 'club' ? 'club' : roleParam === 'player' ? { $in: ['athlete', 'player', 'user'] } : { $in: ['athlete', 'player', 'club', 'user'] } };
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
    // Notify player in-app & via email
    let emailSent = false;
    try {
      const Notification = require('../models/Notification');
      await Notification.create({
        recipient: updated._id,
        recipientMemberId: updated.memberId || '',
        actorName: reviewerName(req.user) || 'HKN Sarsa Coach/Owner',
        actorRole: req.user?.role || 'coach',
        type: 'verification',
        message: 'Congratulations! Your registration has been verified and approved. You can now manage your profile and download your ID card.',
      });
    } catch (e) { console.warn('Approval notification error:', e.message); }
    try {
      const fullName = updated.role === 'club' ? (updated.clubInfo?.clubName || updated.username || 'Club') : (updated.personalInfo?.fullName
        || `${updated.personalInfo?.firstName || ''} ${updated.personalInfo?.lastName || ''}`.trim()
        || updated.username
        || 'Player');
      if (updated.email) { emailSent = await sendAccountStatusEmail(updated.email, fullName, updated.role, 'verified', ''); }
    } catch (e) { console.warn('Approval email error:', e.message); }
    return res.json({ message: 'Player verified successfully.', user: updated, emailSent });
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
    try {
      const Notification = require('../models/Notification');
      const feedback = reason || `Please re-check: ${flaggedDocuments.join(', ')}`;
      await Notification.create({
        recipient: updated._id,
        recipientMemberId: updated.memberId || '',
        actorName: reviewerName(req.user) || 'HKN Sarsa Coach/Owner',
        actorRole: req.user?.role || 'coach',
        type: 'verification_rejected',
        message: `Verification needs update: ${feedback}`,
      });
    } catch (e) { console.warn('Rejection notification error:', e.message); }
    if (updated.email) {
      const rName = updated.role === 'club' ? (updated.clubInfo?.clubName || updated.username || 'Club') : (`${updated.personalInfo?.firstName || ''} ${updated.personalInfo?.lastName || ''}`.trim() || updated.username || 'Member');
      const rNote = reason || (flaggedDocuments.length ? `Please re-check: ${flaggedDocuments.join(', ')}` : '');
      sendAccountStatusEmail(updated.email, rName, updated.role, 'rejected', rNote).catch(() => {});
    }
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
