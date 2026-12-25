import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { RiArrowLeftSLine, RiArrowRightSLine, RiArrowRightUpLine, RiAwardLine } from 'react-icons/ri'
import rajenderImg from '../../assets/HKNSarsa/trainer/rajender-kumar.png'
import sanjayImg from '../../assets/HKNSarsa/trainer/sanjay-kumar.png'

const AUTO_SWIPE_MS = 8500

const coaches = [
  {
    id: 'rajender',
    name: 'Rajender Kumar',
    role: 'Founder & Coach',
    badge: 'Founder · HKN Sarsa',
    image: rajenderImg,
    bio: [
      'Rajender Kumar, a retired army officer and passionate handball trainer, established the Handball Khel Nursery in Sarsa village to give young talent a place to train, compete, and believe in themselves.',
      'His coaching combines professional discipline with the warmth of a community. Every session is designed to build better athletes and stronger, more confident people.',
    ],
    meta: [
      { label: 'Founder', value: 'HKN Sarsa' },
      { label: 'Focus', value: 'Youth development' },
      { label: 'Location', value: 'Sarsa, Kurukshetra' },
    ],
    ctaLabel: 'Know the trainer',
    ctaTo: '/about',
  },
  {
    id: 'sanjay',
    name: 'Sanjay Kumar',
    role: 'Handball Coach',
    badge: 'Coach · HKN Sarsa',
    image: sanjayImg,
    bio: [
      'Sanjay Kumar supports daily handball training sessions at Handball Khel Nursery Sarsa, helping young players build core fundamentals, fitness, and teamwork on the court.',
      'Together with the coaching team, he works closely with nursery athletes to maintain consistent discipline and tournament readiness.',
    ],
    meta: [
      { label: 'Role', value: 'Coach · HKN Sarsa' },
      { label: 'Focus', value: 'Handball training' },
      { label: 'Location', value: 'Sarsa, Kurukshetra' },
    ],
    ctaLabel: 'Explore training',
    ctaTo: '/training',
  },
]

