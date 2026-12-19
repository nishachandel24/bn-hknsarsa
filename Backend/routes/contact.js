const express = require('express');
const fs = require('fs');
const path = require('path');
const ContactInquiry = require('../models/ContactInquiry');

const router = express.Router();
const isLocalDemo = () => process.env.LOCAL_DEMO_MODE === 'true';
const LOCAL_FILE = path.resolve(__dirname, '../data/inquiries.json');

const readLocal = () => {
  try {
    if (!fs.existsSync(LOCAL_FILE)) return [];
    return JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8'));
  } catch {
    return [];
  }
};

// POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'name, email, and message are required.' });
    }

    if (isLocalDemo()) {
      const rows = readLocal();
      const entry = {
        id: `inq_${Date.now()}`,
        name: name.trim(),
        email: email.trim(),
        subject: (subject || 'General Inquiry').trim(),
        message: message.trim(),
        createdAt: new Date().toISOString(),
      };
      rows.unshift(entry);
      fs.mkdirSync(path.dirname(LOCAL_FILE), { recursive: true });
      fs.writeFileSync(LOCAL_FILE, JSON.stringify(rows, null, 2));
      return res.status(201).json({ message: 'Inquiry saved (local mode)', inquiry: entry });
    }

    const doc = await ContactInquiry.create({
      name: name.trim(),
      email: email.trim(),
      subject: (subject || 'General Inquiry').trim(),
      message: message.trim(),
    });
    return res.status(201).json({ message: 'Inquiry received successfully!', inquiry: doc });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to submit inquiry', error: err.message });
  }
});

module.exports = router;
