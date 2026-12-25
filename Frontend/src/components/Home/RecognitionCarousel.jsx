import React, { useEffect, useRef, useState } from 'react'

const AUTO_MS = 4500

export default function RecognitionCarousel({ images }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const touchXRef = useRef(null)
  const modalTouchXRef = useRef(null)

  const prev = () => setActive((i) => (i - 1 + images.length) % images.length)
  const next = () => setActive((i) => (i + 1) % images.length)

  useEffect(() => {
    if (paused || lightboxOpen || images.length <= 1) return
    const timer = setInterval(() => {
      setActive((i) => (i + 1) % images.length)
    }, AUTO_MS)
    return () => clearInterval(timer)
  }, [paused, lightboxOpen, images.length])

  useEffect(() => {
    if (!lightboxOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [lightboxOpen])

  if (!images || images.length === 0) return null

  return (
    <div
      className="hkn-rec-carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchXRef.current = e.touches[0].clientX
        setPaused(true)
      }}
      onTouchEnd={(e) => {
        if (touchXRef.current !== null) {
          const dx = e.changedTouches[0].clientX - touchXRef.current
          touchXRef.current = null
          if (dx > 40) prev()
          else if (dx < -40) next()
        }
        setTimeout(() => setPaused(false), 2500)
      }}
    >
      <style>{`
        .hkn-rec-carousel {
          width: 100%;
          max-width: 560px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .hkn-rec-stage {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 4.4;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          box-shadow: 0 18px 42px rgba(11, 34, 61, 0.1);
          overflow: hidden;
          cursor: zoom-in;
          touch-action: pan-y;
        }
        .hkn-rec-slide {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          padding: 12px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transform: translateX(22px) scale(0.985);
          transition: opacity 1.25s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 1.25s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }
        .hkn-rec-slide.is-active {
          opacity: 1;
          transform: translateX(0) scale(1);
          pointer-events: auto;
          z-index: 2;
        }
        .hkn-rec-slide img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          border-radius: 12px;
          display: block;
          user-select: none;
        }
        .hkn-rec-controls {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 0 4px;
        }
        .hkn-rec-dots {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .hkn-rec-dot {
          width: 10px;
          height: 6px !important;
          min-height: 0 !important;
          padding: 0 !important;
          border: none;
          border-radius: 999px;
          background: #cbd5e1;
          cursor: pointer;
          transition: width 0.5s ease, background 0.4s ease;
        }
        .hkn-rec-dot.is-active {
          width: 28px;
          background: #f7d229;
        }
        .hkn-rec-nav {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .hkn-rec-counter {
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          letter-spacing: 0.08em;
        }
        .hkn-rec-counter strong {
          color: #0b223d;
        }
        .hkn-rec-arrow {
          width: 36px;
          height: 36px;
          min-height: 0 !important;
          padding: 0 !important;
          border-radius: 999px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #0b223d;
          font-size: 20px;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }
        .hkn-rec-arrow:hover {
          background: #0b223d;
          color: #f7d229;
          border-color: #0b223d;
        }
        .hkn-rec-lightbox {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(7, 21, 33, 0.92);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          touch-action: pan-y;
        }
        .hkn-rec-lightbox img {
          max-width: min(92vw, 900px);
          max-height: 82vh;
          object-fit: contain;
          border-radius: 14px;
          background: #ffffff;
          padding: 6px;
        }
        .hkn-rec-lb-close {
          position: absolute;
          top: 18px;
          right: 18px;
          width: 42px;
          height: 42px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.25);
          background: rgba(11, 34, 61, 0.85);
          color: #ffffff;
          font-size: 24px;
          cursor: pointer;
        }
        .hkn-rec-lb-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.25);
          background: rgba(11, 34, 61, 0.82);
          color: #ffffff;
          font-size: 26px;
          cursor: pointer;
        }
        .hkn-rec-lb-nav--left { left: 16px; }
        .hkn-rec-lb-nav--right { right: 16px; }
      `}</style>

      <div className="hkn-rec-stage" onClick={() => setLightboxOpen(true)}>
        {images.map((img, idx) => (
          <div
            key={img.alt}
            className={`hkn-rec-slide ${idx === active ? 'is-active' : ''}`}
            aria-hidden={idx !== active}
          >
            <img src={img.src} alt={img.alt} loading="lazy" decoding="async" />
          </div>
        ))}
      </div>

      <div className="hkn-rec-controls">
        <div className="hkn-rec-dots" role="tablist" aria-label="Recognition slides">
          {images.map((img, idx) => (
            <button
              key={img.alt}
              type="button"
              role="tab"
              aria-selected={idx === active}
              aria-label={`Show recognition slide ${idx + 1}`}
              className={`hkn-rec-dot ${idx === active ? 'is-active' : ''}`}
              onClick={() => setActive(idx)}
            />
          ))}
        </div>
        <div className="hkn-rec-nav">
          <span className="hkn-rec-counter">
            <strong>0{active + 1}</strong> / 0{images.length}
          </span>
          <button type="button" className="hkn-rec-arrow" aria-label="Previous recognition image" onClick={prev}>‹</button>
          <button type="button" className="hkn-rec-arrow" aria-label="Next recognition image" onClick={next}>›</button>
        </div>
      </div>

      {lightboxOpen && (
        <div
          className="hkn-rec-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Recognition image preview"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={(e) => { modalTouchXRef.current = e.touches[0].clientX }}
          onTouchEnd={(e) => {
            if (modalTouchXRef.current === null) return
            const dx = e.changedTouches[0].clientX - modalTouchXRef.current
            modalTouchXRef.current = null
            if (dx > 40) prev()
            else if (dx < -40) next()
          }}
        >
          <button type="button" className="hkn-rec-lb-close" aria-label="Close" onClick={() => setLightboxOpen(false)}>×</button>
          <button type="button" className="hkn-rec-lb-nav hkn-rec-lb-nav--left" aria-label="Previous" onClick={(e) => { e.stopPropagation(); prev() }}>‹</button>
          <img src={images[active].src} alt={images[active].alt} onClick={(e) => e.stopPropagation()} />
          <button type="button" className="hkn-rec-lb-nav hkn-rec-lb-nav--right" aria-label="Next" onClick={(e) => { e.stopPropagation(); next() }}>›</button>
        </div>
      )}
    </div>
  )
}
