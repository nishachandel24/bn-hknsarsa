import React, { useEffect, useRef, useState } from 'react'

const AUTO_MS = 4500

export default function RecognitionCarousel({ images }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  const touchXRef = useRef(null)
  const lbRef = useRef(null)
  const lbStartRef = useRef(null)
  const lbDeltaRef = useRef({ x: 0, y: 0 })
  const lbAxisRef = useRef(null)
  const didDragRef = useRef(false)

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
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevBodyOverflow
      document.documentElement.style.overflow = prevHtmlOverflow
      lbStartRef.current = null
      lbDeltaRef.current = { x: 0, y: 0 }
      lbAxisRef.current = null
      setDragOffset({ x: 0, y: 0 })
      setIsDragging(false)
    }
  }, [lightboxOpen])

  if (!images || images.length === 0) return null

  const closeLightbox = () => {
    setDragOffset({ x: 0, y: 0 })
    setIsDragging(false)
    setLightboxOpen(false)
  }

  const handleLbTouchStart = (e) => {
    e.stopPropagation()
    if (e.target.closest('button')) return
    const t = e.touches[0]
    lbStartRef.current = { x: t.clientX, y: t.clientY }
    lbDeltaRef.current = { x: 0, y: 0 }
    lbAxisRef.current = null
    didDragRef.current = false
    setIsDragging(true)
  }

  const handleLbTouchMove = (e) => {
    e.stopPropagation()
    if (!lbStartRef.current) return
    const t = e.touches[0]
    const dx = t.clientX - lbStartRef.current.x
    const dy = t.clientY - lbStartRef.current.y
    lbDeltaRef.current = { x: dx, y: dy }

    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) didDragRef.current = true
    if (!lbAxisRef.current && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      lbAxisRef.current = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'
    }

    if (lbAxisRef.current === 'x') {
      setDragOffset({ x: dx, y: 0 })
    } else if (lbAxisRef.current === 'y') {
      setDragOffset({ x: 0, y: dy })
    }
  }

  const handleLbTouchEnd = (e) => {
    e.stopPropagation()
    if (!lbStartRef.current) return
    const t = e.changedTouches && e.changedTouches[0]
    const dx = t ? t.clientX - lbStartRef.current.x : lbDeltaRef.current.x
    const dy = t ? t.clientY - lbStartRef.current.y : lbDeltaRef.current.y
    const axis = lbAxisRef.current || (Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y')

    lbStartRef.current = null
    lbDeltaRef.current = { x: 0, y: 0 }
    lbAxisRef.current = null
    setIsDragging(false)

    if (axis === 'x') {
      if (dx < -35) next()
      else if (dx > 35) prev()
    } else if (axis === 'y') {
      if (Math.abs(dy) > 55) {
        closeLightbox()
        return
      }
    }
    setDragOffset({ x: 0, y: 0 })
  }

  const dismissFade = Math.max(0.25, 1 - Math.abs(dragOffset.y) / 260)

  return (
    <div
      className="hkn-rec-carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        if (lightboxOpen) return
        touchXRef.current = e.touches[0].clientX
        setPaused(true)
      }}
      onTouchEnd={(e) => {
        if (lightboxOpen) return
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
          touch-action: none;
          overscroll-behavior: contain;
          user-select: none;
        }
        .hkn-rec-lightbox img {
          max-width: min(92vw, 900px);
          max-height: 80vh;
          object-fit: contain;
          border-radius: 14px;
          background: #ffffff;
          padding: 6px;
          touch-action: none;
          will-change: transform, opacity;
        }
        .hkn-rec-lb-hint {
          position: absolute;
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
        .hkn-rec-lb-close {
          position: absolute;
          top: 18px;
          right: 18px;
          width: 42px;
          height: 42px;
          min-height: 0 !important;
          padding: 0 !important;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.25);
          background: rgba(11, 34, 61, 0.85);
          color: #ffffff;
          font-size: 24px;
          cursor: pointer;
          z-index: 3;
        }
        .hkn-rec-lb-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          min-height: 0 !important;
          padding: 0 !important;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.25);
          background: rgba(11, 34, 61, 0.82);
          color: #ffffff;
          font-size: 26px;
          cursor: pointer;
          z-index: 3;
        }
        .hkn-rec-lb-nav--left { left: 16px; }
        .hkn-rec-lb-nav--right { right: 16px; }

        @media (min-width: 769px) {
          html body .hkn-home section.hkn-home__recognition {
            width: min(94%, 1380px) !important;
            max-width: 1380px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 32px !important;
            align-items: stretch !important;
          }
          html body .hkn-home section.hkn-home__recognition .hkn-home__recognition-copy {
            display: grid !important;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr) !important;
            gap: 12px 44px !important;
            align-items: end !important;
            max-width: 100% !important;
          }
          html body .hkn-home section.hkn-home__recognition .hkn-home__recognition-copy > .hkn-home__section-label {
            grid-column: 1 / -1 !important;
          }
          html body .hkn-home section.hkn-home__recognition .hkn-home__recognition-copy > h2 {
            grid-column: 1 / 2 !important;
            margin: 0 !important;
          }
          html body .hkn-home section.hkn-home__recognition .hkn-home__recognition-copy > p {
            grid-column: 2 / 3 !important;
            margin: 0 !important;
          }
          html body .hkn-home section.hkn-home__recognition .hkn-home__recognition-copy > ul {
            grid-column: 1 / -1 !important;
            display: flex !important;
            flex-wrap: wrap !important;
            gap: 10px 28px !important;
            margin: 6px 0 0 !important;
          }
          .hkn-rec-carousel {
            max-width: 100% !important;
            width: 100% !important;
          }
          .hkn-rec-stage {
            aspect-ratio: auto !important;
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            overflow: visible !important;
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 28px !important;
            align-items: stretch !important;
            cursor: default !important;
          }
          .hkn-rec-slide {
            position: relative !important;
            inset: auto !important;
            opacity: 1 !important;
            transform: none !important;
            pointer-events: auto !important;
            padding: 0 !important;
            height: auto !important;
            background: #ffffff !important;
            border: 1px solid #e2e8f0 !important;
            border-radius: 20px !important;
            box-shadow: 0 18px 42px rgba(11, 34, 61, 0.11) !important;
            overflow: hidden !important;
            cursor: zoom-in !important;
            transition: transform 0.25s ease, box-shadow 0.25s ease !important;
          }
          .hkn-rec-slide img {
            width: 100% !important;
            height: 100% !important;
            object-fit: contain !important;
            display: block !important;
            border-radius: 20px !important;
          }
          .hkn-rec-slide:hover {
            transform: translateY(-4px) !important;
            box-shadow: 0 24px 50px rgba(11, 34, 61, 0.16) !important;
          }
          .hkn-rec-controls {
            display: none !important;
          }
        }
      `}</style>

      <div className="hkn-rec-stage">
        {images.map((img, idx) => (
          <div
            key={img.alt}
            className={`hkn-rec-slide ${idx === active ? 'is-active' : ''}`}
            aria-hidden={idx !== active}
            onClick={() => { setActive(idx); setLightboxOpen(true) }}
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
          ref={lbRef}
          className="hkn-rec-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Recognition image preview"
          style={{ background: `rgba(7, 21, 33, ${0.92 * dismissFade})` }}
          onClick={() => { if (didDragRef.current) { didDragRef.current = false; return } closeLightbox() }}
          onTouchStart={handleLbTouchStart}
          onTouchMove={handleLbTouchMove}
          onTouchEnd={handleLbTouchEnd}
          onTouchCancel={handleLbTouchEnd}
        >
          <button type="button" className="hkn-rec-lb-close" aria-label="Close" onClick={closeLightbox}>×</button>
          <button type="button" className="hkn-rec-lb-nav hkn-rec-lb-nav--left" aria-label="Previous" onClick={(e) => { e.stopPropagation(); prev() }}>‹</button>
          <img
            src={images[active].src}
            alt={images[active].alt}
            draggable={false}
            onClick={(e) => e.stopPropagation()}
            style={{
              transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`,
              opacity: dismissFade,
              transition: isDragging ? 'none' : 'transform 0.28s ease, opacity 0.28s ease',
            }}
          />
          <button type="button" className="hkn-rec-lb-nav hkn-rec-lb-nav--right" aria-label="Next" onClick={(e) => { e.stopPropagation(); next() }}>›</button>
          <span className="hkn-rec-lb-hint">Swipe ↔ to change · ↕ to close</span>
        </div>
      )}
    </div>
  )
}
