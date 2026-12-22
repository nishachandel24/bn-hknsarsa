import { useEffect, useState } from 'react';
import { RiArrowLeftLine, RiArrowRightLine, RiArrowRightUpLine, RiAwardLine, RiCloseLine, RiGroupLine, RiMedalLine, RiTrophyLine } from 'react-icons/ri';

const HIGHLIGHTS = [
  { icon: RiTrophyLine, label: 'State & District Championships' },
  { icon: RiGroupLine, label: 'Daily Free Handball Coaching' },
  { icon: RiAwardLine, label: 'Talent Identification' },
  { icon: RiMedalLine, label: 'Medals & Team Recognition' },
];

export default function HomeMasonryGallery({ images = [] }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i - 1 + images.length) % images.length);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIndex, images.length]);

  if (!Array.isArray(images) || images.length === 0) return null;

  const current = lightboxIndex !== null ? images[lightboxIndex] : null;

  return (
    <div className="hkn-mg-wrap">
      <style>{`
        .hkn-mg-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 0 0 26px;
        }
        .hkn-mg-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 14px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #e2e8f0;
          font-size: 13px;
          font-weight: 500;
        }
        .hkn-mg-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          grid-auto-rows: 240px;
          gap: 14px;
        }
        .hkn-mg-card {
          position: relative;
          margin: 0;
          width: 100%;
          height: 100%;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: #0b192c;
          cursor: pointer;
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.30);
          transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
        }
        /* Flush 4x2 Bento: zero empty holes */
        .hkn-mg-card:nth-child(1) { grid-column: span 2; grid-row: span 1; }
        .hkn-mg-card:nth-child(2) { grid-column: span 1; grid-row: span 1; }
        .hkn-mg-card:nth-child(3) { grid-column: span 1; grid-row: span 2; }
        .hkn-mg-card:nth-child(4) { grid-column: span 1; grid-row: span 1; }
        .hkn-mg-card:nth-child(5) { grid-column: span 1; grid-row: span 1; }
        .hkn-mg-card:nth-child(6) { grid-column: span 1; grid-row: span 1; }
        /* Put the tall trophy photo cleanly in the 2-row right slot */
        .hkn-mg-card:nth-child(3) { grid-column: 4; grid-row: 1 / span 2; }
        .hkn-mg-card:nth-child(5) img { object-position: center 20%; }
        @media (max-width: 960px) {
          .hkn-mg-grid {
            grid-template-columns: repeat(2, 1fr);
            grid-auto-rows: 220px;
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
            grid-auto-rows: 230px;
          }
          .hkn-mg-card:nth-child(1) { grid-column: span 1; }
        }
        .hkn-mg-card:hover {
          transform: translateY(-3px);
          border-color: rgba(255, 255, 255, 0.34);
          box-shadow: 0 18px 38px rgba(0, 0, 0, 0.48);
        }
        .hkn-mg-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 25%;
          display: block;
          transition: transform 0.45s ease;
        }
        .hkn-mg-card:hover img {
          transform: scale(1.05);
        }
        .hkn-mg-cap {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 34px 16px 14px;
          background: linear-gradient(to top, rgba(3, 10, 22, 0.92) 0%, rgba(3, 10, 22, 0.45) 55%, transparent 100%);
          color: #f8fafc;
          font-size: 13.5px;
          font-weight: 600;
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
          border-radius: 4px;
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
        .hkn-lb-sub {
          margin: 4px 0 0;
          color: #cbd5e1;
          font-size: 13px;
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
            <img src={image.src} alt={image.alt || image.label || 'HKN Sarsa moment'} loading="lazy" />
            <figcaption className="hkn-mg-cap">
              <span>{image.label || 'HKN Sarsa'}</span>
              <RiArrowRightUpLine size={17} />
            </figcaption>
          </figure>
        ))}
      </div>

      {current && (
        <div className="hkn-lb-overlay" onClick={() => setLightboxIndex(null)}>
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
            <img className="hkn-lb-img" src={current.src} alt={current.alt || current.label || 'Preview'} />
            <div className="hkn-lb-meta">
              <h3 className="hkn-lb-title">{current.label || 'HKN Sarsa Moment'}</h3>
              <p className="hkn-lb-sub">{current.alt || 'The HKN Sarsa community growing together.'}</p>
            </div>
          </div>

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
