import React, { useEffect, useRef, useState } from 'react'

const TESTIMONIALS = [
  {
    quote:
      'The Handball Nursery in Sarsa village is a game-changer for young athletes. The coaching is disciplined, structured, and builds real confidence.',
    name: 'Rajet Maan',
    role: 'PARENT',
    accent: 'navy',
  },
  {
    quote:
      "Rajender Kumar's training is a blessing for Sarsa village. The focus on discipline and teamwork is inspiring.",
    name: 'Tanu Kondal',
    role: 'COMMUNITY MEMBER',
    accent: 'gold',
  },
  {
    quote:
      'An amazing initiative that gives children a platform to explore their potential and grow through sport.',
    name: 'Rishika Gupta',
    role: 'PARENT',
    accent: 'navy',
  },
  {
    quote:
      'The combination of expert coaching and motivation helps young players believe in themselves.',
    name: 'Sandeep Thakur',
    role: 'COMMUNITY MEMBER',
    accent: 'gold',
  },
]

export default function TestimonialsMarquee() {
  const track = [...TESTIMONIALS, ...TESTIMONIALS]
  const viewportRef = useRef(null)
  const pausedRef = useRef(false)
  const resumeTimerRef = useRef(null)
  const pointerDraggedRef = useRef(false)
  const touchStartXRef = useRef(null)
  const modalTouchXRef = useRef(null)
  const [activeModalIdx, setActiveModalIdx] = useState(null)

  const pauseTemporarily = (ms = 2600) => {
    pausedRef.current = true
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current)
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false
    }, ms)
  }

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    let rafId
    const speed = 0.55

    const step = () => {
      if (!pausedRef.current && activeModalIdx === null) {
        const half = el.scrollWidth / 2
        if (half > 0) {
          el.scrollLeft += speed
          if (el.scrollLeft >= half) el.scrollLeft -= half
        }
      }
      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(rafId)
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current)
    }
  }, [activeModalIdx])

  useEffect(() => {
    if (activeModalIdx === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveModalIdx(null)
      if (e.key === 'ArrowRight') setActiveModalIdx((i) => (i + 1) % TESTIMONIALS.length)
      if (e.key === 'ArrowLeft') setActiveModalIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [activeModalIdx])

  const openModal = (realIdx) => {
    if (pointerDraggedRef.current) {
      pointerDraggedRef.current = false
      return
    }
    setActiveModalIdx(realIdx)
  }

  const prevCard = () => setActiveModalIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
  const nextCard = () => setActiveModalIdx((i) => (i + 1) % TESTIMONIALS.length)

  return (
    <section className="hkn-tm-section" aria-label="Community testimonials">
      <style>{`
        .hkn-tm-section {
          width: 100%;
          background: #f8fafc;
          padding: 76px 0 84px;
          overflow: hidden;
        }
        .hkn-tm-header {
          max-width: 1320px;
          margin: 0 auto 40px;
          padding: 0 28px;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
          flex-wrap: wrap;
        }
        .hkn-tm-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #10375c;
          margin-bottom: 10px;
        }
        .hkn-tm-eyebrow::before {
          content: '';
          display: inline-block;
          width: 24px;
          height: 2px;
          background: #f7d229;
          border-radius: 2px;
        }
        .hkn-tm-title {
          margin: 0;
          font-size: clamp(2rem, 3.8vw, 3.1rem);
          font-weight: 800;
          line-height: 1.08;
          letter-spacing: -0.025em;
          color: #0b223d;
        }
        .hkn-tm-sub {
          margin: 0;
          max-width: 380px;
          font-size: 15px;
          line-height: 1.6;
          color: #475569;
        }
        .hkn-tm-viewport {
          position: relative;
          width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          padding: 12px 20px 20px;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          cursor: grab;
          touch-action: pan-x pan-y;
        }
        .hkn-tm-viewport::-webkit-scrollbar {
          display: none;
        }
        .hkn-tm-track {
          display: flex;
          width: max-content;
          gap: 22px;
        }
        .hkn-tm-card {
          flex: 0 0 420px;
          max-width: 84vw;
          background: #ffffff;
          border-radius: 20px;
          padding: 28px 30px;
          border: 1px solid #e2e8f0;
          border-left: 5px solid #0b223d;
          box-shadow: 0 12px 30px rgba(11, 34, 61, 0.06);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 210px;
          position: relative;
          text-align: left;
          cursor: pointer;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .hkn-tm-card--gold {
          border-left-color: #f7d229;
        }
        .hkn-tm-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 18px 38px rgba(11, 34, 61, 0.11);
        }
        .hkn-tm-quote-mark {
          position: absolute;
          top: 16px;
          right: 22px;
          font-size: 56px;
          line-height: 1;
          font-family: Georgia, serif;
          color: #e2e8f0;
          user-select: none;
          pointer-events: none;
        }
        .hkn-tm-text {
          margin: 0 0 22px;
          padding-right: 26px;
          font-size: 15.5px;
          line-height: 1.65;
          color: #334155;
        }
        .hkn-tm-footer {
          border-top: 1px solid #e2e8f0;
          padding-top: 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .hkn-tm-name {
          font-size: 15.5px;
          font-weight: 800;
          color: #0b223d;
          margin: 0 0 3px;
        }
        .hkn-tm-role {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #64748b;
          margin: 0;
        }
        .hkn-tm-tap-hint {
          font-size: 11px;
          font-weight: 700;
          color: #10375c;
          background: #eef4fa;
          padding: 4px 9px;
          border-radius: 999px;
        }
        .hkn-tm-lightbox {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(7, 21, 33, 0.88);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          touch-action: pan-y;
        }
        .hkn-tm-modal-card {
          width: min(560px, 100%);
          background: #ffffff;
          border-radius: 24px;
          padding: 36px 32px 28px;
          border-top: 6px solid #f7d229;
          box-shadow: 0 28px 70px rgba(0, 0, 0, 0.35);
          position: relative;
        }
        .hkn-tm-modal-close {
          position: absolute;
          top: 14px;
          right: 16px;
          width: 38px;
          height: 38px;
          border-radius: 999px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          color: #0b223d;
          font-size: 22px;
          line-height: 1;
          cursor: pointer;
        }
        .hkn-tm-modal-quote {
          margin: 14px 0 26px;
          font-size: 1.15rem;
          line-height: 1.7;
          color: #1e293b;
        }
        .hkn-tm-modal-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 22px;
          padding-top: 16px;
          border-top: 1px solid #e2e8f0;
        }
        .hkn-tm-modal-btn {
          width: 40px;
          height: 40px;
          border-radius: 999px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #0b223d;
          font-size: 20px;
          font-weight: 700;
          cursor: pointer;
        }
        .hkn-tm-modal-counter {
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          letter-spacing: 0.08em;
        }
        @media (max-width: 640px) {
          .hkn-tm-section { padding: 52px 0 56px; }
          .hkn-tm-header { margin-bottom: 24px; padding: 0 20px; }
          .hkn-tm-card { flex: 0 0 82vw; padding: 22px 22px; min-height: 195px; }
          .hkn-tm-modal-card { padding: 30px 22px 22px; }
          .hkn-tm-modal-quote { font-size: 1rem; }
        }
      `}</style>

      <div className="hkn-tm-header">
        <div>
          <span className="hkn-tm-eyebrow">From the community</span>
          <h2 className="hkn-tm-title">Good words. Real impact.</h2>
        </div>
        <p className="hkn-tm-sub">
          Parents and community members share what makes HKN Sarsa special for young athletes.
        </p>
      </div>

      <div
        ref={viewportRef}
        className="hkn-tm-viewport"
        onMouseEnter={() => { pausedRef.current = true }}
        onMouseLeave={() => { pausedRef.current = false }}
        onTouchStart={(e) => {
          pointerDraggedRef.current = false
          touchStartXRef.current = e.touches[0].clientX
          pausedRef.current = true
        }}
        onTouchMove={(e) => {
          if (touchStartXRef.current !== null && Math.abs(e.touches[0].clientX - touchStartXRef.current) > 10) {
            pointerDraggedRef.current = true
          }
        }}
        onTouchEnd={() => {
          touchStartXRef.current = null
          pauseTemporarily(2600)
        }}
      >
        <div className="hkn-tm-track">
          {track.map((item, idx) => {
            const realIdx = idx % TESTIMONIALS.length
            return (
              <article
                key={`${item.name}-${idx}`}
                role="button"
                tabIndex={0}
                className={`hkn-tm-card ${item.accent === 'gold' ? 'hkn-tm-card--gold' : ''}`}
                onClick={() => openModal(realIdx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    openModal(realIdx)
                  }
                }}
              >
                <span className="hkn-tm-quote-mark" aria-hidden="true">“</span>
                <p className="hkn-tm-text">{item.quote}</p>
                <div className="hkn-tm-footer">
                  <div>
                    <p className="hkn-tm-name">{item.name}</p>
                    <p className="hkn-tm-role">{item.role}</p>
                  </div>
                  <span className="hkn-tm-tap-hint">View</span>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {activeModalIdx !== null && (
        <div
          className="hkn-tm-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Testimonial preview"
          onClick={() => setActiveModalIdx(null)}
          onTouchStart={(e) => { modalTouchXRef.current = e.touches[0].clientX }}
          onTouchEnd={(e) => {
            if (modalTouchXRef.current === null) return
            const delta = e.changedTouches[0].clientX - modalTouchXRef.current
            modalTouchXRef.current = null
            if (delta > 45) prevCard()
            else if (delta < -45) nextCard()
          }}
        >
          <div className="hkn-tm-modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="hkn-tm-modal-close" aria-label="Close" onClick={() => setActiveModalIdx(null)}>×</button>
            <span className="hkn-tm-eyebrow">Community Voice</span>
            <p className="hkn-tm-modal-quote">“{TESTIMONIALS[activeModalIdx].quote}”</p>
            <p className="hkn-tm-name">{TESTIMONIALS[activeModalIdx].name}</p>
            <p className="hkn-tm-role">{TESTIMONIALS[activeModalIdx].role}</p>
            <div className="hkn-tm-modal-nav">
              <button type="button" className="hkn-tm-modal-btn" aria-label="Previous" onClick={prevCard}>‹</button>
              <span className="hkn-tm-modal-counter">0{activeModalIdx + 1} / 0{TESTIMONIALS.length} · SWIPE</span>
              <button type="button" className="hkn-tm-modal-btn" aria-label="Next" onClick={nextCard}>›</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
