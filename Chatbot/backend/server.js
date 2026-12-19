const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const mongoose = require('mongoose');
const hknKnowledge = require('./hknKnowledge');
const Knowledge = require('./models/Knowledge');
const Message = require('./models/Message');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const isLocalDemo =
  process.env.LOCAL_DEMO_MODE === 'true' ||
  !process.env.MONGO_URI_CHATBOT;

const app = express();
app.use(cors());
app.use(express.json());

let mainConn = null;
const localHistory = [];

const HKN_SYSTEM_PROMPT = `You are the official HKN Sarsa Assistant for Handball Khel Nursery Sarsa (Haryana, India).
Verified facts you MUST stick to:
- Name: HKN Sarsa (Handball Khel Nursery Sarsa)
- Location: VPO Sarsa, Pehowa, Kurukshetra, Haryana 136128 (Plus Code: WMJ9+87)
- Coaching: Free handball coaching for emerging young athletes (beginners and developing players welcome).
- Timings: Opens at 4:30 PM for evening training sessions.
- Contact: +91 98964 50005 (Call/WhatsApp), email hknsarsa@gmail.com, Contact page (/contact).
- Registration: /register (bring original documents and photo for verification).
- ID Card & QR: Profile (/profile?tab=id-card); scannable QR opens privacy-safe public profile (/players/<memberId>).
- Attendance: /attendance (visible to logged-in registered players); GPS within 150m of nursery = Present, outside 150m = Absent.
- Privacy: Public pages never show phone, email, password, Aadhaar, DOB, age, blood group, or home address.
- Achievements: Profile -> Achievements tab (12-60 word description + optional proof image/PDF max 5 MB).

Rules:
- Answer the user's EXACT question directly and naturally in the same language (English, Hinglish, or Hindi).
- Keep replies concise, friendly, and clear (2-4 sentences).
- Never invent fees, fake coach names, or unverified dates; if unknown, politely share +91 98964 50005 or hknsarsa@gmail.com.`;

async function askGemini(userMessage) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: HKN_SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: String(userMessage) }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 260 },
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error('Gemini API error:', resp.status, errText.slice(0, 220));
      return null;
    }

    const data = await resp.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) return null;

    return { intent: 'hkn.gemini_ai', score: 1, answer: text, options: [] };
  } catch (err) {
    console.error('Gemini error:', err.message);
    return null;
  }
}

function matchHknIntent(text = '') {
  const q = String(text).toLowerCase().trim();
  let best = null;
  let bestScore = 0;

  for (const item of hknKnowledge) {
    let score = 0;
    for (const kw of item.keywords || []) {
      const k = kw.toLowerCase().trim();
      const esc = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${esc}\\b`, 'i');
      if (k.includes(' ') ? q.includes(k) : re.test(q)) {
        score += k.includes(' ') ? 4 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  if (best && bestScore >= 2) {
    return {
      intent: best.intent,
      score: Math.min(1, Number((bestScore / 5).toFixed(2))),
      answer: best.answers[0],
      options: best.options || [],
    };
  }

  return {
    intent: 'hkn.fallback',
    score: 0,
    answer:
      'Ask me anything about HKN Sarsa registration, training timings, location, ID card, attendance, achievements, or reach us at +91 98964 50005 / hknsarsa@gmail.com.',
    options: [
      { label: 'Who Can Join?', query: 'Who can be part of this nursery?' },
      { label: 'Location & Map', query: 'Where is HKN Sarsa located?' },
      { label: 'How to Register', query: 'How can I register?' },
      { label: 'Contact Us', query: 'Contact number' },
    ],
  };
}

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // AI-First: Gemini answers every question directly; falls back to local FAQ if offline/error
    let result = await askGemini(message);
    if (!result) {
      result = matchHknIntent(message);
    }

    if (isLocalDemo) {
      localHistory.unshift({
        userMessage: message,
        botResponse: result.answer,
        intent: result.intent,
        score: result.score,
        createdAt: new Date().toISOString(),
      });
      if (localHistory.length > 100) localHistory.pop();
    } else {
      await Message.create({
        userMessage: message,
        botResponse: result.answer,
        intent: result.intent,
        score: result.score,
      });
    }

    return res.json(result);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get('/api/knowledge', async (req, res) => {
  try {
    if (isLocalDemo) return res.json(hknKnowledge);
    const data = await Knowledge.find().sort({ createdAt: -1 });
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get('/api/history', async (req, res) => {
  try {
    if (isLocalDemo) return res.json(localHistory);
    const messages = await Message.find().sort({ createdAt: -1 }).limit(100);
    return res.json(messages);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    bot: 'HKN Sarsa Assistant',
    mode: isLocalDemo ? 'local-demo' : 'connected',
    geminiEnabled: Boolean(process.env.GEMINI_API_KEY),
  });
});

const startServer = async () => {
  const PORT = process.env.PORT || 5005;
  if (isLocalDemo) {
    console.log(`HKN Sarsa Chatbot running in local-demo mode (Gemini enabled: ${Boolean(process.env.GEMINI_API_KEY)}).`);
    app.listen(PORT, () => console.log(`Chatbot Server running on port ${PORT}`));
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI_CHATBOT);
    console.log('Chatbot Primary DB Connected');
    if (process.env.MONGO_URI_MAIN) {
      mainConn = await mongoose.createConnection(process.env.MONGO_URI_MAIN).asPromise();
      console.log('Main HKN Sarsa DB Connected for Sync');
    }
    app.listen(PORT, () => console.log(`Chatbot Server running on port ${PORT}`));
  } catch (error) {
    console.error('Mongo connect failed, falling back to local-demo mode:', error.message);
    app.listen(PORT, () => console.log(`Chatbot Server running (fallback) on port ${PORT}`));
  }
};

startServer();
