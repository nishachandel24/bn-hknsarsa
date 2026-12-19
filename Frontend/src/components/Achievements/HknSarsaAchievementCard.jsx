import React, { useState } from 'react';
import {
  RiTrophyLine,
  RiMedalLine,
  RiAwardLine,
  RiCalendarEventLine,
  RiMapPinLine,
  RiUserStarLine,
  RiShieldCheckLine,
  RiExternalLinkLine,
  RiDeleteBinLine,
  RiCloseLine,
} from 'react-icons/ri';
import './hknSarsaAchievementCard.css';

const getHonorStyle = (position = '') => {
  const p = position.toLowerCase();
  if (p.includes('gold') || p.includes('1st') || p.includes('winner') || p.includes('champion')) {
    return { cls: 'hkn-ach-honor-gold', Icon: RiTrophyLine, label: position || 'Gold / 1st Place' };
  }
  if (p.includes('silver') || p.includes('2nd') || p.includes('runner')) {
    return { cls: 'hkn-ach-honor-silver', Icon: RiMedalLine, label: position || 'Silver / 2nd Place' };
  }
  if (p.includes('bronze') || p.includes('3rd')) {
    return { cls: 'hkn-ach-honor-bronze', Icon: RiMedalLine, label: position || 'Bronze / 3rd Place' };
  }
  return { cls: 'hkn-ach-honor-blue', Icon: RiAwardLine, label: position || 'Achievement' };
};

const formatDisplayDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export default function HknSarsaAchievementCard({ item = {}, onDelete, readOnly = false }) {
  const [showProof, setShowProof] = useState(false);

  const title = item.title || item.achievementTitle || item.eventName || item.event || 'Handball Achievement';
  const eventName = item.eventName || item.event || '';
  const position = item.position || item.honor || '';
  const level = item.level || item.category || '';
  const venue = item.venue || item.location || '';
  const role = item.role || item.teamRole || '';
  const dateLabel = formatDisplayDate(item.date || item.achievedAt || item.year);
  const description = item.description || item.summary || '';
  const proofUrl = item.proofDataUrl || item.proofUrl || item.proof || item.certificateUrl || '';
  const proofType = (item.proofType || '').toLowerCase();
  const isPdf = proofType.includes('pdf') || proofUrl.startsWith('data:application/pdf') || proofUrl.toLowerCase().endsWith('.pdf');

  const { cls, Icon, label } = getHonorStyle(position);

  return (
    <>
      <article className="hkn-ach-card">
        <div className="hkn-ach-header">
          <div className="hkn-ach-top-row">
            <span className="hkn-ach-brand">HKN Sarsa</span>
            {position ? (
              <span className={`hkn-ach-honor-pill ${cls}`}>
                <Icon /> {label}
              </span>
            ) : (
              <span className="hkn-ach-honor-pill hkn-ach-honor-blue">
                <RiAwardLine /> Verified Milestone
              </span>
            )}
          </div>

          <div className="hkn-ach-title-row">
            <div className="hkn-ach-emblem">
              <Icon />
            </div>
            <div>
              <h4 className="hkn-ach-title">{title}</h4>
              {eventName && eventName !== title && <p className="hkn-ach-event">{eventName}</p>}
            </div>
          </div>
        </div>

        <div className="hkn-ach-body">
          <div className="hkn-ach-chips">
            {level && <span className="hkn-ach-chip hkn-ach-chip-level">{level}</span>}
            {dateLabel && (
              <span className="hkn-ach-chip">
                <RiCalendarEventLine /> {dateLabel}
              </span>
            )}
            {venue && (
              <span className="hkn-ach-chip">
                <RiMapPinLine /> {venue}
              </span>
            )}
            {role && (
              <span className="hkn-ach-chip">
                <RiUserStarLine /> {role}
              </span>
            )}
          </div>

          {description && <p className="hkn-ach-desc">{description}</p>}
        </div>

        <div className="hkn-ach-footer">
          <span className="hkn-ach-verified">
            <RiShieldCheckLine /> Credential
          </span>

          <div className="hkn-ach-actions">
            {proofUrl && (
              <button
                type="button"
                className="hkn-ach-btn hkn-ach-btn-proof"
                onClick={() => setShowProof(true)}
              >
                <RiExternalLinkLine /> Proof
              </button>
            )}
            {!readOnly && typeof onDelete === 'function' && (
              <button
                type="button"
                className="hkn-ach-btn hkn-ach-btn-delete"
                onClick={() => onDelete(item)}
                title="Delete achievement"
              >
                <RiDeleteBinLine />
              </button>
            )}
          </div>
        </div>
      </article>

      {showProof && proofUrl && (
        <div className="hkn-ach-modal-backdrop" onClick={() => setShowProof(false)}>
          <div className="hkn-ach-modal" onClick={(e) => e.stopPropagation()}>
            <div className="hkn-ach-modal-head">
              <h4>{item.proofName || `${title} — Proof`}</h4>
              <button
                type="button"
                className="hkn-ach-modal-close"
                onClick={() => setShowProof(false)}
                aria-label="Close proof preview"
              >
                <RiCloseLine size={18} />
              </button>
            </div>
            <div className="hkn-ach-modal-body">
              {isPdf ? (
                <iframe src={proofUrl} title="Achievement proof PDF" />
              ) : (
                <img src={proofUrl} alt={title} />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
