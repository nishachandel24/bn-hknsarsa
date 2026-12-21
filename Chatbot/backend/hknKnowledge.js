// HKN Sarsa Official Chatbot Knowledge Base (English + Hinglish)
const hknKnowledge = [
  {
    intent: 'hkn.greeting',
    keywords: ['hi', 'hello', 'hey', 'namaste', 'good morning', 'good evening', 'hlo', 'hii'],
    utterances: ['hi', 'hello', 'hey', 'namaste', 'good morning', 'good evening'],
    answers: [
      'Namaste! Welcome to HKN Sarsa (Handball Khel Nursery Sarsa). Ask me about eligibility, registration, training timings, location, ID card, attendance, achievements, or contact details!'
    ],
    options: [
      { label: 'Who Can Join?', query: 'Who can be part of this nursery?' },
      { label: 'How to Register', query: 'How can I register?' },
      { label: 'Location & Timings', query: 'Where is HKN Sarsa located?' },
      { label: 'Attendance & ID', query: 'How does attendance work?' }
    ],
    category: 'core'
  },
  {
    intent: 'hkn.eligibility',
    keywords: ['who can join', 'part of this nursery', 'eligibility', 'eligible', 'boys', 'girls', 'beginner', 'beginners', 'age limit', 'kaun join', 'kaise ban', 'admission criteria', 'student'],
    utterances: [
      'Who can be the part of this nursery?',
      'Who can join HKN Sarsa?',
      'Can beginners join?',
      'Are boys and girls both allowed?',
      'HKN Sarsa kaun join kar sakta hai?'
    ],
    answers: [
      'Aspiring young handball athletes (both beginners and developing players) can apply to join HKN Sarsa! Coaching is free for emerging talent selected for the nursery. For the exact current batch eligibility and trial dates, call/WhatsApp +91 98964 50005 or visit the nursery at 4:30 PM.'
    ],
    options: [
      { label: 'Documents Needed', query: 'What documents are required?' },
      { label: 'How to Register', query: 'How can I register?' }
    ],
    category: 'core'
  },
  {
    intent: 'hkn.fees',
    keywords: ['fee', 'fees', 'free', 'cost', 'charge', 'price', 'payment', 'paise', 'paisa', 'kitne'],
    utterances: ['Is coaching free?', 'What are the fees?', 'Fees kitni hai?'],
    answers: [
      'HKN Sarsa provides free handball coaching for emerging talent. There is no coaching fee to train at the nursery — simply register online at /register and bring your original documents for verification during trials.'
    ],
    category: 'core'
  },
  {
    intent: 'hkn.documents',
    keywords: ['document', 'documents', 'aadhaar', 'aadhar', 'photo', 'birth certificate', 'proof', 'required', 'kagaz'],
    utterances: ['What documents are required?', 'Which documents do I need?'],
    answers: [
      'During registration on /register, keep your recent passport-size photo, Aadhaar card, date of birth proof, Blood Group, and parent/guardian contact details ready. Bring original documents when visiting the nursery for verification.'
    ],
    category: 'core'
  },
  {
    intent: 'hkn.coach',
    keywords: ['coach', 'trainer', 'teacher', 'sir', 'maam', 'coaching', 'guidance', 'mentor'],
    utterances: ['Who is the coach?', 'Tell me about the coach'],
    answers: [
      'HKN Sarsa offers dedicated grassroots handball coaching focusing on fitness, court skills, teamwork, and tournament readiness. To speak directly with the coaching team, call/WhatsApp +91 98964 50005 or email hknsarsa@gmail.com.'
    ],
    category: 'core'
  },
  {
    intent: 'hkn.about',
    keywords: ['about', 'what is hkn', 'handball khel nursery', 'stand for', 'kya hai'],
    utterances: ['What is HKN Sarsa?', 'Tell me about HKN Sarsa', 'HKN Sarsa kya hai?'],
    answers: [
      'HKN Sarsa (Handball Khel Nursery Sarsa) provides free handball coaching, structured training, trials, and competition preparation for emerging young athletes at VPO Sarsa, Pehowa, Kurukshetra, Haryana.'
    ],
    category: 'core'
  },
  {
    intent: 'hkn.location',
    keywords: ['location', 'address', 'where', 'map', 'direction', 'reach', 'kahan', 'kaha', 'jagah', 'pehowa', 'sarsa', 'kurukshetra'],
    utterances: ['Where is HKN Sarsa located?', 'Nursery address', 'HKN Sarsa kahan hai?'],
    answers: [
      'Handball Khel Nursery Sarsa is located at VPO Sarsa, Pehowa, Kurukshetra, Haryana 136128 (Plus Code: WMJ9+87). Open the Contact page (/contact) for the live highlighted map and directions from your current location!'
    ],
    category: 'core'
  },
  {
    intent: 'hkn.timings',
    keywords: ['timing', 'timings', 'time', 'schedule', 'open', 'hours', 'routine', 'kab', 'baje', 'practice'],
    utterances: ['What are the training timings?', 'When does the nursery open?', 'Practice kab hoti hai?'],
    answers: [
      'Handball Khel Nursery Sarsa opens at 4:30 PM for evening training sessions. Check the Training page (/training) for the full routine or call +91 98964 50005 for trial batch timings.'
    ],
    category: 'core'
  },
  {
    intent: 'hkn.register',
    keywords: ['register', 'registration', 'join', 'admission', 'signup', 'sign up', 'member', 'form', 'apply'],
    utterances: ['How can I register?', 'How to join HKN Sarsa?', 'Join kaise karein?'],
    answers: [
      'Visit /register, complete all steps with your details, Blood Group, and photo, confirm on Step 5, and submit. Your dual-sided HKN Sarsa ID Card (HKN-P-2026-...) is generated right away in your Profile.'
    ],
    category: 'core'
  },
  {
    intent: 'hkn.idcard',
    keywords: ['id card', 'card', 'qr', 'scanner', 'scan', 'download', 'print', 'member id', 'badge'],
    utterances: ['How do I get my ID card?', 'Download ID card', 'Where is my member ID?'],
    answers: [
      'Log in and go to Profile (/profile?tab=id-card) to view, download, or print your dual-sided HKN Sarsa ID Card. Scanning the QR code on the front opens your privacy-safe public player profile (/players/<memberId>).'
    ],
    category: 'features'
  },
  {
    intent: 'hkn.attendance',
    keywords: ['attendance', 'present', 'absent', 'gps', 'radius', 'meter', 'hajiri'],
    utterances: ['How does attendance work?', 'Mark my attendance', 'Attendance kaise lagti hai?'],
    answers: [
      'Registered HKN Sarsa players see the Attendance link (/attendance) after logging in. Turn on GPS/Location: within 150 meters of Handball Khel Nursery Sarsa marks you Present automatically; outside 150m marks Absent (tap Re-verify Location once at the ground).'
    ],
    category: 'features'
  },
  {
    intent: 'hkn.players',
    keywords: ['players', 'community', 'public profile', 'privacy', 'directory', 'roster'],
    utterances: ['Where can I see other players?', 'Is my private info safe?'],
    answers: [
      'Visit /players to browse registered HKN Sarsa athletes and open their public sports profiles. Private info like phone, email, password, Aadhaar, DOB, age, blood group, and home address is never shown publicly.'
    ],
    category: 'features'
  },
  {
    intent: 'hkn.achievements',
    keywords: ['achievement', 'achievements', 'medal', 'trophy', 'certificate', 'proof', 'award', 'gold'],
    utterances: ['How do I add achievements?', 'Upload certificate proof'],
    answers: [
      'Open Profile -> Achievements tab to add a title, event name, position, level, date, venue, a 12–60 word description, and optional certificate proof (image or PDF, max 5 MB).'
    ],
    category: 'features'
  },
  {
    intent: 'hkn.events',
    keywords: ['event', 'events', 'trial', 'trials', 'tournament', 'match', 'competition', 'upcoming', 'camp'],
    utterances: ['Upcoming events', 'Any handball trials?', 'Events & trials info'],
    answers: [
      'Check the Events page (/events) for upcoming HKN Sarsa trials, friendly cups, and tournaments. Verified members can register directly from their Profile -> Events Hub.'
    ],
    category: 'core'
  },
  {
    intent: 'hkn.contact',
    keywords: ['contact', 'phone', 'number', 'call', 'whatsapp', 'email', 'mail', 'help', 'support'],
    utterances: ['How to contact HKN Sarsa?', 'Phone number', 'Email address'],
    answers: [
      'You can reach HKN Sarsa at +91 98964 50005 (Call/WhatsApp), email hknsarsa@gmail.com, or submit a message on the Contact page (/contact).'
    ],
    category: 'core'
  },
  {
    intent: 'hkn.thanks',
    keywords: ['thank', 'thanks', 'shukriya', 'dhanyawad', 'bye'],
    utterances: ['thanks', 'thank you', 'shukriya', 'bye'],
    answers: ['You’re welcome! See you on the court at HKN Sarsa.'],
    category: 'core'
  }
];

module.exports = hknKnowledge;
// Academic schooling clarification:
// HKN Sarsa (Handball Khel Nursery Sarsa) is strictly a sports training facility and does not offer academic schooling.
