const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  followersCount: { type: Number, default: 0 },
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  memberId: {
    type: String,
    unique: true,
    index: true,
  },
  username: {
    type: String,
    required: [true, 'Please provide a username'],
    unique: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false,
  },
  role: {
    type: String,
    enum: ['admin', 'athlete', 'coach', 'visitor', 'open_event_player', 'club', 'viewer', 'user'],
    default: 'user',
  },
  // Profile Data (filled during registration)
  failedLoginAttempts: { type: Number, default: 0 },
  lockoutLevel: { type: Number, default: 0 },
  lockUntil: { type: Date, default: null },
  clubInfo: {
    clubName: String,
    contactPerson: String,
    phone: String,
    category: String,
    genderCategory: String,
    teamSize: String,
    memberIdProofs: [{ name: String, url: String }],
  },
  personalInfo: {
    firstName: String,
    lastName: String,
    gender: String,
    birthDate: Date,
    dob: { type: String, default: '' },
    weight: { type: String, default: '' },
    schoolName: { type: String, default: '' },
    photo: { type: String, default: '' },
    fullName: { type: String, default: '' },
    bloodGroup: String,
    aadhaarNumber: {
      type: String,
      required: false, default: '',
      match: [/^\d{12}$/, 'Aadhaar number must be exactly 12 digits']
    },
  },
  guardianInfo: {
    fatherName: String,
    motherName: String,
    guardianName: String,
  },
  contactInfo: {
    email: String,
    phone: {
      type: String,
      required: [true, 'Please provide your phone number'],
      match: [/^\d{10}$/, 'Phone number must be exactly 10 digits']
    },
    address: {
      line1: String,
      pinCode: {
        type: String,
        match: [/^\d{6}$/, 'PIN code must be exactly 6 digits']
      },
      city: String,
      district: String,
      street: { type: String, default: '' },
      pincode: { type: String, default: '' },
      tehsil: { type: String, default: '' },
      state: String,
      village: String,
      postOffice: String,
    },
  },
  documents: {
    photograph: String,
    dobProof: String,
    aadhaarFront: {
      type: String,
      required: false, default: '',
    },
    photo: { type: String, default: '' },
    birthCertificate: { type: String, default: '' },
    familyId: { type: String, default: '' },
    aadhaarBack: {
      type: String,
      required: false, default: '',
    },
    idProof: String,
    addressProof: String,
    signature: String,
    clubLogo: String,
    clubLegalDoc: String,
  },
  isRegistered: {
    type: Boolean,
    default: false,
  },
  // Payment Tracking
  paymentMethod: {
    type: String,
    enum: ['online', 'offline', 'manual'],
    default: 'online',
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'paid'],
    default: 'unpaid',
  },
  isFeeReceived: {
    type: Boolean,
    default: false,
  },
  registrationPayment: {
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    registrationCode: String,
    amount: Number,
    paidAt: Date,
  },
  // Verification System
  isVerified: {
    type: Boolean,
    default: false,
  },
  allowCoachAttendance: { type: Boolean, default: false },
  bio: { type: String, default: '', maxlength: 140 },
  skills: { type: [String], default: [] },
  coachAttendanceAllowedFrom: { type: String, default: '' },
  joiningDate: { type: String, default: '' },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending',
  },
  verificationNote: { type: String, default: '' },
  flaggedDocuments: [{ type: String }],
  verifiedByName: { type: String, default: '' },
  verifiedAt: { type: Date, default: null },
  resetPasswordOTP: String,
  resetPasswordExpires: Date,
  adminMessage: String,
  achievements: [{
    title: { type: String, required: true },
    eventName: String,
    position: String,
    level: String,
    venue: String,
    role: String,
    date: { type: String, required: true },
    description: String,
    proofUrl: String,
    proofName: String,
    proofType: String,
    proofUrls: [{ type: String }],
    taggedMembers: [{ type: String }],
    stamp: { type: String, default: 'HKN SARSA' },
    likes: { type: Number, default: 0 },
    comments: [{
      name: { type: String, default: 'Supporter' },
      text: { type: String, required: true },
      createdAt: { type: Date, default: Date.now },
    }],
  }],
}, { timestamps: true });

// Ensure contactInfo.phone is unique if it exists
userSchema.index({ 'contactInfo.phone': 1 }, { unique: true, sparse: true });
userSchema.index({ 'personalInfo.phone': 1 }, { unique: true, sparse: true });

// Hash password before saving
userSchema.pre('save', async function() {
  if (!this.memberId) {
    this.memberId = `HKN-P-${new Date().getFullYear()}-${this._id.toString().slice(-6).toUpperCase()}`;
  }

  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