const CoachCarousel = () => {
  const [active, setActive] = useState(0)
  const touchStartX = useRef(null)

  const prev = () => setActive((i) => (i - 1 + coaches.length) % coaches.length)
  const next = () => setActive((i) => (i + 1) % coaches.length)

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((i) => (i + 1) % coaches.length)
    }, AUTO_SWIPE_MS)
    return () => clearInterval(timer)
  }, [active])

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    if (delta > 50) prev()
    else if (delta < -50) next()
    touchStartX.current = null
  }

  const coach = coaches[active]

  return (
    <section
      className="hkn-coach"
      id="trainer"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <style>{`
        @keyframes hknSealSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes hknCoachSlide {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes hknTabProgress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .hkn-coach {
          position: relative;
          width: 100%;
          padding: 56px max(32px, calc((100% - 1440px) / 2)) 48px;
          background: linear-gradient(125deg, #e6eff8 0%, #f8fbff 48%, #dce8f6 100%);
          border-top: 1px solid #e2e8f0;
          border-bottom: 1px solid #e2e8f0;
          overflow: hidden;
          box-sizing: border-box;
        }
        /* Subtle decorative watermark to fill empty space gracefully */
        .hkn-coach__watermark {
          position: absolute;
          right: max(24px, calc((100% - 1240px) / 2));
          top: 52%;
          transform: translateY(-50%);
          font-size: clamp(7rem, 15vw, 13rem);
          font-weight: 900;
          letter-spacing: 0.04em;
          line-height: 1;
          color: transparent;
          -webkit-text-stroke: 2px rgba(11, 34, 61, 0.06);
          pointer-events: none;
          user-select: none;
          z-index: 0;
        }
        .hkn-coach__top,
        .hkn-coach__stage,
        .hkn-coach__tabs {
          position: relative;
          z-index: 2;
        }
        .hkn-coach__top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 34px;
          flex-wrap: wrap;
        }
        .hkn-coach__eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-size: 0.74rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #0b223d;
          margin: 0 0 8px;
        }
        .hkn-coach__eyebrow span {
          display: inline-block;
          width: 24px;
          height: 2px;
          background: #f7d229;
        }
        .hkn-coach__heading {
          font-size: clamp(2rem, 3.2vw, 2.75rem);
          font-weight: 800;
          line-height: 1.08;
          color: #0b223d;
          margin: 0;
        }
        .hkn-coach__nav {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .hkn-coach__arrow {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #0b223d;
          font-size: 1.4rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(11, 34, 61, 0.08);
          transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
        }
        .hkn-coach__arrow:hover {
          background: #0b223d;
          color: #f7d229;
          border-color: #0b223d;
          transform: translateY(-1px);
        }
        .hkn-coach__stage {
          display: grid;
          grid-template-columns: minmax(310px, 440px) minmax(0, 1fr);
          gap: 72px;
          align-items: center;
          animation: hknCoachSlide 2.0s ease-in-out;
        }
        .hkn-coach__portrait-wrap {
          position: relative;
          width: 100%;
          max-width: 400px;
          margin: 0 auto;
        }
        .hkn-coach__arch {
          width: 100%;
          aspect-ratio: 4 / 4.55;
          border-radius: 999px 999px 22px 22px;
          overflow: hidden;
          background: #e2e8f0;
          border: 6px solid #ffffff;
          box-shadow: 0 22px 48px rgba(11, 34, 61, 0.14);
        }
        .hkn-coach__arch img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
          display: block;
        }
        .hkn-coach__seal {
          position: absolute;
          left: -26px;
          bottom: 24px;
          width: 110px;
          height: 110px;
          border-radius: 50%;
          background: #f7d229;
          border: 4px solid #ffffff;
          box-shadow: 0 12px 28px rgba(11, 34, 61, 0.22);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .hkn-coach__seal-ring {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          animation: hknSealSpin 14s linear infinite;
        }
        .hkn-coach__seal-icon {
          position: relative;
          z-index: 2;
          font-size: 1.75rem;
          color: #0b223d;
        }
        .hkn-coach__badge svg { color: #f7d229; }
        .hkn-coach__badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 14px;
          border-radius: 999px;
          background: #0b223d;
          border: 1px solid #10375c;
          color: #ffffff;
          font-size: 0.8rem;
          font-weight: 700;
          margin-bottom: 14px;
        }
        .hkn-coach__name {
          font-size: clamp(2.1rem, 3.6vw, 3.1rem);
          font-weight: 800;
          line-height: 1.08;
          color: #0b223d;
          margin: 0 0 6px;
        }
        .hkn-coach__role {
          font-size: 1.02rem;
          font-weight: 700;
          color: #10375c;
          margin: 0 0 18px;
        }
        .hkn-coach__bio p {
          font-size: 0.98rem;
          line-height: 1.7;
          color: #334155;
          margin: 0 0 12px;
          max-width: 640px;
        }
        .hkn-coach__meta {
          display: grid;
          grid-template-columns: repeat(3, minmax(120px, max-content));
          gap: 28px 36px;
          margin: 22px 0 24px;
          padding-top: 18px;
          border-top: 1px solid rgba(11, 34, 61, 0.12);
        }
        .hkn-coach__meta small {
          display: block;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #64748b;
          margin-bottom: 3px;
        }
        .hkn-coach__meta strong {
          font-size: 0.95rem;
          color: #0b223d;
        }
        .hkn-coach a.hkn-coach__cta {
          display: inline-flex !important;
          align-items: center !important;
          gap: 8px !important;
          padding: 13px 26px !important;
          border-radius: 999px !important;
          background: #0b223d !important;
          color: #ffffff !important;
          font-size: 0.82rem !important;
          font-weight: 800 !important;
          letter-spacing: 0.06em !important;
          text-transform: uppercase !important;
          text-decoration: none !important;
          box-shadow: 0 10px 22px rgba(11, 34, 61, 0.18) !important;
          transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease !important;
        }
        .hkn-coach a.hkn-coach__cta svg {
          color: #f7d229 !important;
          font-size: 1rem !important;
          transition: color 0.2s ease !important;
        }
        .hkn-coach a.hkn-coach__cta:hover {
          background: #f7d229 !important;
          color: #0b223d !important;
          transform: translateY(-1px) !important;
        }
        .hkn-coach a.hkn-coach__cta:hover svg {
          color: #0b223d !important;
        }
        .hkn-coach__tabs {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-top: 38px;
          padding-top: 22px;
          border-top: 1px solid rgba(11, 34, 61, 0.10);
          flex-wrap: wrap;
        }
        .hkn-coach__tab {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          min-width: 270px;
          padding: 11px 20px 12px 11px;
          border-radius: 14px;
          border: 1px solid rgba(11, 34, 61, 0.08);
          background: rgba(255, 255, 255, 0.55);
          cursor: pointer;
          text-align: left;
          position: relative;
          overflow: hidden;
          transition: background 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .hkn-coach__tab img {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          object-fit: cover;
          object-position: center top;
          border: 2px solid #e2e8f0;
          filter: grayscale(25%);
          transition: filter 0.2s ease, border-color 0.2s ease;
        }
        .hkn-coach__tab strong {
          display: block;
          font-size: 0.92rem;
          color: #334155;
          line-height: 1.2;
        }
        .hkn-coach__tab small {
          display: block;
          font-size: 0.76rem;
          color: #64748b;
          margin-top: 2px;
        }
        .hkn-coach__tab.is-active {
          background: #ffffff;
          border-color: #dce4ee;
          box-shadow: 0 10px 26px rgba(11, 34, 61, 0.09);
        }
        .hkn-coach__tab.is-active img {
          filter: none;
          border-color: #f7d229;
        }
        .hkn-coach__tab.is-active strong {
          color: #0b223d;
        }
        .hkn-coach__progress {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 3px;
          background: #f7d229;
          transform-origin: left center;
          animation: hknTabProgress ${AUTO_SWIPE_MS}ms linear forwards;
        }
        @media (max-width: 900px) {
          .hkn-coach__watermark {
            display: none;
          }
          .hkn-coach__stage {
            grid-template-columns: 1fr;
            gap: 32px;
          }
          .hkn-coach__meta {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .hkn-coach__tab {
            min-width: 0;
            flex: 1 1 200px;
          }
          .hkn-coach__seal {
            left: -8px;
            bottom: 12px;
            width: 92px;
            height: 92px;
          }
        }
      
        .hkn-coach__watermark { display: none !important; }
        .hkn-coach__counter {
          font-size: 0.84rem;
          letter-spacing: 0.08em;
          color: #64748b;
          font-weight: 600;
          margin-right: 6px;
        }
        .hkn-coach__counter strong {
          color: #0b223d;
          font-weight: 800;
        }
        .hkn-coach__info {
          position: relative;
        }
        .hkn-coach__bg-num {
          position: absolute;
          top: -12px;
          right: 0;
          font-size: clamp(5.8rem, 10vw, 9.2rem);
          font-weight: 800;
          line-height: 1;
          color: rgba(16, 55, 92, 0.08);
          -webkit-text-stroke: 2px rgba(11, 34, 61, 0.24);
          letter-spacing: -0.04em;
          pointer-events: none;
          user-select: none;
          animation: hknCoachSlide 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (max-width: 900px) {
          .hkn-coach__bg-num {
            display: none;
          }
        }

      
        /* HKN CoachCarousel Responsive Fix */
        .hkn-coach, .hkn-coach * {
          box-sizing: border-box;
        }
        .hkn-coach {
          overflow-x: hidden !important;
          width: 100% !important;
        }
        .hkn-coach__info,
        .hkn-coach__bio,
        .hkn-coach__name,
        .hkn-coach__meta {
          min-width: 0 !important;
          max-width: 100% !important;
        }
        .hkn-coach__meta {
          display: grid !important;
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          gap: 16px 24px !important;
        }
        @media (max-width: 1220px) {
          .hkn-coach__bg-num {
            display: none !important;
          }
          .hkn-coach__stage {
            grid-template-columns: minmax(250px, 330px) minmax(0, 1fr) !important;
            gap: 32px !important;
          }
          .hkn-coach__arch {
            max-width: 330px !important;
            width: 100% !important;
          }
          .hkn-coach__meta {
            display: flex !important;
            flex-wrap: wrap !important;
            gap: 14px 28px !important;
          }
          .hkn-coach__top,
          .hkn-coach__stage,
          .hkn-coach__tabs {
            padding-left: 24px !important;
            padding-right: 24px !important;
          }
        }
        @media (max-width: 820px) {
          .hkn-coach__stage {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }
          .hkn-coach__arch {
            max-width: 310px !important;
            margin: 0 auto !important;
          }
          .hkn-coach__top,
          .hkn-coach__stage,
          .hkn-coach__tabs {
            padding-left: 18px !important;
            padding-right: 18px !important;
          }
        }
      
        /* HKN Ultra Smooth Coach Transition */
        .hkn-coach__stage {
          animation: hkn-coach-silk 1.15s cubic-bezier(0.22, 1, 0.36, 1) both !important;
          will-change: opacity, transform;
        }
        @keyframes hkn-coach-silk {
          0% {
            opacity: 0;
            transform: translateX(26px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .hkn-coach__deck {
          display: grid;
          position: relative;
        }
        .hkn-coach__deck > .hkn-coach__stage {
          grid-area: 1 / 1;
          animation: none !important;
          opacity: 0;
          transform: translateX(-18px) scale(0.985);
          pointer-events: none;
          z-index: 0;
          transition: opacity 0.95s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 0.95s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity, transform;
        }
        .hkn-coach__deck > .hkn-coach__stage.is-active {
          opacity: 1;
          transform: translateX(0) scale(1);
          pointer-events: auto;
          z-index: 2;
        }
        .hkn-coach__deck > .hkn-coach__stage .hkn-coach__arch img {
          transform: scale(1.04);
          transition: transform 1.15s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hkn-coach__deck > .hkn-coach__stage.is-active .hkn-coach__arch img {
          transform: scale(1);
        }
      `}</style>

      <div className="hkn-coach__top">
        <div>
          <p className="hkn-coach__eyebrow"><span /> Meet the coaches</p>
          <h2 className="hkn-coach__heading">Our Coaching Team</h2>
        </div>
        <div className="hkn-coach__nav">
          <span className="hkn-coach__counter"><strong>0{active + 1}</strong> / 0{coaches.length}</span>
          <button type="button" className="hkn-coach__arrow" onClick={prev} aria-label="Previous coach">
            <RiArrowLeftSLine />
          </button>
          <button type="button" className="hkn-coach__arrow" onClick={next} aria-label="Next coach">
            <RiArrowRightSLine />
          </button>
        </div>
      </div>

      <div className="hkn-coach__deck">
        {coaches.map((c, idx) => {
          const isActive = idx === active
          const pathId = `hknCoachCircle-${c.id}`
          return (
            <div
              className={`hkn-coach__stage ${isActive ? 'is-active' : ''}`}
              key={c.id}
              aria-hidden={!isActive}
            >
              <div className="hkn-coach__portrait-wrap">
                <div className="hkn-coach__arch">
                  <img src={c.image} alt={c.name} />
                </div>
                <div className="hkn-coach__seal" aria-hidden="true">
                  <svg className="hkn-coach__seal-ring" viewBox="0 0 120 120">
                    <defs>
                      <path id={pathId} d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0" />
                    </defs>
                    <text fill="#0b223d" fontSize="10.2" fontWeight="800" letterSpacing="2.4">
                      <textPath href={`#${pathId}`}>
                        • HKN SARSA • HANDBALL COACH •
                      </textPath>
                    </text>
                  </svg>
                  <RiAwardLine className="hkn-coach__seal-icon" />
                </div>
              </div>

              <div className="hkn-coach__info">
                <span className="hkn-coach__bg-num" aria-hidden="true">0{idx + 1}</span>
                <div className="hkn-coach__badge"><RiAwardLine /> {c.badge}</div>
                <h3 className="hkn-coach__name">{c.name}</h3>
                <p className="hkn-coach__role">{c.role}</p>
                <div className="hkn-coach__bio">
                  {c.bio.map((line) => <p key={line}>{line}</p>)}
                </div>
                <div className="hkn-coach__meta">
                  {c.meta.map((item) => (
                    <div key={item.label}>
                      <small>{item.label}</small>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
                <Link to={c.ctaTo} className="hkn-coach__cta" tabIndex={isActive ? 0 : -1}>
                  {c.ctaLabel} <RiArrowRightUpLine />
                </Link>
              </div>
            </div>
          )
        })}
      </div>

      <div className="hkn-coach__tabs" role="tablist" aria-label="Select coach">
        {coaches.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={idx === active}
            className={`hkn-coach__tab ${idx === active ? 'is-active' : ''}`}
            onClick={() => setActive(idx)}
          >
            <img src={item.image} alt={item.name} />
            <span>
              <strong>{item.name}</strong>
              <small>{item.role}</small>
            </span>
            {idx === active && <span key={`${active}-bar`} className="hkn-coach__progress" />}
          </button>
        ))}
      </div>
    </section>
  )
}

export default CoachCarousel
