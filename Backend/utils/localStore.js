const bcrypt = require('bcryptjs');

const DEMO_PASSWORD = 'demo123456';
const users = new Map();
const eventRegistrations = [];
const events = [
  {
    _id: 'local-event-1',
    title: 'HKCA Local Development Championship',
    description: 'A sample event available while running the local demo.',
    date: '2030-06-15T09:00:00.000Z',
    registrationDeadline: '2030-06-01T23:59:59.000Z',
    location: 'HKCA Training Centre',
    imageUrl: 'https://placehold.co/800x500/0f172a/60a5fa?text=HKCA+Event',
    status: 'published',
    registrationOpen: true,
    pricing: { athlete: 0, coach: 0, club: 0 },
  },
];

const publicUser = (user) => {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
};

const createUser = async (data) => {
  const id = data._id || `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const user = {
    _id: id,
    memberId: data.memberId || `HKCA-${id.slice(-8).toUpperCase()}`,
    username: data.username,
    email: data.email.toLowerCase(),
    password: await bcrypt.hash(data.password, 10),
    role: data.role || 'athlete',
    personalInfo: data.personalInfo || {},
    guardianInfo: data.guardianInfo || {},
    contactInfo: data.contactInfo || {},
    clubInfo: data.clubInfo || {},
    documents: data.documents || {},
    isRegistered: true,
    paymentMethod: 'manual',
    paymentStatus: 'paid',
    isFeeReceived: true,
    isVerified: false,
    verificationStatus: 'pending',
    achievements: data.achievements || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  users.set(id, user);
  return user;
};

const ensureDemoUser = async () => {
  if (![...users.values()].some((user) => user.username === 'demo')) {
    await createUser({
      _id: 'local-demo-user',
      memberId: 'HKCA-DEMO001',
      username: 'demo',
      email: 'demo@hkca.local',
      password: DEMO_PASSWORD,
      role: 'athlete',
      personalInfo: {
        firstName: 'Demo',
        lastName: 'Athlete',
        gender: 'Other',
        birthDate: '2000-01-01',
        aadhaarNumber: '000000000000',
      },
      contactInfo: {
        email: 'demo@hkca.local',
        phone: '0000000000',
        address: { line1: 'Local development account', city: 'Panchkula', state: 'Haryana', pinCode: '134109' },
      },
      documents: {},
    });
  }
};

const findByIdentity = (identity) => {
  const value = String(identity || '').toLowerCase();
  return [...users.values()].find((user) => user.username.toLowerCase() === value || user.email === value);
};

const findById = (id) => users.get(id);
const findByMemberId = (memberId) => [...users.values()].find((user) => String(user.memberId || '').toUpperCase() === String(memberId || '').toUpperCase());
const updateFollow = (memberId, followerId, shouldFollow) => {
  const target = findByMemberId(memberId);
  const follower = findById(followerId);
  if (!target || !follower) return null;
  if (String(target._id) === String(followerId)) return { selfFollow: true };
  const followers = Array.isArray(target.followers) ? target.followers : [];
  const alreadyFollowing = followers.includes(followerId);
  if (shouldFollow && !alreadyFollowing) {
    target.followers = [...followers, followerId];
    target.followersCount = Number(target.followersCount || 0) + 1;
  } else if (!shouldFollow && alreadyFollowing) {
    target.followers = followers.filter((id) => id !== followerId);
    target.followersCount = Math.max(0, Number(target.followersCount || 0) - 1);
  }
  return { followersCount: Number(target.followersCount || 0), isFollowing: shouldFollow };
};
const getPublicFollowers = (memberId) => {
  const target = findByMemberId(memberId);
  if (!target) return null;
  const followers = (target.followers || []).map((id) => users.get(id)).filter(Boolean).map((follower) => ({
    id: String(follower._id),
    memberId: follower.memberId || '',
    name: `${follower.personalInfo?.firstName || ''} ${follower.personalInfo?.lastName || ''}`.trim() || follower.username || 'HKN Player',
    photo: follower.documents?.photo || follower.documents?.photograph || follower.personalInfo?.photo || '',
  }));
  return { followers, followersCount: Number(target.followersCount || 0) };
};
const findEventById = (id) => events.find((event) => event._id === id);

const registerForEvent = ({ eventId, userId, role }) => {
  const event = findEventById(eventId);
  if (!event) return null;

  const price = event.pricing?.[role] || 0;
  const registration = {
    _id: `local-registration-${Date.now()}`,
    event,
    user: userId,
    role,
    registrationDate: new Date().toISOString(),
    status: price > 0 ? 'pending' : 'confirmed',
    paymentStatus: price > 0 ? 'pending' : 'paid',
    amountPaid: 0,
  };
  eventRegistrations.push(registration);
  return registration;
};

const findRegistrationsByUser = (userId) => eventRegistrations.filter((registration) => registration.user === userId);

const hasEmail = (email) => [...users.values()].some((user) => user.email === String(email || '').toLowerCase());
const hasUsername = (username) => [...users.values()].some((user) => user.username.toLowerCase() === String(username || '').toLowerCase());

module.exports = {
  DEMO_PASSWORD,
  createUser,
  ensureDemoUser,
  findByIdentity,
  findById,
  findByMemberId,
  findEventById,
  getPublicFollowers,
  findRegistrationsByUser,
  hasEmail,
  hasUsername,
  publicUser,
  registerForEvent,
  updateFollow,
  events,
};
