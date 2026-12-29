const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const GlobalSettings = require('../models/GlobalSettings');
const RegistrationCode = require('../models/RegistrationCode');
const Event = require('../models/Event');
const EventRegistration = require('../models/EventRegistration');
const crypto = require('crypto');
const { isLocalDemo } = require('../utils/runtime');
const localStore = require('../utils/localStore');
const RegistrationOtp = require('../models/RegistrationOtp');
const { sendEventOtpEmail } = require('../utils/emailService');

const createToken = (user) => jwt.sign(
  { id: user._id },
  process.env.JWT_SECRET || 'supersecretkey',
  { expiresIn: '30d' }
);

// @desc    Register a new user (Athlete/Coach/Club)
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res, next) => {
  const { username, email, password, role, clubInfo, personalInfo, guardianInfo, contactInfo, documents, eventId } = req.body;

  const OWNER_EMAILS = ['hknsarsa@gmail.com', 'nisha070706@gmail.com'];
  const allowedRoles = ['open_event_player', 'athlete', 'coach', 'club', 'owner', 'visitor'];
  if ((role === 'owner' || role === 'coach') && !OWNER_EMAILS.includes(String(email || '').trim().toLowerCase())) {
    return res.status(403).json({ message: 'Coach and Owner registration is restricted to the two approved HKN Sarsa emails.' });
  }
  if (!role || !allowedRoles.includes(role)) {
    return res.status(400).json({ message: 'Invalid role selected. Please select Athlete, Coach, Visitor, Club, or Owner.' });
  }

  if (isLocalDemo) {
    const normalizedEmail = String(email || '').toLowerCase();
    if (localStore.hasEmail(normalizedEmail)) {
      return res.status(400).json({ message: 'Email already registered. Please use a different one or login.' });
    }
    if (localStore.hasUsername(username)) {
      return res.status(400).json({ message: 'Username is already taken. Please choose another one.' });
    }
    if (eventId && !localStore.findEventById(eventId)) {
      return res.status(400).json({ message: 'The selected event is no longer available.' });
    }

    const localUser = await localStore.createUser({
      username,
      email: normalizedEmail,
      password,
      role,
      clubInfo,
      personalInfo,
      guardianInfo,
      contactInfo,
      documents,
    });
    const eventRegistration = eventId
      ? localStore.registerForEvent({ eventId, userId: localUser._id, role })
      : null;
    return res.status(201).json({
      ...localStore.publicUser(localUser),
      eventRegistration,
      token: createToken(localUser),
    });
  }

  try {
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      if (emailExists.verificationStatus === 'rejected') { await User.findByIdAndDelete(emailExists._id); }
      else { return res.status(400).json({ message: 'Email already registered. Please use a different one or login.' }); }
    }

    const regEmail = String(email || '').trim().toLowerCase();
    const otpRec = await RegistrationOtp.findOne({ email: regEmail, verified: true });
    if (!otpRec) {
      return res.status(400).json({ message: 'Please verify your email with OTP before registering.' });
    }
    const usernameExists = await User.findOne({ username });
    if (usernameExists) {
      return res.status(400).json({ message: 'Username is already taken. Please choose another one.' });
    }

    // Check personalInfo.phone or contactInfo.phone
    const phone = personalInfo?.phone || contactInfo?.phone;
    if (phone) {
      const phoneExists = await User.findOne({
        $or: [
          { 'personalInfo.phone': phone },
          { 'contactInfo.phone': phone }
        ]
      });
      if (phoneExists) {
        return res.status(400).json({ message: 'Phone number already registered. Please login or use a different number.' });
      }
    }

    const { paymentDetails, registrationCode } = req.body;
    let finalPaymentData = {
      paymentStatus: 'unpaid',
      paymentMethod: 'online'
    };

    // Check if fee is required
    let settings = await GlobalSettings.findOne();
    if (!settings) {
      // Initialize default settings if not exists
      settings = await GlobalSettings.create({
        registrationFees: { athlete: 0, coach: 0, club: 0 }
      });
    }
    const requiredFee = settings.registrationFees[role] || 0;

    if (requiredFee > 0) {
      if (registrationCode) {
        // Handle Offline Code
        const codeDoc = await RegistrationCode.findOne({ 
          code: registrationCode.toUpperCase(), 
          email: email.toLowerCase(),
          role,
          isUsed: false 
        });

        if (!codeDoc) {
          return res.status(400).json({ message: 'Invalid or already used registration code for this email/role.' });
        }

        finalPaymentData = {
          paymentStatus: 'paid',
          paymentMethod: 'offline',
          isFeeReceived: true,
          registrationPayment: {
            registrationCode: registrationCode.toUpperCase(),
            amount: requiredFee,
            paidAt: new Date()
          }
        };
        
        // Mark code as used
        codeDoc.isUsed = true;
        await codeDoc.save();
      } else if (paymentDetails) {
        // Handle Online Payment
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = paymentDetails;
        
        // Verify signature
        const shasum = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
        shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
        const digest = shasum.digest('hex');

        if (digest !== razorpay_signature) {
          return res.status(400).json({ message: 'Payment verification failed. Transaction not legitimate.' });
        }

        finalPaymentData = {
          paymentStatus: 'paid',
          paymentMethod: 'online',
          isFeeReceived: true,
          registrationPayment: {
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature,
            amount: requiredFee,
            paidAt: new Date()
          }
        };
      } else {
        return res.status(400).json({ message: `Registration fee of ₹${requiredFee} is required to join as ${role}.` });
      }
    } else {
      // Fee is 0
      finalPaymentData = {
        paymentStatus: 'paid',
        paymentMethod: 'manual',
        isFeeReceived: true
      };
    }

    let selectedEvent = null;
    if (eventId) {
      selectedEvent = await Event.findOne({ _id: eventId, status: 'published' });
      if (!selectedEvent) {
        return res.status(400).json({ message: 'The selected event is no longer available.' });
      }
      if (selectedEvent.registrationOpen === false || (selectedEvent.registrationDeadline && new Date() > new Date(selectedEvent.registrationDeadline))) {
        return res.status(400).json({ message: 'Registration for the selected event is closed.' });
      }
    }

    const isAutoApprovedCoach = ['coach', 'owner'].includes(String(role || '').toLowerCase()) && ['nisha070706@gmail.com', 'hknsarsa@gmail.com'].includes(String(email || '').trim().toLowerCase());
    const user = await User.create({
      ...(isAutoApprovedCoach ? { verificationStatus: 'verified', isVerified: true } : {}),
      username,
      email,
      password,
      role,
      clubInfo,
      personalInfo,
      guardianInfo,
      contactInfo,
      documents,
      isRegistered: true,
      ...finalPaymentData
    });

    if (user && registrationCode) {
      // Update code with user ID
      await RegistrationCode.findOneAndUpdate({ code: registrationCode.toUpperCase() }, { usedBy: user._id });
    }

    if (user) {
      let eventRegistration = null;
      if (selectedEvent) {
        const eventPrice = selectedEvent.pricing?.[role] || 0;
        eventRegistration = await EventRegistration.create({
          event: selectedEvent._id,
          user: user._id,
          role,
          status: eventPrice > 0 ? 'pending' : 'confirmed',
          paymentStatus: eventPrice > 0 ? 'pending' : 'paid',
          amountPaid: 0,
        });
      }

      const token = createToken(user);
      // Return full user object for immediate profile access
      const userObj = user.toObject();
      delete userObj.password;
      res.status(201).json({ ...userObj, eventRegistration, token });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
router.put('/profile', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check phone uniqueness if phone is being updated
    const newPhone = req.body.personalInfo?.phone || req.body.contactInfo?.phone;
    if (newPhone) {
      const phoneExists = await User.findOne({
        $or: [
          { 'personalInfo.phone': newPhone },
          { 'contactInfo.phone': newPhone }
        ],
        _id: { $ne: req.user._id }
      });
      if (phoneExists) {
        return res.status(400).json({ message: 'This phone number is already being used by another member.' });
      }
    }

    // Update fields if provided — verification status is NOT touched here
    // Only admin can change verificationStatus / isVerified
    if (req.body.clubInfo) user.clubInfo = req.body.clubInfo;
    if (req.body.personalInfo) user.personalInfo = req.body.personalInfo;
    if (req.body.guardianInfo) user.guardianInfo = req.body.guardianInfo;
    if (req.body.contactInfo) user.contactInfo = req.body.contactInfo;
    if (req.body.documents) user.documents = req.body.documents;
    if (req.body.achievements) user.achievements = req.body.achievements;
    if (req.body.bio !== undefined) {
      user.bio = String(req.body.bio || '').trim().slice(0, 140);
    }
    if (Array.isArray(req.body.skills)) {
      user.skills = req.body.skills.map((x) => String(x || '').trim().slice(0, 28)).filter(Boolean).slice(0, 4);
    }

    const updatedUser = await user.save();
    const userObj = updatedUser.toObject();
    delete userObj.password;
    res.json(userObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Auth user & get session
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res, next) => {
  const { username, password } = req.body; // Can be email or username

  try {
    if (isLocalDemo) {
      await localStore.ensureDemoUser();
      const user = localStore.findByIdentity(username);
      if (user && (await require('bcryptjs').compare(password, user.password))) {
        return res.json({ ...localStore.publicUser(user), token: createToken(user) });
      }
      if (!user) {
        return res.status(404).json({
          code: 'ACCOUNT_NOT_REGISTERED',
          message: 'This account is not registered. Please register before signing in.',
        });
      }
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const getLockMinutes = (level) => {
      if (level <= 1) return 5;
      if (level === 2) return 15;
      if (level === 3) return 30;
      if (level === 4) return 60;
      return Math.min(1440, 60 * Math.pow(2, level - 4));
    };
    const formatLockTime = (ms) => {
      const totalSec = Math.max(1, Math.ceil(ms / 1000));
      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      if (h > 0) return m > 0 ? `${h} hr ${m} min` : `${h} hr`;
      if (m > 0) return s > 0 ? `${m} min ${s} sec` : `${m} min`;
      return `${s} sec`;
    };

    const user = await User.findOne({
      $or: [{ username }, { email: username }]
    }).select('+password');

    if (!user) {
      return res.status(404).json({
        code: 'ACCOUNT_NOT_REGISTERED',
        message: 'This account is not registered. Please register before signing in.',
      });
    }

    const now = Date.now();
    if (user.lockUntil && user.lockUntil.getTime() > now) {
      const remainingMs = user.lockUntil.getTime() - now;
      return res.status(429).json({
        message: `Too many failed attempts. Sign in is locked for ${formatLockTime(remainingMs)}.`,
        retryAfterSeconds: Math.ceil(remainingMs / 1000),
        lockUntil: user.lockUntil,
      });
    }

    const isMatch = await user.matchPassword(password);
    if (isMatch) {
      if (user.failedLoginAttempts > 0 || user.lockoutLevel > 0 || user.lockUntil) {
        user.failedLoginAttempts = 0;
        user.lockoutLevel = 0;
        user.lockUntil = null;
        await user.save({ validateBeforeSave: false });
      }
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'supersecretkey', { expiresIn: '30d' });
      const userObj = user.toObject();
      delete userObj.password;
      return res.json({ ...userObj, token });
    }

    // Wrong password: track attempts and escalate lock duration
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.lockoutLevel > 0 || user.failedLoginAttempts > 3) {
      user.lockoutLevel = (user.lockoutLevel || 0) + 1;
      const lockMs = getLockMinutes(user.lockoutLevel) * 60 * 1000;
      user.lockUntil = new Date(now + lockMs);
      await user.save({ validateBeforeSave: false });
      return res.status(429).json({
        message: `Too many failed attempts. Sign in is locked for ${formatLockTime(lockMs)}.`,
        retryAfterSeconds: Math.ceil(lockMs / 1000),
        lockUntil: user.lockUntil,
      });
    }

    await user.save({ validateBeforeSave: false });
    const left = Math.max(0, 4 - user.failedLoginAttempts);
    return res.status(401).json({
      message: `Invalid password. ${left} attempt(s) left before a 5-minute lock.`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Logout user & clear session
// @route   POST /api/auth/logout
// @access  Private
router.post('/logout', (req, res) => {
  res.json({ message: 'Logged out' });
});

// @desc    Get current user status
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res, next) => {
  try {
    const user = req.user;
    if (user) {
      res.json(user); // Return full user object for profile access
    } else {
        res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Request Password Change OTP
// @route   POST /api/auth/request-password-otp
// @access  Private
router.post('/request-password-otp', protect, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Generate 6 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOTP = otp;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 mins

    await user.save();

    // Log to console as requested
    console.log(`-----------------------------------------`);
    console.log(`PASSWORD CHANGE OTP FOR ${user.username}: ${otp}`);
    console.log(`-----------------------------------------`);

    res.json({ success: true, message: 'OTP logged to server console' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Change Password with OTP
// @route   POST /api/auth/change-password
// @access  Private
router.post('/change-password', protect, async (req, res, next) => {
  try {
    const { oldPassword, newPassword, otp } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    let verified = false;

    // 1. Verify with Old Password first
    if (oldPassword) {
      const isMatch = await user.matchPassword(oldPassword);
      if (isMatch) verified = true;
    }

    // 2. If not verified by password, verify with OTP
    if (!verified && otp) {
      const isOtpValid = user.resetPasswordOTP && user.resetPasswordOTP === otp && user.resetPasswordExpires > Date.now();
      if (isOtpValid) verified = true;
    }

    if (!verified) {
      return res.status(400).json({ message: 'Invalid current password or OTP' });
    }

    // 3. Update Password
    user.password = newPassword;
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Request Forgot Password OTP
// @route   POST /api/auth/forgot-password-request
// @access  Public
router.post('/forgot-password-request', async (req, res, next) => {
  const identity = String(req.body.identity || '').trim().toLowerCase(); // username or email

  try {
    const user = await User.findOne({
      $or: [{ username: identity }, { email: identity }]
    });

    if (!user) return res.status(404).json({ message: 'User not found' });

    const otp = String(crypto.randomInt(100000, 999999));
    user.resetPasswordOTP = otp;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;
    await user.save();
    if (!user.email) return res.status(400).json({ message: 'No registered email found for this account.' });
    const sent = await sendEventOtpEmail(user.email, otp, 'HKN Sarsa Password Reset');
    if (!sent) return res.status(500).json({ message: 'Could not send OTP email. Please try again.' });
    res.json({ success: true, message: 'OTP sent to your registered email.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Reset Password with OTP
// @route   POST /api/auth/forgot-password-reset
// @access  Public
router.post('/forgot-password-reset', async (req, res, next) => {
  const identity = String(req.body.identity || '').trim().toLowerCase();
  const { otp, newPassword } = req.body;

  try {
    const user = await User.findOne({
      $or: [{ username: identity }, { email: identity }]
    });

    if (!user) return res.status(404).json({ message: 'User not found' });

    // Verify OTP
    if (!user.resetPasswordOTP || user.resetPasswordOTP !== otp || user.resetPasswordExpires < Date.now()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Update Password
    user.password = newPassword;
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// POST /api/auth/convert-role - convert Visitor (or upgrade role) following exact role rules
router.post('/convert-role', async (req, res) => {
  try {
    const jwtLib = require('jsonwebtoken');
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (!token) return res.status(401).json({ error: 'Authentication required' });

    const decoded = jwtLib.verify(token, process.env.JWT_SECRET || 'secret');
    const userId = decoded?.id || decoded?._id || decoded?.userId;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const { targetRole, personalInfo, contactInfo, documents } = req.body || {};
    const nextRole = String(targetRole || '').trim().toLowerCase();
    const allowedRoles = ['athlete', 'coach', 'owner'];
    if (!allowedRoles.includes(nextRole)) {
      return res.status(400).json({ error: 'Invalid target role. Choose athlete, coach, or owner.' });
    }

    const APPROVED = ['hknsarsa@gmail.com', 'nisha070706@gmail.com'];
    const userEmail = String(user.email || '').trim().toLowerCase();

    // Coach & Owner restricted strictly to the 2 approved HKN Sarsa emails
    if ((nextRole === 'coach' || nextRole === 'owner') && !APPROVED.includes(userEmail)) {
      return res.status(403).json({
        error: 'Coach and Owner access is restricted only to the two approved HKN Sarsa accounts.'
      });
    }

    const update = { role: nextRole };

    if (nextRole === 'coach' || nextRole === 'owner') {
      update.verificationStatus = 'approved';
      update.verificationNote = '';
      update.flaggedDocuments = [];
    } else if (nextRole === 'athlete') {
      update.verificationStatus = 'pending';
      update.verificationNote = '';
      update.flaggedDocuments = [];
      if (personalInfo && typeof personalInfo === 'object') {
        update.personalInfo = { ...(user.personalInfo?.toObject ? user.personalInfo.toObject() : user.personalInfo || {}), ...personalInfo };
      }
      if (contactInfo && typeof contactInfo === 'object') {
        update.contactInfo = { ...(user.contactInfo?.toObject ? user.contactInfo.toObject() : user.contactInfo || {}), ...contactInfo };
      }
      if (documents && typeof documents === 'object') {
        update.documents = { ...(user.documents?.toObject ? user.documents.toObject() : user.documents || {}), ...documents };
      }
    }

    const updated = await User.findByIdAndUpdate(
      user._id,
      { $set: update },
      { new: true, runValidators: false }
    ).select('-password');

    res.json({
      ok: true,
      user: updated,
      requiresVerification: nextRole === 'athlete',
      message: nextRole === 'athlete'
        ? 'Your player conversion request has been submitted for Coach/Owner verification.'
        : `Your role has been updated to ${nextRole}.`
    });
  } catch (err) {
    console.error('Convert role error:', err);
    res.status(500).json({ error: err.message || 'Failed to convert role' });
  }
});

router.post('/send-register-otp', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });
    const exOtpUser = await User.findOne({ email });
    if (exOtpUser && exOtpUser.verificationStatus !== 'rejected') return res.status(400).json({ message: 'Email already registered. Please login.' });
    const prev = await RegistrationOtp.findOne({ email });
    if (prev && Date.now() - new Date(prev.createdAt).getTime() < 30000) return res.status(429).json({ message: 'Please wait 30 seconds before requesting another OTP.' });
    const otp = String(crypto.randomInt(100000, 999999));
    const otpHash = crypto.createHash('sha256').update(otp).digest('hex');
    await RegistrationOtp.deleteMany({ email });
    await RegistrationOtp.create({ email, otpHash, verified: false });
    const sent = await sendEventOtpEmail(email, otp, 'HKN Sarsa Account Registration');
    if (!sent) return res.status(500).json({ message: 'Could not send OTP email. Please try again.' });
    res.json({ message: 'OTP sent to your email.' });
  } catch (err) { res.status(500).json({ message: err.message || 'Failed to send OTP.' }); }
});

router.post('/verify-register-otp', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    const rec = await RegistrationOtp.findOne({ email });
    if (!rec) return res.status(400).json({ message: 'OTP expired or not found. Please resend.' });
    const hash = crypto.createHash('sha256').update(otp).digest('hex');
    if (rec.otpHash !== hash) return res.status(400).json({ message: 'Invalid OTP. Please check and try again.' });
    rec.verified = true; await rec.save();
    res.json({ message: 'Email verified successfully.', verified: true });
  } catch (err) { res.status(500).json({ message: err.message || 'Failed to verify OTP.' }); }
});

module.exports = router;
