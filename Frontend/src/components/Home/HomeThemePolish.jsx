import { RiAwardLine, RiGroupLine, RiMapPinLine, RiRunLine, RiTrophyLine } from 'react-icons/ri';

const PATHWAY_STEPS = [
  { icon: RiRunLine, title: 'Join Nursery', sub: 'Free daily handball training' },
  { icon: RiGroupLine, title: 'Daily Practice', sub: 'Discipline & team drills' },
  { icon: RiMapPinLine, title: 'District Trials', sub: 'Represent Kurukshetra' },
  { icon: RiTrophyLine, title: 'State Level', sub: 'Haryana championships' },
  { icon: RiAwardLine, title: 'National Stage', sub: 'Compete across India' },
];

export function HomePathwayStrip() {
  return (
    <section className="hkn-hp-pathway">
      <div className="hkn-hp-pathway-inner">
        <p className="hkn-hp-eyebrow">Athlete Pathway</p>
        <h2 className="hkn-hp-pathway-title">From village ground to bigger stages</h2>
        <p className="hkn-hp-pathway-sub">
          A clear, structured sports progression at HKN Sarsa — built on consistent daily coaching.
        </p>
        <div className="hkn-hp-steps">
          {PATHWAY_STEPS.map(({ icon: Icon, title, sub }, idx) => (
            <div key={title} className="hkn-hp-step">
              <div className={`hkn-hp-circle${idx === PATHWAY_STEPS.length - 1 ? ' hkn-hp-circle--gold' : ''}`}>
                <Icon size={22} />
              </div>
              <strong>{title}</strong>
              <span>{sub}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomeThemeStyles() {
  return (
    <style>{`
      /* Stats strip — matches About page navy + gold contrast band */
      .hkn-home .hkn-home__stats {
        background: linear-gradient(135deg, #0d2642 0%, #10375c 100%) !important;
        border-top: 1px solid rgba(255, 255, 255, 0.10) !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.10) !important;
      }
      .hkn-home .hkn-home__stats strong {
        color: #ffffff !important;
      }
      .hkn-home .hkn-home__stats strong span {
        color: #f7d229 !important;
      }
      .hkn-home .hkn-home__stats small {
        color: #cbd5e1 !important;
      }

      /* Story section — airy light background like About page */
      .hkn-home .hkn-home__story {
        background: #f8fafc !important;
        color: #0b1f3a !important;
      }
      .hkn-home .hkn-home__story h2,
      .hkn-home .hkn-home__story h3 {
        color: #0b1f3a !important;
      }
      .hkn-home .hkn-home__story p {
        color: #334155 !important;
      }
      .hkn-home .hkn-home__story .hkn-home__section-label {
        color: #0f4c81 !important;
      }
      .hkn-home .hkn-home__story-signature {
        color: #0b1f3a !important;
      }

      /* Gallery keeps rich dark navy showcase band */
      .hkn-home .hkn-home__achievements {
        background: #0b1421 !important;
      }

      /* Training section — clean light surface + crisp white cards */
      .hkn-home .hkn-home__training {
        background: #f8fafc !important;
      }
      .hkn-home .hkn-home__training .hkn-home__section-label {
        color: #0f4c81 !important;
      }
      .hkn-home .hkn-home__training h2 {
        color: #0b1f3a !important;
      }
      .hkn-home .hkn-home__training h2 em {
        color: #0f4c81 !important;
      }
      .hkn-home .hkn-home__training-heading p {
        color: #475569 !important;
      }
      .hkn-home .hkn-home__training-grid > * {
        background: #ffffff !important;
        border: 1px solid #e2e8f0 !important;
        border-radius: 18px !important;
        box-shadow: 0 10px 26px rgba(15, 23, 42, 0.06) !important;
        color: #0b1f3a !important;
        transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
      }
      .hkn-home .hkn-home__training-grid > *:hover {
        transform: translateY(-3px);
        border-color: #38bdf8 !important;
        box-shadow: 0 16px 34px rgba(15, 23, 42, 0.10) !important;
      }

      /* Meet the Coach — warm, light Hall-of-Honour style frame */
      .hkn-home .hkn-home__trainer {
        background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 60%, #fefce8 100%) !important;
        border-top: 1px solid #e2e8f0 !important;
        border-bottom: 1px solid #e2e8f0 !important;
      }
      .hkn-home .hkn-home__trainer .hkn-home__section-label {
        color: #0f4c81 !important;
      }
      .hkn-home .hkn-home__trainer h2,
      .hkn-home .hkn-home__trainer h3 {
        color: #0b1f3a !important;
      }
      .hkn-home .hkn-home__trainer p {
        color: #334155 !important;
      }
      .hkn-home .hkn-home__trainer-image-frame {
        border-radius: 999px 999px 22px 22px !important;
        overflow: hidden !important;
        border: 4px solid #ffffff !important;
        box-shadow: 0 18px 42px rgba(11, 31, 58, 0.14) !important;
      }
      .hkn-home .hkn-home__trainer-image-meta {
        background: #ffffff !important;
        border: 1px solid #e2e8f0 !important;
        box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08) !important;
        border-radius: 14px !important;
        color: #0b1f3a !important;
      }
      .hkn-home .hkn-home__trainer-image-meta span {
        color: #0f4c81 !important;
      }
      .hkn-home .hkn-home__trainer-signature {
        color: #0b1f3a !important;
      }
      .hkn-home .hkn-home__trainer-link {
        color: #0f4c81 !important;
        font-weight: 700 !important;
      }

      /* Feedback — crisp white cards on light surface */
      .hkn-home .hkn-home__feedback {
        background: #f8fafc !important;
      }
      .hkn-home .hkn-home__feedback h2 {
        color: #0b1f3a !important;
      }
      .hkn-home .hkn-home__feedback article {
        background: #ffffff !important;
        border: 1px solid #e2e8f0 !important;
        border-radius: 18px !important;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05) !important;
      }
      .hkn-home .hkn-home__feedback article p,
      .hkn-home .hkn-home__feedback article strong {
        color: #0b1f3a !important;
      }

      /* Recognition band — deep navy contrast */
      .hkn-home .hkn-home__recognition {
        background: linear-gradient(135deg, #0d2642 0%, #10375c 100%) !important;
      }
      .hkn-home .hkn-home__recognition h2,
      .hkn-home .hkn-home__recognition h3 {
        color: #ffffff !important;
      }
      .hkn-home .hkn-home__recognition p {
        color: #cbd5e1 !important;
      }

      /* Bottom CTA card — floating navy card matching About page */
      .hkn-home .hkn-home__cta {
        background: linear-gradient(135deg, #0d2642 0%, #10375c 100%) !important;
        border-top: 1px solid rgba(255, 255, 255, 0.10) !important;
      }
      .hkn-home .hkn-home__cta h2 {
        color: #ffffff !important;
      }
      .hkn-home .hkn-home__cta p {
        color: #cbd5e1 !important;
      }

      /* Compact Athlete Pathway strip */
      .hkn-hp-pathway {
        background: #ffffff;
        padding: 64px 24px;
        border-top: 1px solid #e2e8f0;
        border-bottom: 1px solid #e2e8f0;
      }
      .hkn-hp-pathway-inner {
        max-width: 1120px;
        margin: 0 auto;
        text-align: center;
      }
      .hkn-hp-eyebrow {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: #0f4c81;
        margin: 0 0 8px;
      }
      .hkn-hp-pathway-title {
        font-size: clamp(24px, 3vw, 34px);
        font-weight: 800;
        color: #0b1f3a;
        margin: 0 0 10px;
      }
      .hkn-hp-pathway-sub {
        font-size: 14.5px;
        color: #475569;
        max-width: 560px;
        margin: 0 auto 40px;
      }
      .hkn-hp-steps {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 16px;
        position: relative;
      }
      .hkn-hp-steps::before {
        content: '';
        position: absolute;
        top: 28px;
        left: 10%;
        right: 10%;
        height: 2px;
        background: linear-gradient(90deg, #cbd5e1, #0f4c81, #f7d229);
        z-index: 0;
      }
      @media (max-width: 820px) {
        .hkn-hp-steps { grid-template-columns: repeat(2, 1fr); gap: 24px; }
        .hkn-hp-steps::before { display: none; }
      }
      .hkn-hp-step {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }
      .hkn-hp-circle {
        width: 56px;
        height: 56px;
        border-radius: 999px;
        background: #ffffff;
        border: 2px solid #0f4c81;
        color: #0f4c81;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 6px 18px rgba(15, 76, 129, 0.12);
      }
      .hkn-hp-circle--gold {
        background: #f7d229;
        border-color: #f7d229;
        color: #071521;
      }
      .hkn-hp-step strong {
        font-size: 14.5px;
        font-weight: 700;
        color: #0b1f3a;
      }
      .hkn-hp-step span {
        font-size: 12.5px;
        color: #64748b;
      }
    `}</style>
  );
}
