import { useEffect, useState } from 'react';
import { RiArrowRightUpLine, RiAwardLine, RiGroupLine, RiMedalLine, RiTrophyLine } from 'react-icons/ri';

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
          letter-spacing: 0.01em;
        }
        .hkn-mg-grid {
          column-count: 3;
          column-gap: 18px;
        }
        @media (max-width: 960px) {
          .hkn-mg-grid { column-count: 2; column-gap: 14px; }
        }
        @media (max-width: 560px) {
          .hkn-mg-grid { column-count: 1; }
        }
        .hkn-mg-card {
          position: relative;
          break-inside: avoid;
          margin: 0 0 18px;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: #0b192c;
          cursor: pointer;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.34);
          transition: transform 0.32s ease, border-color 0.32s ease, box-shadow 0.32s ease;
        }
        .hkn-mg-card:hover {
          transform: translateY(-4px);
          border-color: rgba(255, 255, 255, 0.34);
          box-shadow: 0 22px 46px rgba(0, 0, 0, 0.52);
        }
        .hkn-mg-card img {
          width: 100%;
          height: auto;
          display: block;
          transition: transform 0.48s ease;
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

      {lightboxIndex !== null && images[lightboxIndex] && (
        <div
          onClick={() => setLightboxIndex(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 99999,
            background: 'rgba(3, 10, 22, 0.93)', backdropFilter: 'blur(8px)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            padding: '24px'
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close image preview"
            style={{
              position: 'fixed', top: '20px', right: '24px', width: '44px', height: '44px',
              borderRadius: '999px', border: '1px solid rgba(255,255,255,0.25)',
              background: 'rgba(15,23,42,0.88)', color: '#fff', fontSize: '26px',
              lineHeight: 1, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          >
            ×
          </button>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + images.length) % images.length); }}
            aria-label="Previous image"
            style={{
              position: 'fixed', left: '16px', top: '50%', transform: 'translateY(-50%)',
              width: '46px', height: '46px', borderRadius: '999px',
              border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(15,23,42,0.88)',
              color: '#fff', fontSize: '28px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          >
            ‹
          </button>

          <img
            src={images[lightboxIndex].src}
            alt={images[lightboxIndex].alt || images[lightboxIndex].label || 'Preview'}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '90vw', maxHeight: '78vh', objectFit: 'contain',
              borderRadius: '16px', boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
              border: '1px solid rgba(255,255,255,0.16)'
            }}
          />

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % images.length); }}
            aria-label="Next image"
            style={{
              position: 'fixed', right: '16px', top: '50%', transform: 'translateY(-50%)',
              width: '46px', height: '46px', borderRadius: '999px',
              border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(15,23,42,0.88)',
              color: '#fff', fontSize: '28px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          >
            ›
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              marginTop: '16px', textAlign: 'center', color: '#f1f5f9',
              display: 'flex', alignItems: 'center', gap: '12px', fontSize: '15px', fontWeight: 600
            }}
          >
            <span>{images[lightboxIndex].label}</span>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>
              {lightboxIndex + 1} / {images.length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
