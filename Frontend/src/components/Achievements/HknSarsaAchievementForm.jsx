import React, { useState } from 'react';
import { RiTrophyLine, RiUploadCloud2Line, RiAddLine } from 'react-icons/ri';
import './hknSarsaAchievementCard.css';

const EVENT_PRESETS = {
  'District Handball Championship':
    'Represented HKN Sarsa in the District Handball Championship and contributed consistently in both attack and defense to help the squad deliver a strong team performance.',
  'Haryana State Handball Tournament':
    'Competed against top district teams in the Haryana State Handball Tournament, demonstrating game awareness, quick transitions, and disciplined teamwork throughout the matches.',
  'School Games (SGFI) Handball':
    'Played in the School Games Federation of India (SGFI) handball competition, showcasing strong passing accuracy, court stamina, and sportsmanlike conduct on the court.',
  'Inter-Nursery Friendly Cup':
    'Participated in the Inter-Nursery Friendly Cup hosted at Sarsa, applying nursery training drills effectively under match pressure and supporting teammates across every half.',
  'HKN Sarsa Annual Selection Trials':
    'Completed the HKN Sarsa Annual Selection Trials with commendable speed, ball control, and tactical discipline during scrimmages and fitness evaluation rounds.',
};

const POSITIONS = [
  'Gold / 1st Place',
  'Silver / 2nd Place',
  'Bronze / 3rd Place',
  'Best Player',
  'Best Goalkeeper',
  'Top Scorer',
  'Finalist',
  'Certificate of Participation',
];

const LEVELS = ['Nursery Trial', 'School', 'District', 'State', 'National', 'Inter-Club'];

const MIN_WORDS = 12;
const MAX_WORDS = 60;
const countWords = (text = '') => text.trim().split(/\s+/).filter(Boolean).length;

