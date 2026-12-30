const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load Backend/.env when present, then support the repository's existing
// root-level hkca.env file for local development.
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../hkca.env') });

const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const { startHeartbeat } = require('./utils/heartbeat');
const { startCleanupJob } = require('./utils/cleanup');

const isLocalDemo = process.env.LOCAL_DEMO_MODE === 'true';
if (isLocalDemo) {
  require('./utils/localStore').ensureDemoUser();
}

// A local demo does not need MongoDB, Cloudinary, or Razorpay credentials.
if (isLocalDemo) {
  console.warn('Local demo mode enabled: background database jobs are disabled.');
} else {
  connectDB().then(() => {
    startHeartbeat();
    startCleanupJob();
  });
}

const app = express();
app.set('trust proxy', 1); // Trust first proxy (Render)

// Session and MongoStore removed

// Middleware
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ limit: '25mb', extended: true }));
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5174', // Common alternative
    'https://bnhknsarsa.netlify.app',
    process.env.FRONTEND_URL && process.env.FRONTEND_URL.replace(/\/$/, ''),
    'https://hkca.org.in',
    'https://www.hkca.org.in'
  ].filter(Boolean),
  credentials: true,
}));

// Session middleware removed

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user-events', require('./routes/events'));
app.use('/api/khel-mahakumbh', require('./routes/khelMahakumbh'));
app.use('/api/haryana-events', require('./routes/haryanaEvents'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/document-verification', require('./routes/documentVerification'));
app.use('/api/verifications', require('./routes/verifications'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/players', require('./routes/players'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/contact', require('./routes/contact'));

app.get('/', (req, res) => {
  res.send('API is running...');
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', mode: isLocalDemo ? 'local-demo' : 'connected' });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Increase timeout for large file uploads (10 minutes)
server.timeout = 600000;
server.keepAliveTimeout = 610000;
