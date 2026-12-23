import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { RiArrowLeftSLine, RiArrowRightSLine, RiArrowRightUpLine, RiAwardLine } from 'react-icons/ri'
import rajenderImg from '../../assets/HKNSarsa/trainer/rajender-kumar.png'
import sanjayImg from '../../assets/HKNSarsa/trainer/sanjay-kumar.png'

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
          from { opacity: 0; transform: translateX(28px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .hkn-coach {
          position: relative;
          width: 100%;
          padding: 68px max(24px, calc((100% - 1240px) / 2)) 58px;
          background: linear-gradient(125deg, #f0f9f4 0%, #ffffff 48%, #fef9e7 100%);
          border-top: 1px solid #e2e8f0;
          border-bottom: 1px solid #e2e8f0;
          overflow: hidden;
          box-sizing: border-box;
        }
        .hkn-coach__top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 42px;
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
          grid-template-columns: minmax(280px, 410px) minmax(0, 1fr);
          gap: 64px;
          align-items: center;
          animation: hknCoachSlide 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hkn-coach__portrait-wrap {
          position: relative;
          width: 100%;
          max-width: 390px;
          margin: 0 auto;
        }
        .hkn-coach__arch {
          width: 100%;
          aspect-ratio: 4 / 4.6;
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
        /* Rotating circular yellow/gold seal (HKCA reference style) */
        .hkn-coach__seal {
          position: absolute;
          left: -26px;
          bottom: 24px;
          width: 108px;
          height: 108px;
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
        .hkn-coach__badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 14px;
          border-radius: 999px;
          background: #fef9c3;
          border: 1px solid #f7d229;
          color: #0b223d;
          font-size: 0.8rem;
          font-weight: 700;
          margin-bottom: 14px;
        }
        .hkn-coach__name {
          font-size: clamp(2rem, 3.6vw, 3rem);
          font-weight: 800;
          line-height: 1.08;
          color: #0b223d;
          margin: 0 0 6px;
        }
        .hkn-coach__role {
          font-size: 1rem;
          font-weight: 700;
          color: #10375c;
          margin: 0 0 20px;
        }
        .hkn-coach__bio p {
          font-size: 0.96rem;
          line-height: 1.7;
          color: #334155;
          margin: 0 0 12px;
          max-width: 580px;
        }
        .hkn-coach__meta {
          display: flex;
          gap: 36px;
          margin: 22px 0 24px;
          padding-top: 18px;
          border-top: 1px solid #e2e8f0;
          flex-wrap: wrap;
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
        .hkn-coach__cta {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 999px;
          background: #0b223d;
          color: #ffffff;
          font-size: 0.82rem;
          font-weight: 800;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          text-decoration: none;
          box-shadow: 0 10px 22px rgba(11, 34, 61, 0.16);
          transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
        }
        .hkn-coach__cta:hover {
          background: #f7d229;
          color: #0b223d;
          transform: translateY(-1px);
        }
        /* Bottom swipe tabs */
        .hkn-coach__tabs {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-top: 44px;
          padding-top: 24px;
          border-top: 1px solid rgba(11, 34, 61, 0.10);
          flex-wrap: wrap;
        }
        .hkn-coach__tab {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 10px 18px 10px 10px;
          border-radius: 14px;
          border: 1px solid transparent;
          background: transparent;
          cursor: pointer;
          text-align: left;
          position: relative;
          transition: background 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .hkn-coach__tab img {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          object-fit: cover;
          object-position: center top;
          border: 2px solid #e2e8f0;
          filter: grayscale(30%);
          transition: filter 0.2s ease, border-color 0.2s ease;
        }
        .hkn-coach__tab strong {
          display: block;
          font-size: 0.9rem;
          color: #334155;
          line-height: 1.2;
        }
        .hkn-coach__tab small {
          display: block;
          font-size: 0.75rem;
          color: #64748b;
          margin-top: 2px;
        }
        .hkn-coach__tab.is-active {
          background: #ffffff;
          border-color: #e2e8f0;
          box-shadow: 0 10px 24px rgba(11, 34, 61, 0.08);
        }
        .hkn-coach__tab.is-active img {
          filter: none;
          border-color: #f7d229;
        }
        .hkn-coach__tab.is-active strong {
          color: #0b223d;
        }
        .hkn-coach__tab.is-active::after {
          content: '';
          position: absolute;
          left: 14px;
          right: 14px;
          bottom: 0;
          height: 3px;
          border-radius: 999px;
          background: #f7d229;
        }
        @media (max-width: 900px) {
          .hkn-coach__stage {
            grid-template-columns: 1fr;
            gap: 36px;
          }
          .hkn-coach__seal {
            left: -8px;
            bottom: 12px;
            width: 92px;
            height: 92px;
          }
        }
      `}</style>

      <div className="hkn-coach__top">
        <div>
          <p className="hkn-coach__eyebrow"><span /> Meet the coaches</p>
          <h2 className="hkn-coach__heading">Our Coaching Team</h2>
        </div>
        <div className="hkn-coach__nav">
          <button type="button" className="hkn-coach__arrow" onClick={prev} aria-label="Previous coach">
            <RiArrowLeftSLine />
          </button>
          <button type="button" className="hkn-coach__arrow" onClick={next} aria-label="Next coach">
            <RiArrowRightSLine />
          </button>
        </div>
      </div>

      <div className="hkn-coach__stage" key={coach.id}>
        <div className="hkn-coach__portrait-wrap">
          <div className="hkn-coach__arch">
            <img src={coach.image} alt={coach.name} />
          </div>
          <div className="hkn-coach__seal" aria-hidden="true">
            <svg className="hkn-coach__seal-ring" viewBox="0 0 120 120">
              <defs>
                <path id="hknCoachCircle" d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0" />
              </defs>
              <text fill="#0b223d" fontSize="10.2" fontWeight="800" letterSpacing="2.4">
                <textPath href="#hknCoachCircle">
                  • HKN SARSA • HANDBALL COACH •
                </textPath>
              </text>
            </svg>
            <RiAwardLine className="hkn-coach__seal-icon" />
          </div>
        </div>

        <div className="hkn-coach__info">
          <div className="hkn-coach__badge"><RiAwardLine /> {coach.badge}</div>
          <h3 className="hkn-coach__name">{coach.name}</h3>
          <p className="hkn-coach__role">{coach.role}</p>
          <div className="hkn-coach__bio">
            {coach.bio.map((line) => <p key={line}>{line}</p>)}
          </div>
          <div className="hkn-coach__meta">
            {coach.meta.map((item) => (
              <div key={item.label}>
                <small>{item.label}</small>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
          <Link to={coach.ctaTo} className="hkn-coach__cta">
            {coach.ctaLabel} <RiArrowRightUpLine />
          </Link>
        </div>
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
          </button>
        ))}
      </div>
    </section>
  )
}

export default CoachCarousel
