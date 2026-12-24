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
      .hkn-home {
        background: #f8fafc !important;
        overflow-x: clip;
      }

      /* Shared full-bleed background + crisp 1160px centered content rhythm */
      .hkn-home .hkn-home__stats,
      .hkn-home .hkn-home__story,
      .hkn-home .hkn-home__achievements,
      .hkn-home .hkn-home__training,
      .hkn-home .hkn-home__trainer,
      .hkn-home .hkn-home__feedback,
      .hkn-home .hkn-home__recognition,
      .hkn-home .hkn-home__cta {
        box-sizing: border-box !important;
        padding-left: max(24px, calc((100% - 1160px) / 2)) !important;
        padding-right: max(24px, calc((100% - 1160px) / 2)) !important;
  width: min(88vw, 1380px) !important;
  max-width: 1380px !important;
  margin-left: auto !important;
  margin-right: auto !important;
}

      /* Stats strip — clean bright white band (breaks up dark hero -> light page smoothly!) */
      .hkn-home .hkn-home__stats {
        background: #ffffff !important;
        border-top: 1px solid #e2e8f0 !important;
        border-bottom: 1px solid #e2e8f0 !important;
        padding-top: 28px !important;
        padding-bottom: 28px !important;
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04) !important;
      }
      .hkn-home .hkn-home__stats > div {
        border-color: #e2e8f0 !important;
      }
      .hkn-home .hkn-home__stats strong { color: #0b1f3a !important; }
      .hkn-home .hkn-home__stats strong span { color: #0f4c81 !important; }
      .hkn-home .hkn-home__stats small { color: #475569 !important; }

      /* 01 / Talent grows when people care — clean light */
      .hkn-home .hkn-home__story {
        background: #f8fafc !important;
        padding-top: 64px !important;
        padding-bottom: 64px !important;
        box-shadow: none !important;
        border: none !important;
      }
      .hkn-home .hkn-home__story figure,
      .hkn-home .hkn-home__story .hkn-home__story-media,
      .hkn-home .hkn-home__story .hkn-home__story-image,
      .hkn-home .hkn-home__story .hkn-home__story-frame {
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
      }
      .hkn-home .hkn-home__story figure::before,
      .hkn-home .hkn-home__story figure::after,
      .hkn-home .hkn-home__story .hkn-home__story-media::before,
      .hkn-home .hkn-home__story .hkn-home__story-media::after {
        display: none !important;
      }
      .hkn-home .hkn-home__story img {
        width: 100% !important;
        height: 370px !important;
        object-fit: cover !important;
        border-radius: 20px !important;
        box-shadow: 0 18px 42px rgba(11, 31, 58, 0.14) !important;
        border: 5px solid #ffffff !important;
      }
      .hkn-home .hkn-home__story h2,
      .hkn-home .hkn-home__story h3 { color: #0b1f3a !important; }
      .hkn-home .hkn-home__story p { color: #334155 !important; }
      .hkn-home .hkn-home__story .hkn-home__section-label { color: #0f4c81 !important; }
      .hkn-home .hkn-home__story-signature { color: #0b1f3a !important; font-weight: 700 !important; }

      /* 02 / Gallery — bright, airy, lively showcase (photos pop!) */
      .hkn-home .hkn-home__achievements {
        background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%) !important;
        border-top: 1px solid #e2e8f0 !important;
        border-bottom: 1px solid #e2e8f0 !important;
        padding-top: 64px !important;
        padding-bottom: 64px !important;
      }
      .hkn-home .hkn-home__achievements .hkn-home__section-label {
        color: #0f4c81 !important;
      }
      .hkn-home .hkn-home__achievements h2 {
        color: #0b1f3a !important;
      }
      .hkn-home .hkn-home__achievements h2 em {
        color: #e11d48 !important;
        font-style: normal !important;
      }
      .hkn-home .hkn-home__achievements .hkn-home__section-heading p,
      .hkn-home .hkn-home__gallery-footer p {
        color: #475569 !important;
      }
      .hkn-home .hkn-home__gallery-cta {
        background: #0d2642 !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 999px !important;
        padding: 11px 22px !important;
        font-weight: 700 !important;
        box-shadow: 0 8px 20px rgba(13, 38, 66, 0.18) !important;
      }
      .hkn-home .hkn-home__gallery-cta:hover {
        background: #0f4c81 !important;
      }

      /* 03 / Training — sleek Deep Navy contrast band breaking up the light middle */
      .hkn-home .hkn-home__training {
        background:
          radial-gradient(circle at 85% 20%, rgba(247, 210, 41, 0.10), transparent 36%),
          linear-gradient(135deg, #0b223d 0%, #10375c 100%) !important;
        padding-top: 68px !important;
        padding-bottom: 68px !important;
      }
      .hkn-home .hkn-home__training .hkn-home__section-label { color: #38bdf8 !important; }
      .hkn-home .hkn-home__training h2 { color: #ffffff !important; }
      .hkn-home .hkn-home__training h2 em { color: #f7d229 !important; font-style: normal !important; }
      .hkn-home .hkn-home__training-heading p { color: #cbd5e1 !important; }
      .hkn-home .hkn-home__training-grid > * {
        background: rgba(255, 255, 255, 0.97) !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        border-radius: 16px !important;
        box-shadow: 0 16px 36px rgba(0, 0, 0, 0.24) !important;
        color: #0b1f3a !important;
      }
      .hkn-home .hkn-home__training-grid h3,
      .hkn-home .hkn-home__training-grid strong { color: #0b1f3a !important; }
      .hkn-home .hkn-home__training-grid p,
      .hkn-home .hkn-home__training-grid span { color: #475569 !important; }

      /* 04 / Meet the Coach — Hall-of-Honour inspired warm gradient + arch portrait + gold seal */
      .hkn-home .hkn-home__trainer {
        background: linear-gradient(115deg, #f0fdf4 0%, #ffffff 42%, #fef9c3 100%) !important;
        border-top: 1px solid #e2e8f0 !important;
        border-bottom: 1px solid #e2e8f0 !important;
        padding-top: 72px !important;
        padding-bottom: 72px !important;
      }
      .hkn-home .hkn-home__trainer-image-wrap {
        position: relative !important;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
        width: 100% !important;
        max-width: 440px !important;
        margin: 0 auto !important;
      }
      .hkn-home .hkn-home__trainer-image-wrap::before,
      .hkn-home .hkn-home__trainer-image-wrap::after { display: none !important; }
      .hkn-home .hkn-home__trainer-image-frame {
        border-radius: 999px 999px 18px 18px !important;
        overflow: hidden !important;
        border: 6px solid #ffffff !important;
        box-shadow: 0 22px 48px rgba(11, 31, 58, 0.16) !important;
        aspect-ratio: 3 / 3.45 !important;
        width: 100% !important;
        background: #e2e8f0 !important;
      }
      .hkn-home .hkn-home__trainer-image-frame img {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
        object-position: center top !important;
      }
      .hkn-home .hkn-home__trainer-number {
        position: absolute !important;
        top: auto !important;
        bottom: 14px !important;
        left: -18px !important;
        width: 72px !important;
        height: 72px !important;
        border-radius: 999px !important;
        background: #f7d229 !important;
        color: #071521 !important;
        border: 4px solid #ffffff !important;
        font-size: 16px !important;
        font-weight: 800 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-shadow: 0 10px 24px rgba(11, 31, 58, 0.20) !important;
      }
      .hkn-home .hkn-home__trainer-image-meta {
        display: none !important;
      }
      .hkn-home .hkn-home__trainer .hkn-home__section-label {
        color: #0f4c81 !important;
        font-weight: 700 !important;
      }
      .hkn-home .hkn-home__trainer h2 {
        color: #0b1f3a !important;
        font-size: clamp(30px, 3.2vw, 44px) !important;
        line-height: 1.1 !important;
      }
      .hkn-home .hkn-home__trainer h2 em {
        color: #0f4c81 !important;
        font-style: normal !important;
      }
      .hkn-home .hkn-home__trainer p {
        color: #334155 !important;
        font-size: 15px !important;
        line-height: 1.65 !important;
      }
      .hkn-home .hkn-home__trainer-signature {
        color: #0b1f3a !important;
        font-weight: 700 !important;
      }
      .hkn-home .hkn-home__trainer-link {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
        background: #0d2642 !important;
        color: #ffffff !important;
        padding: 10px 20px !important;
        border-radius: 999px !important;
        font-weight: 700 !important;
        font-size: 13px !important;
        text-decoration: none !important;
      }

      /* 05 / Good words. Real impact. — compact refined testimonials */
      .hkn-home .hkn-home__feedback {
        background: #f1f5f9 !important;
        padding-top: 60px !important;
        padding-bottom: 60px !important;
      }
      .hkn-home .hkn-home__feedback h2 {
        color: #0b1f3a !important;
        font-size: clamp(28px, 3vw, 38px) !important;
        line-height: 1.12 !important;
      }
      .hkn-home .hkn-home__feedback h2 em { color: #0f4c81 !important; font-style: normal !important; }
      .hkn-home .hkn-home__feedback article {
        background: #ffffff !important;
        border: 1px solid #e2e8f0 !important;
        border-left: 4px solid #0f4c81 !important;
        border-top: 1px solid #e2e8f0 !important;
        border-radius: 14px !important;
        padding: 20px 22px !important;
        min-height: 0 !important;
        height: auto !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        gap: 14px !important;
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.05) !important;
        transition: transform 0.22s ease, box-shadow 0.22s ease !important;
      }
      .hkn-home .hkn-home__feedback article:nth-child(even) {
        border-left-color: #f7d229 !important;
      }
      .hkn-home .hkn-home__feedback article:hover {
        transform: translateY(-2px) !important;
        box-shadow: 0 12px 26px rgba(15, 23, 42, 0.09) !important;
      }
      .hkn-home .hkn-home__feedback article p,
      .hkn-home .hkn-home__feedback article blockquote {
        color: #334155 !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
        margin: 0 !important;
      }
      .hkn-home .hkn-home__feedback article strong {
        color: #0b1f3a !important;
        font-size: 14px !important;
      }

      /* 06 / Hard work gets noticed. — CLEAN LIGHT SURFACE (breaks up dark sections!) */
      .hkn-home .hkn-home__recognition {
        background: #ffffff !important;
        border-top: 1px solid #e2e8f0 !important;
        padding-top: 64px !important;
        padding-bottom: 64px !important;
      }
      .hkn-home .hkn-home__recognition .hkn-home__section-label { color: #0f4c81 !important; }
      .hkn-home .hkn-home__recognition h2 {
        color: #0b1f3a !important;
        font-size: clamp(28px, 3vw, 40px) !important;
        line-height: 1.12 !important;
      }
      .hkn-home .hkn-home__recognition h2 em { color: #0f4c81 !important; font-style: normal !important; }
      .hkn-home .hkn-home__recognition p,
      .hkn-home .hkn-home__recognition li {
        color: #334155 !important;
      }
      .hkn-home .hkn-home__recognition {
        background: linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%) !important;
      }
      .hkn-home .hkn-home__recognition > * {
        align-items: center !important;
      }
      .hkn-home .hkn-home__recognition img {
        width: 100% !important;
        min-height: 310px !important;
        max-height: 430px !important;
        height: auto !important;
        object-fit: contain !important;
        background: #ffffff !important;
        padding: 8px !important;
        border-radius: 16px !important;
        border: 1px solid #cbd5e1 !important;
        box-shadow: 0 18px 40px rgba(15, 23, 42, 0.12) !important;
        transition: transform 0.25s ease, box-shadow 0.25s ease !important;
      }
      .hkn-home .hkn-home__recognition img:hover {
        transform: translateY(-3px) scale(1.01) !important;
        box-shadow: 0 24px 48px rgba(15, 23, 42, 0.16) !important;
      }
      @media (min-width: 900px) {
        .hkn-home .hkn-home__recognition {
          grid-template-columns: minmax(300px, 0.85fr) minmax(540px, 1.45fr) !important;
          gap: 44px !important;
        }
      }

      /* Last CTA — EXACT About-page style compact floating navy card on #f8fafc */
      .hkn-home .hkn-home__cta {
        background: linear-gradient(135deg, #0d2642 0%, #10375c 100%) !important;
        width: calc(100% - 48px) !important;
        max-width: 1120px !important;
        margin: 48px auto 56px !important;
        padding: 36px 40px !important;
        border-radius: 22px !important;
        box-shadow: 0 20px 44px rgba(11, 31, 58, 0.16) !important;
        border: 1px solid rgba(255, 255, 255, 0.10) !important;
      }
      .hkn-home .hkn-home__cta h2 {
        color: #ffffff !important;
        font-size: clamp(28px, 3.2vw, 40px) !important;
        line-height: 1.12 !important;
      }
      .hkn-home .hkn-home__cta h2 em,
      .hkn-home .hkn-home__cta h2 span {
        color: #f7d229 !important;
        font-style: normal !important;
      }
      .hkn-home .hkn-home__cta p { color: #cbd5e1 !important; font-size: 14.5px !important; }
      .hkn-home .hkn-home__cta a:first-of-type {
        background: #f7d229 !important;
        color: #071521 !important;
        font-weight: 700 !important;
        border-radius: 999px !important;
      }
      .hkn-home .hkn-home__cta a:last-of-type {
        color: #ffffff !important;
        border-color: rgba(255, 255, 255, 0.45) !important;
      }

      /* Compact Athlete Pathway strip */
      .hkn-hp-pathway {
        background: #f8fafc;
        padding: 56px 24px;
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
        font-size: clamp(24px, 2.8vw, 32px);
        font-weight: 800;
        color: #0b1f3a;
        margin: 0 0 8px;
      }
      .hkn-hp-pathway-sub {
        font-size: 14px;
        color: #475569;
        max-width: 540px;
        margin: 0 auto 36px;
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
        top: 26px;
        left: 10%;
        right: 10%;
        height: 2px;
        background: linear-gradient(90deg, #cbd5e1, #0f4c81, #f7d229);
        z-index: 0;
      }
      @media (max-width: 820px) {
        .hkn-hp-steps { grid-template-columns: repeat(2, 1fr); gap: 22px; }
        .hkn-hp-steps::before { display: none; }
      }
      .hkn-hp-step {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 7px;
      }
      .hkn-hp-circle {
        width: 52px;
        height: 52px;
        border-radius: 999px;
        background: #ffffff;
        border: 2px solid #0f4c81;
        color: #0f4c81;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 6px 16px rgba(15, 76, 129, 0.10);
      }
      .hkn-hp-circle--gold {
        background: #f7d229;
        border-color: #f7d229;
        color: #071521;
      }
      .hkn-hp-step strong { font-size: 14px; font-weight: 700; color: #0b1f3a; }
      .hkn-hp-step span { font-size: 12px; color: #64748b; }
    
      /* Enhanced global Footer polish */
      footer {
        border-top: 2px solid rgba(247, 210, 41, 0.32) !important;
        padding-top: 52px !important;
        padding-bottom: 28px !important;
      }
      footer img {
        width: 88px !important;
        height: 88px !important;
        min-width: 88px !important;
        object-fit: contain !important;
        border-radius: 999px !important;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.42), 0 0 0 3px rgba(247, 210, 41, 0.25) !important;
        margin-bottom: 10px !important;
      }
      footer h3, footer h4 {
        color: #f7d229 !important;
        letter-spacing: 0.10em !important;
        font-size: 11.5px !important;
      }
      footer a {
        transition: color 0.2s ease, transform 0.2s ease !important;
      }
      footer a:hover {
        color: #f7d229 !important;
      }
      /* Keep EXPLORE links compact in 2 balanced columns on desktop */
      @media (min-width: 768px) {
        footer > div:first-child > div:last-child ul,
        footer ul:last-of-type {
          display: grid !important;
          grid-template-columns: repeat(2, minmax(110px, auto)) !important;
          column-gap: 24px !important;
          row-gap: 6px !important;
        }
      }
    

/* === RECOGNITION + WIDE COMPACT CTA FIX === */
.hkn-home__recognition {
  max-width: 1380px !important;
  width: min(94%, 1380px) !important;
  margin: 0 auto !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
  background: #ffffff !important;
}
.hkn-home__recognition-images {
  position: relative !important;
  display: grid !important;
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  gap: 18px !important;
  align-items: stretch !important;
  min-height: auto !important;
}
.hkn-home__recognition-badge {
  position: static !important;
  grid-column: 1 / -1 !important;
  justify-self: start !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
  background: #0b223d !important;
  color: #f7d229 !important;
  padding: 8px 16px !important;
  border-radius: 999px !important;
  box-shadow: 0 6px 18px rgba(11, 34, 61, 0.14) !important;
  font-size: 0.78rem !important;
  letter-spacing: 0.06em !important;
  text-transform: uppercase !important;
  font-weight: 700 !important;
  margin: 0 0 2px !important;
  width: auto !important;
  height: auto !important;
  transform: none !important;
}
.hkn-home__recognition-badge br {
  display: none !important;
}
.hkn-home__recognition-badge span strong {
  margin-left: 4px !important;
  color: #ffffff !important;
}
.hkn-home__recognition-main,
.hkn-home__recognition-float {
  position: static !important;
  inset: auto !important;
  transform: none !important;
  width: 100% !important;
  height: 320px !important;
  min-height: 320px !important;
  max-height: 320px !important;
  object-fit: contain !important;
  background: #ffffff !important;
  padding: 12px !important;
  border-radius: 16px !important;
  border: 1px solid #e2e8f0 !important;
  box-shadow: 0 12px 28px rgba(13, 38, 66, 0.08) !important;
  display: block !important;
}

/* Wide horizontal, compact vertical Deep Navy CTA card */
.hkn-home__cta {
  position: relative !important;
  max-width: 1380px !important;
  width: min(94%, 1380px) !important;
  margin: 24px auto 48px !important;
  padding: 32px 52px !important;
  min-height: auto !important;
  border-radius: 20px !important;
  background: linear-gradient(120deg, #0b223d 0%, #10375c 100%) !important;
  box-shadow: 0 18px 40px rgba(11, 34, 61, 0.16) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 32px !important;
  overflow: hidden !important;
}
.hkn-home__cta-mark {
  display: none !important;
}
.hkn-home__cta > div:not(.hkn-home__cta-actions) {
  max-width: 680px !important;
  width: auto !important;
  margin: 0 !important;
  padding: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  border-radius: 0 !important;
}
.hkn-home__cta h2 {
  font-size: clamp(1.75rem, 2.6vw, 2.3rem) !important;
  line-height: 1.15 !important;
  margin: 6px 0 8px !important;
}
.hkn-home__cta h2 br {
  display: none !important;
}
.hkn-home__cta h2 em {
  margin-left: 8px !important;
}
.hkn-home__cta p:last-child {
  margin: 0 !important;
  font-size: 0.94rem !important;
  line-height: 1.5 !important;
}
.hkn-home__cta-actions {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  gap: 14px !important;
  flex-shrink: 0 !important;
  width: auto !important;
  margin: 0 !important;
  padding: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}
.hkn-home__cta-actions .hkn-home__button--light {
  white-space: nowrap !important;
  padding: 13px 26px !important;
  border-radius: 999px !important;
  font-size: 0.85rem !important;
}
.hkn-home__cta-actions a:not(.hkn-home__button--light) {
  white-space: nowrap !important;
  padding: 12px 22px !important;
  border-radius: 999px !important;
  border: 1px solid rgba(255, 255, 255, 0.35) !important;
  color: #ffffff !important;
  font-size: 0.85rem !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  text-decoration: none !important;
}
.hkn-home__cta-actions a:not(.hkn-home__button--light):hover {
  border-color: #f7d229 !important;
  color: #f7d229 !important;
}
@media (max-width: 900px) {
  .hkn-home__recognition-images {
    grid-template-columns: 1fr !important;
  }
  .hkn-home__cta {
    flex-direction: column !important;
    align-items: flex-start !important;
    padding: 28px 24px !important;
    gap: 20px !important;
  }
  .hkn-home__cta-actions {
    flex-wrap: wrap !important;
  }
}
`}</style>
  );
}
