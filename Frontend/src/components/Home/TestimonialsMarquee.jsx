import React from 'react'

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
          margin: 0 auto 44px;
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
          overflow: hidden;
          padding: 12px 0 20px;
          mask-image: linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%);
          -webkit-mask-image: linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%);
        }
        .hkn-tm-track {
          display: flex;
          width: max-content;
          gap: 24px;
          animation: hkn-tm-scroll 34s linear infinite;
          will-change: transform;
        }
        .hkn-tm-viewport:hover .hkn-tm-track {
          animation-play-state: paused;
        }
        @keyframes hkn-tm-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(-50% - 12px)); }
        }
        .hkn-tm-card {
          flex: 0 0 440px;
          max-width: 85vw;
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
        @media (max-width: 640px) {
          .hkn-tm-section { padding: 56px 0 64px; }
          .hkn-tm-card { flex: 0 0 320px; padding: 22px 24px; min-height: 195px; }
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

      <div className="hkn-tm-viewport">
        <div className="hkn-tm-track">
          {track.map((item, idx) => (
            <article
              key={`${item.name}-${idx}`}
              className={`hkn-tm-card ${item.accent === 'gold' ? 'hkn-tm-card--gold' : ''}`}
            >
              <span className="hkn-tm-quote-mark" aria-hidden="true">“</span>
              <p className="hkn-tm-text">{item.quote}</p>
              <div className="hkn-tm-footer">
                <p className="hkn-tm-name">{item.name}</p>
                <p className="hkn-tm-role">{item.role}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
