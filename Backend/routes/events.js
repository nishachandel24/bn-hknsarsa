const { checkEligibility } = require('../utils/eventEligibility');
const crypto = require('crypto');
const EventOtp = require('../models/EventOtp');
const { sendEventStatusEmail, sendEventOtpEmail, sendNewOpenEventEmail } = require('../utils/emailService');
const express = require('express');
const router = express.Router();
const EventRegistration = require('../models/EventRegistration');
const User = require('../models/User');
const Event = require('../models/Event');

const jwt = require('jsonwebtoken');
const { protect } = require('../middleware/auth');
const { isLocalDemo } = require('../utils/runtime');
const localStore = require('../utils/localStore');

// @desc    Get user's event registrations
// @route   GET /api/user-events/my-registrations
// @access  Private
router.get('/my-registrations', protect, async (req, res, next) => {
  if (isLocalDemo) {
    return res.json(localStore.findRegistrationsByUser(req.user._id));
  }
  try {
    const registrations = await EventRegistration.find({ user: req.user._id })
      .populate('event')
      .sort('-createdAt');
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Register logged-in user for an event (One-Click)
// @route   POST /api/user-events/register/:id
// @access  Private
router.post('/register/:id', protect, async (req, res, next) => {
  const { role } = req.body;
  const eventId = req.params.id;

  try {
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Enforce Registration Toggle
    if (event.registrationOpen === false) {
      return res.status(400).json({ message: 'Registration for this event has been closed by the administrator' });
    }

    // Enforce Registration Deadline
    if (new Date() > new Date(event.registrationDeadline)) {
      return res.status(400).json({ message: 'Registration for this event has closed' });
    }

    // Check for existing active registration (confirmed or pending) for THIS EVENT
    const activeReg = await EventRegistration.findOne({ 
      event: eventId, 
      user: req.user._id,
      status: { $in: ['confirmed', 'pending'] }
    });

    if (activeReg) {
      return res.status(400).json({ message: 'You already have an active registration for this event' });
    }

    // Check for cancelled registration to decide between New Ticket vs Re-apply
    const cancelledReg = await EventRegistration.findOne({
      event: eventId,
      user: req.user._id,
      role,
      status: 'cancelled'
    });

    if (cancelledReg && cancelledReg.allowReapply) {
      // Re-apply logic: Reuse existing record (Admin Permission Flow)
      cancelledReg.status = 'confirmed';
      cancelledReg.cancellationReason = '';
      cancelledReg.allowReapply = false;
      const updated = await cancelledReg.save();
      return res.json({ message: 'Re-application successful (Profile updated)', registration: updated });
    }

    // Check for pricing. If price > 0, direct registration is not allowed.
    const pricingKey = role === 'viewer' ? 'spectator' : role;
    const price = event.pricing[pricingKey] || 0;
    
    if (price > 0) {
      return res.status(400).json({ 
        message: 'This is a paid event. Please use the payment registration flow.',
        isPaid: true 
      });
    }

    // New Ticket Logic: Create a brand new record
    const registration = await EventRegistration.create({
      event: eventId,
      user: req.user._id,
      role,
      status: 'confirmed' // Only directly confirm if it's FREE
    });

    res.status(201).json({ message: 'Successfully registered for event (New Ticket)', registration });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Quick Register for new users (Chota Form: Join Portal + Register Event)
// @route   POST /api/user-events/quick-register/:id
// @access  Public
router.post('/quick-register/:id', async (req, res, next) => {
  const { name, email, phone, password, role } = req.body;
  const eventId = req.params.id;

  try {
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Enforce Registration Toggle
    if (event.registrationOpen === false) {
      return res.status(400).json({ message: 'Registration for this event has been closed by the administrator' });
    }

    // Enforce Registration Deadline
    if (new Date() > new Date(event.registrationDeadline)) {
      return res.status(400).json({ message: 'Registration for this event has closed' });
    }

    // 2. Create User account first
    let user = await User.findOne({ $or: [{ email }, { username: email.split('@')[0] }] });
    if (user) return res.status(400).json({ message: 'Account already exists. Please login.' });

    const username = email.split('@')[0] + Math.floor(1000 + Math.random() * 9000);
    
    user = await User.create({
      username,
      email,
      password,
      role: 'athlete',
      personalInfo: { 
        firstName: name.split(' ')[0] || 'Member', 
        lastName: name.split(' ').slice(1).join(' ') || '' 
      },
      contactInfo: { email, phone },
      isRegistered: true
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'supersecretkey', { expiresIn: '30d' });
    
    const userObj = user.toObject();
    delete userObj.password;
    
    res.status(201).json({ 
      message: 'Account created and registered successfully',
      user: userObj, 
      token,
      registration 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Cancel a registration (User initiated)
// @route   POST /api/user-events/cancel/:id
// @access  Private
router.post('/cancel/:id', protect, async (req, res) => {
  const { reason } = req.body;
  try {
    const registration = await EventRegistration.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('event');

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    if (registration.status === 'cancelled') {
      return res.status(400).json({ message: 'Already cancelled' });
    }

    if (new Date() > new Date(registration.event.registrationDeadline)) {
      return res.status(400).json({ message: 'Registration deadline has passed.' });
    }

    registration.status = 'cancelled';
    registration.cancellationReason = reason || 'Cancelled by user';
    registration.allowReapply = false;

    await registration.save();
    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// --- Coach / Owner Event Management ---
const EventModel = require('../models/Event');
const EventRegModel = require('../models/EventRegistration');

const staffGuard = (req, res, next) => {
  const r = String(req.user?.role || '').toLowerCase();
  if (['coach', 'owner', 'admin'].includes(r)) return next();
  return res.status(403).json({ message: 'Coach or Owner access required' });
};

router.get('/manage', protect, staffGuard, async (req, res) => {
  try {
    const events = await EventModel.find().sort({ date: -1 }).lean();
    const counts = await EventRegModel.aggregate([
      {
        $group: {
          _id: { event: '$event', status: '$status' },
          count: { $sum: 1 },
        },
      },
    ]);
    const map = {};
    for (const c of counts) {
      const id = String(c._id.event);
      if (!map[id]) map[id] = { pending: 0, confirmed: 0, cancelled: 0 };
      if (map[id][c._id.status] !== undefined) {
        map[id][c._id.status] = c.count;
      }
    }
    const data = events.map((e) => ({
      ...e,
      regCounts: map[String(e._id)] || { pending: 0, confirmed: 0, cancelled: 0 },
    }));
    res.json({ success: true, events: data });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/manage', protect, staffGuard, async (req, res) => {
  try {
    const {
      title, description, date, registrationDeadline,
      location, imageUrl, status, registrationOpen, pricing, duration,
      genderCategory, ageCategory, startTime, reportingTime, audience,
    } = req.body;
    if (!title || !description || !date || !registrationDeadline || !location) {
      return res.status(400).json({ message: 'Please fill all required event fields' });
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const evDate = new Date(date);
    const dlDate = new Date(registrationDeadline);
    evDate.setHours(0, 0, 0, 0);
    dlDate.setHours(0, 0, 0, 0);
    if (Number.isNaN(evDate.getTime()) || evDate < today) {
      return res.status(400).json({ message: 'Cannot create an event in the past' });
    }
    if (Number.isNaN(dlDate.getTime()) || dlDate < today) {
      return res.status(400).json({ message: 'Registration deadline cannot be in the past' });
    }
    if (dlDate > evDate) {
      return res.status(400).json({ message: 'Registration deadline must be on or before event date' });
    }
    const fallbackImg = 'https://res.cloudinary.com/demo/image/upload/sample.jpg';
    const created = await EventModel.create({
      title: String(title).trim(),
      description: String(description).trim(),
      date,
      registrationDeadline,
      location: String(location).trim(),
      imageUrl: String(imageUrl || '').trim() || fallbackImg,
      status: status === 'draft' ? 'draft' : 'published',
      registrationOpen: registrationOpen !== false,
      duration: String(duration || '').trim(),
      genderCategory: ['Boys / Men', 'Girls / Women', 'Mixed / Open'].includes(genderCategory) ? genderCategory : 'Mixed / Open',
      ageCategory: String(ageCategory || 'All Ages').trim() || 'All Ages',
      startTime: String(startTime || '').trim(),
      reportingTime: String(reportingTime || '').trim(),
      audience: audience === 'hkn_only' ? 'hkn_only' : 'anyone',
      pricing: {
        athlete: Number(pricing?.athlete ?? 0),
        coach: Number(pricing?.coach ?? 0),
        club: Number(pricing?.club ?? 0),
      },
    });
    if (created.status === 'published' && created.audience === 'anyone') {
      (async () => {
        try {
          const Notification = require('../models/Notification');
          const targets = await User.find({ role: 'open_event_player' }).select('_id email memberId username personalInfo.firstName personalInfo.lastName').lean();
          for (const u of targets) {
            const name = `${u.personalInfo?.firstName || ''} ${u.personalInfo?.lastName || ''}`.trim() || u.username || 'Player';
            Notification.create({ recipient: u._id, recipientMemberId: u.memberId || '', actorName: 'HKN Sarsa', actorRole: 'coach', type: 'new_event', message: `New Open Event: ${created.title} — View & register now!` }).catch(() => {});
            if (u.email) sendNewOpenEventEmail(u.email, name, created).catch(() => {});
          }
        } catch (e) { console.warn('Open event notify error:', e.message); }
      })();
    }
    res.status(201).json({ success: true, event: created });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.put('/manage/:id', protect, staffGuard, async (req, res) => {
  try {
    const event = await EventModel.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.status !== 'draft') {
      return res.status(403).json({ message: 'Published events cannot be edited' });
    }
    const {
      title, description, date, registrationDeadline, location,
      imageUrl, status, registrationOpen, pricing, duration,
      genderCategory, ageCategory, startTime, reportingTime, audience,
    } = req.body;
    if (!title || !description || !date || !registrationDeadline || !location) {
      return res.status(400).json({ message: 'Please fill all required event fields' });
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const evDate = new Date(date);
    const dlDate = new Date(registrationDeadline);
    evDate.setHours(0, 0, 0, 0);
    dlDate.setHours(0, 0, 0, 0);
    if (Number.isNaN(evDate.getTime()) || evDate < today) {
      return res.status(400).json({ message: 'Cannot set an event date in the past' });
    }
    if (Number.isNaN(dlDate.getTime()) || dlDate < today) {
      return res.status(400).json({ message: 'Registration deadline cannot be in the past' });
    }
    if (dlDate > evDate) {
      return res.status(400).json({ message: 'Registration deadline must be on or before event date' });
    }
    event.title = String(title).trim();
    event.description = String(description).trim();
    event.date = date;
    event.registrationDeadline = registrationDeadline;
    event.location = String(location).trim();
    event.duration = String(duration || '').trim();
    event.startTime = String(startTime || '').trim();
    event.reportingTime = String(reportingTime || '').trim();
    event.genderCategory = ['Boys / Men', 'Girls / Women', 'Mixed / Open'].includes(genderCategory)
      ? genderCategory : 'Mixed / Open';
    event.ageCategory = String(ageCategory || 'All Ages').trim() || 'All Ages';
    event.audience = audience === 'hkn_only' ? 'hkn_only' : 'anyone';
    if (String(imageUrl || '').trim()) event.imageUrl = String(imageUrl).trim();
    event.status = status === 'draft' ? 'draft' : 'published';
    event.registrationOpen = registrationOpen !== false;
    event.pricing = {
      athlete: Number(pricing?.athlete ?? 0),
      coach: Number(pricing?.coach ?? 0),
      club: Number(pricing?.club ?? 0),
    };
    await event.save();
    res.json({ success: true, event });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/manage/:id/toggle', protect, staffGuard, async (req, res) => {
  try {
    const event = await EventModel.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (typeof req.body.registrationOpen === 'boolean') {
      event.registrationOpen = req.body.registrationOpen;
    } else if (req.body.status) {
      if (req.body.status === 'draft' && event.status === 'published') {
        return res.status(403).json({ message: 'Published events cannot be moved back to draft' });
      }
      if (req.body.status === 'published') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const evDate = new Date(event.date);
        evDate.setHours(0, 0, 0, 0);
        if (evDate < today) {
          return res.status(400).json({ message: 'Cannot publish an event with a past date' });
        }
      }
      event.status = req.body.status === 'draft' ? 'draft' : 'published';
    } else {
      event.registrationOpen = !event.registrationOpen;
    }
    await event.save();
    res.json({ success: true, event });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/manage/:id', protect, staffGuard, async (req, res) => {
  try {
    const event = await EventModel.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    await EventRegModel.deleteMany({ event: req.params.id });
    res.json({ success: true, deletedId: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/manage/registrations', protect, staffGuard, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    if (req.query.eventId && req.query.eventId !== 'all') {
      filter.event = req.query.eventId;
    }
    const regs = await EventRegModel.find(filter)
      .populate('event', 'title date location venue ageCategory genderCategory startTime reportingTime duration')
      .populate(
        'user',
        'name fullName email phone dob age gender memberId role clubInfo personalInfo contactInfo documents verificationStatus'
      )
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, registrations: regs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/manage/registrations/:regId/status', protect, staffGuard, async (req, res) => {
  try {
    const { status, cancellationReason } = req.body;
    if (!['confirmed', 'cancelled', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const reg = await EventRegModel.findById(req.params.regId)
      .populate('event', 'title date venue startTime reportingTime genderCategory ageCategory')
      .populate('user', 'name email memberId personalInfo contactInfo');
    if (!reg) return res.status(404).json({ message: 'Registration not found' });
    reg.status = status;
    if (status === 'cancelled') {
      reg.cancellationReason = String(cancellationReason || '').trim();
      reg.allowReapply = true;
    } else if (status === 'confirmed') {
      reg.cancellationReason = '';
    }
    await reg.save();
    if ((status === 'confirmed' || status === 'cancelled') && reg.user?.email) {
      sendEventStatusEmail(reg.user.email, {
        name: reg.user.name || 'Athlete',
        eventTitle: reg.event?.title || 'HKN Sarsa Event',
        date: reg.event?.date,
        reportingTime: reg.event?.reportingTime || '',
        startTime: reg.event?.startTime || '',
        venue: reg.event?.venue || 'HKN Sarsa',
        status,
        reason: reg.cancellationReason || '',
        playerId: reg.user.memberId || ''
      }).catch((e) => console.error('Event email error:', e.message));
    }
    res.json({ success: true, registration: reg });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// Check if User model is already required inside events.js
const UserForEvents = require('../models/User');

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

// Send Email OTP for Event Registration
router.post('/send-otp', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const eventId = req.body.eventId;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!eventId) return res.status(400).json({ message: 'Event ID is required.' });
    const event = await Event.findById(eventId).select('title');
    if (!event) return res.status(404).json({ message: 'Event not found.' });

    const recent = await EventOtp.findOne({ email, eventId }).sort({ createdAt: -1 });
    if (recent && Date.now() - new Date(recent.createdAt).getTime() < 30 * 1000) {
      return res.status(429).json({ message: 'Please wait 30 seconds before requesting another OTP.' });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    await EventOtp.deleteMany({ email, eventId });
    await EventOtp.create({ email, eventId, otpHash: hashOtp(otp), verified: false });

    const sent = await sendEventOtpEmail(email, otp, event.title);
    if (!sent) {
      return res.status(502).json({ message: 'Failed to send OTP email. Check GOOGLE_SCRIPT_URL email config.' });
    }
    res.json({ success: true, message: `OTP sent to ${email}. Valid for 10 minutes.` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Verify Email OTP for Event Registration
router.post('/verify-otp', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    const eventId = req.body.eventId;
    if (!email || !otp || !eventId) {
      return res.status(400).json({ message: 'Email, OTP, and event ID are required.' });
    }
    const record = await EventOtp.findOne({ email, eventId }).sort({ createdAt: -1 });
    if (!record) {
      return res.status(400).json({ message: 'OTP expired or not found. Please request a new OTP.' });
    }
    if (record.otpHash !== hashOtp(otp)) {
      return res.status(400).json({ message: 'Invalid OTP. Please try again.' });
    }
    record.verified = true;
    await record.save();
    res.json({ success: true, verified: true, message: 'Email verified successfully!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Case B: Registered HKN Player (Player ID + OTP + missing Aadhaar check)
router.post('/register-player/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const playerId = String(req.body.playerId || '').trim().toUpperCase();
    if (!playerId) return res.status(400).json({ message: 'Please enter your Player ID.' });

    const user = await UserForEvents.findOne({ memberId: playerId, role: 'player' });
    if (!user) {
      return res.status(404).json({ message: 'Player ID not found. Please check your registered HKN Sarsa Player ID.' });
    }

    const email = String(user.email || '').trim().toLowerCase();
    const verifiedOtp = await EventOtp.findOne({ email, eventId: event._id, verified: true });
    if (!verifiedOtp) {
      return res.status(400).json({ message: 'Please verify your email with OTP before submitting.' });
    }

    const aadhaarFrontUrl = String(req.body.aadhaarFrontUrl || user.documents?.aadhaarFront || '').trim();
    const aadhaarBackUrl = String(req.body.aadhaarBackUrl || user.documents?.aadhaarBack || '').trim();
    if (!aadhaarFrontUrl || !aadhaarBackUrl) {
      return res.status(400).json({ message: 'Please upload both Aadhaar Card (Front & Back).' });
    }

    const dob = req.body.dob || user.personalInfo?.dob || '';
    const gender = req.body.gender || user.personalInfo?.gender || '';
    const check = checkEligibility(event, { dob, gender });
    if (!check.eligible) {
      return res.status(400).json({ message: check.issues[0], issues: check.issues });
    }

    const existing = await EventRegModel.findOne({
      event: event._id,
      user: user._id,
      status: { $in: ['pending', 'confirmed'] }
    });
    if (existing) {
      return res.status(409).json({
        message: existing.status === 'confirmed'
          ? 'You are already confirmed for this event.'
          : 'Your registration request is already pending coach verification.'
      });
    }

    const reg = await EventRegModel.create({
      event: event._id,
      user: user._id,
      role: 'athlete',
      status: 'pending',
      paymentStatus: 'paid',
      amountPaid: 0,
      idProofType: 'Aadhaar Card',
      idProofUrl: aadhaarFrontUrl,
      aadhaarFrontUrl,
      aadhaarBackUrl
    });
    await EventOtp.deleteMany({ email, eventId: event._id });
    res.status(201).json({
      success: true,
      message: 'Registration request sent to the coach! You will receive an email update once confirmed or rejected.',
      registration: reg
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Case C: Registered Viewer / Visitor (missing fields + Aadhaar Front/Back + OTP)
router.post('/register-viewer/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const user = await UserForEvents.findById(req.user._id);
    const email = String(user?.email || '').trim().toLowerCase();
    const verifiedOtp = await EventOtp.findOne({ email, eventId: event._id, verified: true });
    if (!verifiedOtp) {
      return res.status(400).json({ message: 'Please verify your email with OTP before submitting.' });
    }

    if (String(user?.role || '').toLowerCase() === 'club') {
      const dup = await EventRegModel.findOne({ event: event._id, user: req.user._id, status: { $in: ['pending', 'confirmed'] } });
      if (dup) return res.status(409).json({ message: dup.status === 'confirmed' ? 'Your club is already confirmed for this event.' : 'Your club registration is already pending coach verification.' });
      const reg = await EventRegModel.create({ event: event._id, user: req.user._id, role: 'club', status: 'pending', paymentStatus: 'paid', amountPaid: 0, idProofType: 'Club Profile', idProofUrl: user?.documents?.clubDocument || '', squadCount: Number(req.body.squadCount) || 0, participatingMembers: String(req.body.participatingMembers || '').trim().slice(0, 600) });
      await EventOtp.deleteMany({ email, eventId: event._id });
      return res.status(201).json({ success: true, message: 'Club / Team registration submitted! Coach will verify and inform you by email.', registration: reg });
    }
    const dob = String(req.body.dob || user?.personalInfo?.dob || '').trim();
    const gender = String(req.body.gender || user?.personalInfo?.gender || '').trim();
    const age = req.body.age;
    const aadhaarFrontUrl = String(req.body.aadhaarFrontUrl || user?.documents?.aadhaarFront || '').trim();
    const aadhaarBackUrl = String(req.body.aadhaarBackUrl || user?.documents?.aadhaarBack || '').trim();

    if (!dob || !gender || !aadhaarFrontUrl || !aadhaarBackUrl) {
      return res.status(400).json({ message: 'DOB, gender, and Aadhaar Card (Front & Back) are required.' });
    }

    const check = checkEligibility(event, { dob, age, gender });
    if (!check.eligible) {
      return res.status(400).json({ message: check.issues[0], issues: check.issues });
    }

    const existing = await EventRegModel.findOne({
      event: event._id,
      user: req.user._id,
      status: { $in: ['pending', 'confirmed'] }
    });
    if (existing) {
      return res.status(409).json({
        message: existing.status === 'confirmed'
          ? 'You are already confirmed for this event.'
          : 'Your registration request is already pending coach verification.'
      });
    }

    const reg = await EventRegModel.create({
      event: event._id,
      user: req.user._id,
      role: 'spectator',
      status: 'pending',
      paymentStatus: 'paid',
      amountPaid: 0,
      idProofType: 'Aadhaar Card',
      idProofUrl: aadhaarFrontUrl,
      aadhaarFrontUrl,
      aadhaarBackUrl
    });
    await EventOtp.deleteMany({ email, eventId: event._id });
    res.status(201).json({
      success: true,
      message: 'Registration request sent to the coach! You will receive an email update once confirmed or rejected.',
      registration: reg
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Case A: New User (Name, Email, 10-digit Phone, DOB, Gender, Password, Aadhaar Front+Back, OTP)
router.post('/register-new/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const {
      firstName, lastName, email, dob, gender,
      contactNumber, password, confirmPassword,
      aadhaarFrontUrl, aadhaarBackUrl
    } = req.body;

    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(contactNumber || '').replace(/\D/g, '');

    if (!firstName || !lastName || !cleanEmail || !dob || !gender || !cleanPhone || !password || !confirmPassword || !aadhaarFrontUrl || !aadhaarBackUrl) {
      return res.status(400).json({ message: 'Please fill all required fields and upload both sides of Aadhaar Card.' });
    }
    if (cleanPhone.length !== 10) {
      return res.status(400).json({ message: 'Contact number must be exactly 10 digits.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Password and Confirm Password do not match.' });
    }

    const verifiedOtp = await EventOtp.findOne({ email: cleanEmail, eventId: event._id, verified: true });
    if (!verifiedOtp) {
      return res.status(400).json({ message: 'Please verify your email with OTP before submitting.' });
    }

    const check = checkEligibility(event, { dob, gender });
    if (!check.eligible) {
      return res.status(400).json({ message: check.issues[0], issues: check.issues });
    }

    const existingEmail = await UserForEvents.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(409).json({ message: 'This email is already registered. Please log in to apply.' });
    }
    const existingPhone = await UserForEvents.findOne({ 'contactInfo.phone': cleanPhone });
    if (existingPhone) {
      return res.status(409).json({ message: 'This contact number is already registered. Please log in to apply.' });
    }

    const baseUser = cleanEmail.split('@')[0].replace(/[^a-z0-9_]/gi, '').toLowerCase() || 'user';
    const username = `${baseUser}_${Math.floor(1000 + Math.random() * 9000)}`;

    const newUser = await UserForEvents.create({
      username,
      name: `${String(firstName).trim()} ${String(lastName).trim()}`.trim(),
      email: cleanEmail,
      password,
      role: 'visitor',
      verificationStatus: 'verified',
      isVerified: true,
      personalInfo: {
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        gender: String(gender).trim(),
        dob: String(dob).trim()
      },
      contactInfo: {
        phone: cleanPhone
      },
      documents: {
        aadhaarFront: String(aadhaarFrontUrl).trim(),
        aadhaarBack: String(aadhaarBackUrl).trim()
      }
    });

    const reg = await EventRegModel.create({
      event: event._id,
      user: newUser._id,
      role: 'spectator',
      status: 'pending',
      paymentStatus: 'paid',
      amountPaid: 0,
      idProofType: 'Aadhaar Card',
      idProofUrl: String(aadhaarFrontUrl).trim(),
      aadhaarFrontUrl: String(aadhaarFrontUrl).trim(),
      aadhaarBackUrl: String(aadhaarBackUrl).trim()
    });
    await EventOtp.deleteMany({ email: cleanEmail, eventId: event._id });

    res.status(201).json({
      success: true,
      message: 'Registration request sent to the coach! You will receive an email update once confirmed or rejected.',
      registration: reg
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