export default function HknSarsaAchievementForm({ onAdd }) {
  const [selectedEvent, setSelectedEvent] = useState('');
  const [customEvent, setCustomEvent] = useState('');
  const [title, setTitle] = useState('');
  const [position, setPosition] = useState('Gold / 1st Place');
  const [level, setLevel] = useState('District');
  const [date, setDate] = useState('');
  const [venue, setVenue] = useState('Sarsa, Kurukshetra');
  const [role, setRole] = useState('');
  const [description, setDescription] = useState('');
  const [proof, setProof] = useState(null);
  const [error, setError] = useState('');

  const words = countWords(description);
  const wordStatus =
    words === 0
      ? { cls: 'hkn-ach-word-idle', msg: `0 / ${MAX_WORDS} words (min ${MIN_WORDS})` }
      : words < MIN_WORDS
      ? { cls: 'hkn-ach-word-warn', msg: `${words} / ${MAX_WORDS} words — add ${MIN_WORDS - words} more` }
      : words > MAX_WORDS
      ? { cls: 'hkn-ach-word-err', msg: `${words} / ${MAX_WORDS} words — trim ${words - MAX_WORDS}` }
      : { cls: 'hkn-ach-word-ok', msg: `${words} / ${MAX_WORDS} words — valid` };

  const handleEventChange = (val) => {
    setSelectedEvent(val);
    if (val !== 'OTHER' && EVENT_PRESETS[val] && !description.trim()) {
      setDescription(EVENT_PRESETS[val]);
    }
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Proof file 5 MB se chhoti honi chahiye.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setProof({
        proofDataUrl: reader.result,
        proofName: file.name,
        proofType: file.type,
      });
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalEvent = selectedEvent === 'OTHER' ? customEvent.trim() : selectedEvent.trim();
    if (!title.trim()) return setError('Achievement title likho (jaise: Gold Medalist ya Best Goalkeeper).');
    if (!finalEvent) return setError('Event / Tournament name select ya enter karo.');
    if (!date) return setError('Event date select karo.');
    if (words < MIN_WORDS || words > MAX_WORDS) {
      return setError(`Description ${MIN_WORDS} se ${MAX_WORDS} words ke beech honi chahiye (abhi ${words} words hain).`);
    }

    const newItem = {
      id: `ach_${Date.now()}`,
      title: title.trim(),
      eventName: finalEvent,
      position,
      level,
      date,
      venue: venue.trim() || 'Sarsa, Kurukshetra',
      role: role.trim(),
      description: description.trim(),
      ...(proof || {}),
    };

    if (typeof onAdd === 'function') onAdd(newItem);

    setSelectedEvent('');
    setCustomEvent('');
    setTitle('');
    setRole('');
    setDate('');
    setDescription('');
    setProof(null);
    setError('');
  };

  return (
    <form className="hkn-ach-form-card" onSubmit={handleSubmit}>
      <div className="hkn-ach-form-head">
        <h3>
          <RiTrophyLine /> Add New Achievement
        </h3>
        <p>Add clean, verified details so your profile credential looks as sharp as your HKN Sarsa ID Card.</p>
      </div>

      <div className="hkn-ach-form-body">
        <div className="hkn-ach-field">
          <label>Achievement Title *</label>
          <input
            type="text"
            placeholder="e.g. Gold Medalist, Best Goalkeeper"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="hkn-ach-field">
          <label>Event / Tournament *</label>
          <select value={selectedEvent} onChange={(e) => handleEventChange(e.target.value)}>
            <option value="">Select HKN Sarsa / Tournament</option>
            {Object.keys(EVENT_PRESETS).map((ev) => (
              <option key={ev} value={ev}>{ev}</option>
            ))}
            <option value="OTHER">Other (Enter manually)</option>
          </select>
        </div>

        {selectedEvent === 'OTHER' && (
          <div className="hkn-ach-field hkn-ach-field-full">
            <label>Custom Event Name *</label>
            <input
              type="text"
              placeholder="Enter official tournament or event name"
              value={customEvent}
              onChange={(e) => setCustomEvent(e.target.value)}
            />
          </div>
        )}

        <div className="hkn-ach-field">
          <label>Position / Honor *</label>
          <select value={position} onChange={(e) => setPosition(e.target.value)}>
            {POSITIONS.map((pos) => (
              <option key={pos} value={pos}>{pos}</option>
            ))}
          </select>
        </div>

        <div className="hkn-ach-field">
          <label>Competition Level *</label>
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            {LEVELS.map((lv) => (
              <option key={lv} value={lv}>{lv}</option>
            ))}
          </select>
        </div>

        <div className="hkn-ach-field">
          <label>Date *</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        <div className="hkn-ach-field">
          <label>Venue / Location</label>
          <input
            type="text"
            placeholder="e.g. Sarsa, Kurukshetra"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
          />
        </div>

        <div className="hkn-ach-field hkn-ach-field-full">
          <label>Court Position / Role (Optional)</label>
          <input
            type="text"
            placeholder="e.g. Left Wing, Center Back, Goalkeeper, Team Captain"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>

        <div className="hkn-ach-field hkn-ach-field-full">
          <label>Achievement Description *</label>
          <textarea
            rows={3}
            placeholder="Briefly highlight your performance, match contribution, or milestone (12–60 words)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="hkn-ach-word-row">
            <span style={{ fontSize: 11.5, color: '#64748b' }}>
              Keep it crisp and factual for a rich credential card look.
            </span>
            <span className={`hkn-ach-word-pill ${wordStatus.cls}`}>{wordStatus.msg}</span>
          </div>
        </div>

        <div className="hkn-ach-field hkn-ach-field-full">
          <label>Certificate / Proof (Optional — Image or PDF, max 5 MB)</label>
          <div className="hkn-ach-upload-box">
            <span style={{ fontSize: 12.5, color: '#334155', display: 'flex', alignItems: 'center', gap: 7 }}>
              <RiUploadCloud2Line size={18} color="#0e4a7b" />
              {proof ? proof.proofName : 'No file selected'}
            </span>
            <label
              style={{
                background: '#061829',
                color: '#ffffff',
                padding: '6px 14px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Choose File
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFile}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>

        {error && <div className="hkn-ach-error">{error}</div>}

        <div className="hkn-ach-submit-row">
          <button type="submit" className="hkn-ach-submit-btn">
            <RiAddLine size={17} /> Save Achievement
          </button>
        </div>
      </div>
    </form>
  );
}
