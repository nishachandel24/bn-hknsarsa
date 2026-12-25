import { useEffect, useRef, useState } from 'react';
import { RiArrowLeftLine, RiArrowRightLine, RiArrowRightUpLine, RiAwardLine, RiCloseLine, RiGroupLine, RiMedalLine, RiTrophyLine } from 'react-icons/ri';

const HIGHLIGHTS = [
  { icon: RiTrophyLine, label: 'State & District Championships' },
  { icon: RiGroupLine, label: 'Daily Free Handball Coaching' },
  { icon: RiAwardLine, label: 'Talent Identification' },
  { icon: RiMedalLine, label: 'Medals & Team Recognition' },
];

export default function HomeMasonryGallery({ images = [] }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const lbStartRef = useRef(null);
  const lbDeltaRef = useRef({ x: 0, y: 0 });
  const lbAxisRef = useRef(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i - 1 + images.length) % images.length);
    };
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
      window.removeEventListener('keydown', onKey);
      lbStartRef.current = null;
      lbDeltaRef.current = { x: 0, y: 0 };
      lbAxisRef.current = null;
      setDragOffset({ x: 0, y: 0 });
      setIsDragging(false);
    };
  }, [lightboxIndex, images.length]);

  if (!Array.isArray(images) || images.length === 0) return null;

  const prevImg = () => setLightboxIndex((i) => (i - 1 + images.length) % images.length);
  const nextImg = () => setLightboxIndex((i) => (i + 1) % images.length);
  const closeLb = () => {
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
    setLightboxIndex(null);
  };

  const handleLbTouchStart = (e) => {
    if (e.target.closest('button')) return;
    const t = e.touches[0];
    lbStartRef.current = { x: t.clientX, y: t.clientY };
    lbDeltaRef.current = { x: 0, y: 0 };
    lbAxisRef.current = null;
    setIsDragging(true);
  };

  const handleLbTouchMove = (e) => {
    if (!lbStartRef.current) return;
    const t = e.touches[0];
    const dx = t.clientX - lbStartRef.current.x;
    const dy = t.clientY - lbStartRef.current.y;
    lbDeltaRef.current = { x: dx, y: dy };
    if (!lbAxisRef.current && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      lbAxisRef.current = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    if (lbAxisRef.current === 'x') setDragOffset({ x: dx, y: 0 });
    else if (lbAxisRef.current === 'y') setDragOffset({ x: 0, y: dy });
  };

  const handleLbTouchEnd = (e) => {
    if (!lbStartRef.current) return;
    const t = e.changedTouches && e.changedTouches[0];
    const dx = t ? t.clientX - lbStartRef.current.x : lbDeltaRef.current.x;
    const dy = t ? t.clientY - lbStartRef.current.y : lbDeltaRef.current.y;
    const axis = lbAxisRef.current || (Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y');
    lbStartRef.current = null;
    lbDeltaRef.current = { x: 0, y: 0 };
    lbAxisRef.current = null;
    setIsDragging(false);
    if (axis === 'x') {
      if (dx < -35) nextImg();
      else if (dx > 35) prevImg();
    } else if (axis === 'y' && Math.abs(dy) > 55) {
      closeLb();
      return;
    }
    setDragOffset({ x: 0, y: 0 });
  };

  const dismissFade = Math.max(0.25, 1 - Math.abs(dragOffset.y) / 260);
  const current = lightboxIndex !== null ? images[lightboxIndex] : null;

  return (
    <div className="hkn-mg-wrap">
      <style>{`
        .hkn-mg-wrap {
          margin-top: 22px;
        }
        .hkn-mg-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 0 0 28px;
        }
        .hkn-mg-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 16px;
          border-radius: 999px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: #0b1f3a;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.01em;
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
          transition: border-color 0.25s ease, background 0.25s ease, transform 0.25s ease;
        }
        .hkn-mg-pill:hover {
          transform: translateY(-1px);
          border-color: rgba(251, 113, 133, 0.45);
          background: rgba(251, 113, 133, 0.10);
        }
        .hkn-mg-pill svg {
          color: #fb7185;
        }
        .hkn-mg-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          grid-auto-rows: 245px;
          gap: 16px;
        }
        .hkn-mg-card {
          position: relative;
          margin: 0;
          width: 100%;
          height: 100%;
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          cursor: pointer;
          box-shadow: 0 12px 28px rgba(15, 23, 42, 0.10);
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .hkn-mg-card::before {
          content: '';
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          background:
            radial-gradient(circle at top right, rgba(251, 113, 133, 0.10), transparent 45%),
            linear-gradient(to bottom, rgba(4, 12, 24, 0.34) 0%, transparent 28%, transparent 52%, rgba(4, 12, 24, 0.90) 100%);
        }
        .hkn-mg-card:nth-child(1) { grid-column: span 2; grid-row: span 1; }
        .hkn-mg-card:nth-child(2) { grid-column: span 1; grid-row: span 1; }
        .hkn-mg-card:nth-child(3) { grid-column: 4; grid-row: 1 / span 2; }
        .hkn-mg-card:nth-child(4) { grid-column: span 1; grid-row: span 1; }
        .hkn-mg-card:nth-child(5) { grid-column: span 1; grid-row: span 1; }
        .hkn-mg-card:nth-child(6) { grid-column: span 1; grid-row: span 1; }
        .hkn-mg-card:nth-child(5) img { object-position: center 20%; }
        @media (max-width: 960px) {
          .hkn-mg-grid {
            grid-template-columns: repeat(2, 1fr);
            grid-auto-rows: 225px;
          }
          .hkn-mg-card:nth-child(1),
          .hkn-mg-card:nth-child(2),
          .hkn-mg-card:nth-child(3),
          .hkn-mg-card:nth-child(4),
          .hkn-mg-card:nth-child(5),
          .hkn-mg-card:nth-child(6) {
            grid-column: span 1;
            grid-row: span 1;
          }
          .hkn-mg-card:nth-child(1) { grid-column: span 2; }
        }
        @media (max-width: 560px) {
          .hkn-mg-grid {
            grid-template-columns: 1fr;
            grid-auto-rows: 235px;
          }
          .hkn-mg-card:nth-child(1) { grid-column: span 1; }
        }
        .hkn-mg-card:hover {
          transform: translateY(-5px);
          border-color: rgba(251, 113, 133, 0.48);
          box-shadow: 0 24px 52px rgba(0, 0, 0, 0.56), 0 0 0 1px rgba(251, 113, 133, 0.22);
        }
        .hkn-mg-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 24%;
          filter: contrast(1.04) saturate(1.08) brightness(1.0);
          display: block;
          transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), filter 0.35s ease;
        }
        .hkn-mg-card:hover img {
          transform: scale(1.07);
          filter: contrast(1.08) saturate(1.14) brightness(1.02);
        }
        .hkn-mg-idx {
          position: absolute;
          top: 12px;
          left: 12px;
          z-index: 2;
          padding: 4px 10px;
          border-radius: 999px;
          background: rgba(5, 13, 25, 0.62);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.18);
          color: #f8fafc;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
        }
        .hkn-mg-view {
          position: absolute;
          top: 12px;
          right: 12px;
          z-index: 2;
          padding: 5px 11px;
          border-radius: 999px;
          background: rgba(251, 113, 133, 0.90);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.04em;
          opacity: 0;
          transform: translateY(-4px);
          transition: opacity 0.25s ease, transform 0.25s ease;
        }
        .hkn-mg-card:hover .hkn-mg-view {
          opacity: 1;
          transform: translateY(0);
        }
        .hkn-mg-cap {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 18px 18px 16px;
          color: #ffffff;
          font-size: 14.5px;
          font-weight: 700;
          letter-spacing: 0.01em;
        }
        .hkn-mg-cap-left {
          display: inline-flex;
          align-items: center;
          gap: 9px;
        }
        .hkn-mg-dot {
          width: 7px;
          height: 7px;
          border-radius: 999px;
          background: #fb7185;
          box-shadow: 0 0 10px rgba(251, 113, 133, 0.85);
          flex-shrink: 0;
        }
        .hkn-mg-cap svg {
          color: #fb7185;
          flex-shrink: 0;
          transition: transform 0.25s ease;
        }
        .hkn-mg-card:hover .hkn-mg-cap svg {
          transform: translate(3px, -3px);
        }
        .hkn-lb-overlay {
          position: fixed;
          inset: 0;
          z-index: 99999;
          background: rgba(7, 17, 30, 0.90);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px 72px;
          touch-action: none;
          overscroll-behavior: contain;
          user-select: none;
        }
        @media (max-width: 640px) {
          .hkn-lb-overlay { padding: 24px 16px; }
        }
        .hkn-lb-btn {
          position: fixed;
          width: 44px;
          height: 44px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.08);
          color: #f8fafc;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s ease, transform 0.2s ease;
        }
        .hkn-lb-btn:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: scale(1.05);
        }
        .hkn-lb-content {
          max-width: min(920px, 82vw);
          width: fit-content;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        .hkn-lb-img {
          max-width: min(920px, 82vw);
          max-height: 74vh;
          width: auto;
          height: auto;
          object-fit: contain;
          border-radius: 6px;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
          display: block;
        }
        .hkn-lb-meta {
          margin-top: 14px;
          text-align: left;
        }
        .hkn-lb-title {
          margin: 0;
          color: #ffffff;
          font-size: 18px;
          font-weight: 700;
          line-height: 1.3;
        }
        .hkn-lb-hint {
          position: fixed;
          bottom: 66px;
          left: 50%;
          transform: translateX(-50%);
          color: rgba(255, 255, 255, 0.72);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          pointer-events: none;
          white-space: nowrap;
        }
        .hkn-lb-sub {
          margin: 4px 0 0;
          color: #cbd5e1;
          font-size: 13px;
        }
      
        /* HKN HomeMasonryGallery Mobile Fix */
        section, [class*="masonry"], [class*="gallery"] {
          box-sizing: border-box;
          max-width: 100%;
          overflow-x: hidden;
        }
        [class*="masonry"] img, [class*="gallery"] img {
          max-width: 100% !important;
          width: 100% !important;
          display: block;
        }
        @media (max-width: 900px) {
          [class*="grid"], [class*="masonry-grid"], [class*="columns"] {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            column-count: 2 !important;
            gap: 12px !important;
            column-gap: 12px !important;
            padding-left: 16px !important;
            padding-right: 16px !important;
          }
        }
        @media (max-width: 560px) {
          [class*="grid"], [class*="masonry-grid"], [class*="columns"] {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            column-count: 2 !important;
            gap: 10px !important;
            column-gap: 10px !important;
            padding-left: 12px !important;
            padding-right: 12px !important;
          }
          [class*="card"], [class*="item"], [class*="tile"] {
            margin-bottom: 10px !important;
            border-radius: 12px !important;
          }
        }
      
        /* HKN Mobile Limit: 2 Photos Only */
        @media (max-width: 640px) {
          .hkn-mg-pill:nth-of-type(n+3),
          .hkn-mg-pill:nth-child(n+3) {
            display: none !important;
          }
        }
      `}</style>

      <div className="hkn-mg-pills">
        {HIGHLIGHTS.map(({ icon: Icon, label }) => (
          <span key={label} className="hkn-mg-pill">
            <Icon size={15} />
            {label}
          </span>
        ))}
      </div>

      <div className="hkn-mg-grid">
        {images.map((image, idx) => (
          <figure
            key={image.src || idx}
            className="hkn-mg-card"
            role="button"
            tabIndex={0}
            onClick={() => setLightboxIndex(idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setLightboxIndex(idx);
              }
            }}
            aria-label={`View full image: ${image.label || 'Gallery photo'}`}
          >
            <span className="hkn-mg-idx">{String(idx + 1).padStart(2, '0')}</span>
            <span className="hkn-mg-view">View ↗</span>
            <img decoding="async" loading="lazy" src={image.src} alt={image.alt || image.label || 'HKN Sarsa moment'} loading="lazy" />
            <figcaption className="hkn-mg-cap">
              <span className="hkn-mg-cap-left">
                <span className="hkn-mg-dot" />
                {image.label || 'HKN Sarsa'}
              </span>
              <RiArrowRightUpLine size={17} />
            </figcaption>
          </figure>
        ))}
      </div>

      {current && (
        <div className="hkn-lb-overlay" style={{ background: `rgba(7, 17, 30, ${0.90 * dismissFade})` }} onClick={closeLb} onTouchStart={handleLbTouchStart} onTouchMove={handleLbTouchMove} onTouchEnd={handleLbTouchEnd} onTouchCancel={handleLbTouchEnd}>
          <button
            type="button"
            className="hkn-lb-btn"
            style={{ top: '24px', right: '24px' }}
            onClick={() => setLightboxIndex(null)}
            aria-label="Close preview"
          >
            <RiCloseLine size={22} />
          </button>

          <button
            type="button"
            className="hkn-lb-btn"
            style={{ left: '20px', top: '50%', transform: 'translateY(-50%)' }}
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex - 1 + images.length) % images.length);
            }}
            aria-label="Previous image"
          >
            <RiArrowLeftLine size={20} />
          </button>

          <div className="hkn-lb-content" onClick={(e) => e.stopPropagation()}>
            <img decoding="async" loading="lazy" className="hkn-lb-img" src={current.src} alt={current.alt || current.label || 'Preview'} draggable={false} style={{ transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`, opacity: dismissFade, transition: isDragging ? "none" : "transform 0.28s ease, opacity 0.28s ease", touchAction: "none" }} />
            <div className="hkn-lb-meta">
              <h3 className="hkn-lb-title">{current.label || 'HKN Sarsa Moment'}</h3>
              <p className="hkn-lb-sub">{current.alt || 'The HKN Sarsa community growing together.'}</p>
            </div>
          </div>

          <span className="hkn-lb-hint">Swipe ↔ to change · ↕ to close</span>
          <button
            type="button"
            className="hkn-lb-btn"
            style={{ right: '20px', top: '50%', transform: 'translateY(-50%)' }}
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex + 1) % images.length);
            }}
            aria-label="Next image"
          >
            <RiArrowRightLine size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
