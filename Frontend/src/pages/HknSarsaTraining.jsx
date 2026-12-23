import HknSarsaFooter from '../components/layout/HknSarsaFooter'
import HknSarsaHeader from '../components/layout/HknSarsaHeader'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa'
import { FaThreads, FaXTwitter } from 'react-icons/fa6'
import {
  RiArrowRightUpLine,
  RiBookOpenLine,
  RiCheckLine,
  RiCloseLine,
  RiHeartPulseLine,
  RiMapPin2Line,
  RiMenu3Line,
  RiShieldCheckLine,
  RiSunLine,
  RiTeamLine,
  RiTimeLine,
  RiTrophyLine,
} from 'react-icons/ri'
import logo from '../assets/HKNSarsa/brand/logo.png'
import trainingOne from '../assets/HKNSarsa/training/training-01.jpeg'
import trainingTwo from '../assets/HKNSarsa/training/training-02.jpeg'
import trainingThree from '../assets/HKNSarsa/training/training-03.jpeg'
import './hknSarsaHome.css'
import './hknSarsaTraining.css'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Meet the coach', to: '/#trainer' },
  { label: 'Events & trials', to: '/events' },
  { label: 'Training & routine', to: '/training' },
  { label: 'Contact', to: '/contact' },
  { label: 'Registration', to: '/register' },
]

const routine = [
  {
    time: '05:30 AM – 07:30 AM',
    title: 'Morning physical conditioning',
    icon: RiSunLine,
    points: ['Warm-up, dynamic stretching, and military-style discipline roll call.', 'Sprint intervals, agility ladder footwork, stamina runs, and core strength.', 'Athletics and wrestling-inspired work for balance, grip strength, and injury prevention.'],
  },
  {
    time: '08:00 AM – 03:30 PM',
    title: 'Own school hours (no HKN classes)',
    icon: RiBookOpenLine,
    points: ['HKN Sarsa is strictly a sports training facility and does not offer academic schooling.', 'Athletes attend their own separate schools during daytime hours.', 'No nursery sessions run during school hours; court training resumes at 04:30 PM.'],
  },
  {
    time: '04:30 PM – 06:30 PM',
    title: 'Evening court & tactical training',
    icon: RiHeartPulseLine,
    points: ['Passing accuracy, jump-shot mechanics, and goalkeeper reflexes.', 'Team formations, offensive and defensive transitions, and full-court matches.', 'Cool-down stretches and daily feedback from Coach Rajender Kumar.'],
  },
  {
    time: 'Saturdays · 04:30 PM',
    title: 'Open match simulations',
    icon: RiTrophyLine,
    points: ['High-intensity inter-squad scrimmages.', 'Open trial matches against visiting players.', 'A practical chance to test skills, teamwork, and match confidence.'],
  },
]

const supportItems = [
  { title: '100% free professional coaching', text: 'Zero tuition or training fees, so financial limits never stop talented youth.', icon: RiHeartPulseLine },
  { title: 'Army-grade mentorship', text: 'Punctuality, mental toughness, respect, and teamwork under Coach Rajender Kumar.', icon: RiShieldCheckLine },
  { title: 'Court & training equipment', text: 'Handball courts, match balls, goalposts, agility cones, and conditioning gear during sessions.', icon: RiTeamLine },
  { title: 'Tournament & trial pathway', text: 'Preparation for Haryana Khel Nursery trials, SGFI school games, and district/state championships.', icon: RiTrophyLine },
  { title: 'What players bring', text: 'Personal sports shoes, comfortable athletic wear, a water bottle, and consistent attendance.', icon: RiCheckLine },
]

const HknSarsaTraining = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="hkn-home hkn-training-page">
      {/* HKN_TRAINING_THEME_START */}
      <style>{`
        .hkn-training-page {
          background: #ffffff !important;
          color: #0f172a !important;
        }
        .hkn-training-page .hkn-training__container {
          max-width: 1280px !important;
          width: min(94%, 1280px) !important;
          margin: 0 auto !important;
          padding-left: 0 !important;
          padding-right: 0 !important;
        }

        /* 01 / HERO */
        .hkn-training-page .hkn-training__hero {
          background: linear-gradient(135deg, #08182b 0%, #0d2642 58%, #10375c 100%) !important;
          padding: 64px 0 68px !important;
          border-bottom: 2px solid rgba(247, 210, 41, 0.28) !important;
        }
        .hkn-training-page .hkn-training__hero-inner {
          max-width: 1280px !important;
          width: min(94%, 1280px) !important;
          margin: 0 auto !important;
          gap: 48px !important;
        }
        .hkn-training-page .hkn-training__hero .hkn-home__eyebrow {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__hero .hkn-home__eyebrow span {
          background: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__hero h1 em {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__hero-actions .hkn-home__button--bright {
          background: #f7d229 !important;
          color: #0b223d !important;
          border-radius: 999px !important;
          box-shadow: 0 10px 24px rgba(247, 210, 41, 0.24) !important;
        }
        .hkn-training-page .hkn-training__hero-actions .hkn-home__text-link {
          color: #e2e8f0 !important;
        }
        .hkn-training-page .hkn-training__hero-actions .hkn-home__text-link:hover {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__hero-note {
          border-top-color: rgba(255, 255, 255, 0.14) !important;
        }
        .hkn-training-page .hkn-training__hero-note svg {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__hero-art {
          box-shadow: 0 18px 44px rgba(0, 0, 0, 0.32) !important;
          border-radius: 18px !important;
          border: 1px solid rgba(255, 255, 255, 0.14) !important;
        }
        .hkn-training-page .hkn-training__hero-art::after,
        .hkn-training-page .hkn-training__hero-art::before {
          display: none !important;
        }
        .hkn-training-page .hkn-training__hero-art img {
          border-radius: 18px !important;
        }
        .hkn-training-page .hkn-training__hero-art span strong {
          color: #f7d229 !important;
        }

        /* 02 / WHO CAN JOIN (Light band) */
        .hkn-training-page .hkn-training__join {
          padding: 72px 0 !important;
          background: #ffffff !important;
          gap: 48px !important;
        }
        .hkn-training-page .hkn-home__eyebrow--dark {
          color: #0b223d !important;
        }
        .hkn-training-page .hkn-home__eyebrow--dark span {
          background: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__join-copy h2 em {
          color: #10375c !important;
        }
        .hkn-training-page .hkn-training__join-copy > p {
          color: #475569 !important;
        }
        .hkn-training-page .hkn-training__equal svg {
          background: #0b223d !important;
          color: #f7d229 !important;
          padding: 9px !important;
          width: 38px !important;
          height: 38px !important;
          border-radius: 10px !important;
          flex-shrink: 0 !important;
        }
        .hkn-training-page .hkn-training__equal strong {
          color: #0b223d !important;
        }
        .hkn-training-page .hkn-training__equal small {
          color: #475569 !important;
        }
        .hkn-training-page .hkn-training__eligibility {
          background: #f8fafc !important;
          border: 1px solid #e2e8f0 !important;
          border-left: 3px solid #10375c !important;
          border-radius: 12px !important;
        }
        .hkn-training-page .hkn-training__eligibility svg {
          color: #10375c !important;
        }
        .hkn-training-page .hkn-training__eligibility strong {
          color: #0b223d !important;
        }
        .hkn-training-page .hkn-training__eligibility small {
          color: #334155 !important;
        }
        .hkn-training-page .hkn-training__level {
          border-radius: 18px !important;
          box-shadow: 0 14px 32px rgba(11, 34, 61, 0.14) !important;
          border: 1px solid rgba(11, 34, 61, 0.08) !important;
          overflow: hidden !important;
        }
        .hkn-training-page .hkn-training__level--beginner {
          background: linear-gradient(160deg, #0b223d 0%, #10375c 100%) !important;
        }
        .hkn-training-page .hkn-training__level--junior {
          background: linear-gradient(160deg, #10375c 0%, #1b568c 100%) !important;
        }
        .hkn-training-page .hkn-training__level > span {
          border-color: rgba(247, 210, 41, 0.55) !important;
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__level h3 em {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__level p {
          color: rgba(241, 245, 249, 0.92) !important;
        }

        /* 03 / DAILY SCHEDULE (Deep Navy band + Gold accents) */
        .hkn-training-page .hkn-training__routine {
          background: linear-gradient(180deg, #0b223d 0%, #0d2b4c 100%) !important;
          padding: 72px 0 !important;
          border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
        }
        .hkn-training-page .hkn-training__routine .hkn-home__eyebrow {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__routine .hkn-home__eyebrow span {
          background: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__routine h2 em {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__routine-note {
          background: rgba(255, 255, 255, 0.06) !important;
          border: 1px solid rgba(255, 255, 255, 0.12) !important;
          border-left: 3px solid #f7d229 !important;
          border-radius: 12px !important;
          color: #e2e8f0 !important;
        }
        .hkn-training-page .hkn-training__routine-note svg {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__routine-card {
          background: rgba(255, 255, 255, 0.04) !important;
          border: 1px solid rgba(255, 255, 255, 0.12) !important;
          border-radius: 16px !important;
          transition: transform 0.2s ease, border-color 0.2s ease !important;
        }
        .hkn-training-page .hkn-training__routine-card:hover {
          border-color: rgba(247, 210, 41, 0.45) !important;
          transform: translateY(-2px) !important;
        }
        .hkn-training-page .hkn-training__routine-top span {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__routine-top svg {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__routine-time {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__routine-card ul li svg {
          color: #f7d229 !important;
        }

        /* 04 / WHAT WE PROVIDE (Balanced light band) */
        .hkn-training-page .hkn-training__provide {
          padding: 72px 0 44px !important;
          background: #ffffff !important;
        }
        .hkn-training-page .hkn-training__provide h2 em {
          color: #10375c !important;
        }
        .hkn-training-page .hkn-training__section-heading--light > p {
          color: #475569 !important;
        }
        .hkn-training-page .hkn-training__provide-grid {
          display: grid !important;
          grid-template-columns: repeat(6, minmax(0, 1fr)) !important;
          gap: 20px !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article {
          grid-column: span 2 !important;
          background: #f8fafc !important;
          border: 1px solid #e2e8f0 !important;
          border-top: 3px solid #10375c !important;
          border-radius: 16px !important;
          padding: 26px !important;
          box-shadow: 0 8px 24px rgba(11, 34, 61, 0.05) !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article:nth-child(4),
        .hkn-training-page .hkn-training__provide-grid > article:nth-child(5) {
          grid-column: span 3 !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured {
          background: #0b223d !important;
          border-color: #0b223d !important;
          border-top: 3px solid #f7d229 !important;
          color: #ffffff !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured h3 {
          color: #ffffff !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured p {
          color: #cbd5e1 !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured > span {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured .hkn-training__provide-icon {
          background: rgba(247, 210, 41, 0.16) !important;
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article > span {
          color: #10375c !important;
          font-weight: 800 !important;
        }
        .hkn-training-page .hkn-training__provide-icon {
          background: #e8eef6 !important;
          color: #0b223d !important;
          border-radius: 12px !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article h3 {
          color: #0b223d !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article p {
          color: #475569 !important;
        }

        /* 05 / FLOATING NAVY + GOLD CTA CARD (matches Home & About) */
        .hkn-training-page .hkn-training__cta {
          position: relative !important;
          max-width: 1380px !important;
          width: min(94%, 1380px) !important;
          margin: 24px auto 52px !important;
          padding: 34px 52px !important;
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
        .hkn-training-page .hkn-training__cta-mark {
          display: none !important;
        }
        .hkn-training-page .hkn-training__cta > div:not(.hkn-training__cta-actions) {
          max-width: 680px !important;
        }
        .hkn-training-page .hkn-training__cta .hkn-home__eyebrow {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__cta .hkn-home__eyebrow span {
          background: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__cta h2 {
          font-size: clamp(1.7rem, 2.4vw, 2.2rem) !important;
          line-height: 1.15 !important;
          color: #ffffff !important;
          margin: 6px 0 8px !important;
        }
        .hkn-training-page .hkn-training__cta h2 em {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__cta p:last-child {
          color: #cbd5e1 !important;
          margin: 0 !important;
        }
        .hkn-training-page .hkn-training__cta-actions {
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          gap: 14px !important;
          flex-shrink: 0 !important;
        }
        .hkn-training-page .hkn-training__cta-actions .hkn-home__button--light {
          background: #f7d229 !important;
          color: #0b223d !important;
          white-space: nowrap !important;
          padding: 13px 26px !important;
          border-radius: 999px !important;
          font-size: 0.84rem !important;
          font-weight: 800 !important;
        }
        .hkn-training-page .hkn-training__cta-actions a:not(.hkn-home__button--light) {
          white-space: nowrap !important;
          padding: 12px 22px !important;
          border-radius: 999px !important;
          border: 1px solid rgba(255, 255, 255, 0.35) !important;
          color: #ffffff !important;
          font-size: 0.84rem !important;
          display: inline-flex !important;
          align-items: center !important;
          gap: 6px !important;
          text-decoration: none !important;
        }
        .hkn-training-page .hkn-training__cta-actions a:not(.hkn-home__button--light):hover {
          border-color: #f7d229 !important;
          color: #f7d229 !important;
        }

        @media (max-width: 960px) {
          .hkn-training-page .hkn-training__provide-grid {
            grid-template-columns: 1fr !important;
          }
          .hkn-training-page .hkn-training__provide-grid > article,
          .hkn-training-page .hkn-training__provide-grid > article:nth-child(4),
          .hkn-training-page .hkn-training__provide-grid > article:nth-child(5) {
            grid-column: auto !important;
          }
          .hkn-training-page .hkn-training__cta {
            flex-direction: column !important;
            align-items: flex-start !important;
            padding: 28px 24px !important;
            gap: 20px !important;
          }
          .hkn-training-page .hkn-training__cta-actions {
            flex-wrap: wrap !important;
          }
        }
      `}</style>
      {/* HKN_TRAINING_THEME_END */}
      <HknSarsaHeader />

      <main>
        <section className="hkn-training__hero">
          <div className="hkn-training__hero-inner">
            <div className="hkn-training__hero-copy">
              <p className="hkn-home__eyebrow"><span /> 01 / How we train</p>
              <h1>Discipline built daily,<br /><em>on and off the court.</em></h1>
              <p>Structured morning and evening sessions led by Retired Army Officer Coach Rajender Kumar—designed to turn rural potential into state-level readiness.</p>
              <div className="hkn-training__hero-actions"><Link className="hkn-home__button hkn-home__button--bright" to="/register" reloadDocument>Apply for selection trials <RiArrowRightUpLine /></Link><a className="hkn-home__text-link" href="#routine">See the daily routine <RiArrowRightUpLine /></a></div>
              <div className="hkn-training__hero-note"><RiShieldCheckLine /><span><strong>Free structured coaching</strong><small>For selected nursery athletes aged 8–19</small></span></div>
            </div>
            <div className="hkn-training__hero-art"><img src={trainingThree} alt="HKN Sarsa athletes training together" /><span>Train with purpose.<br /><strong>Grow with discipline.</strong></span></div>
          </div>
        </section>

        <section className="hkn-training__join hkn-training__container" id="who-can-join">
          <div className="hkn-training__join-copy">
            <p className="hkn-home__eyebrow hkn-home__eyebrow--dark"><span /> 02 / Who can join</p>
            <h2>A clear path for<br /><em>every young athlete.</em></h2>
            <p>Boys and girls aged 8 to 19 years from Sarsa, Pehowa, and nearby villages in Kurukshetra can grow through HKN Sarsa’s structured nursery programme.</p>
            <div className="hkn-training__equal"><RiTeamLine /><span><strong>Equal opportunity</strong><small>A safe, disciplined environment where girls and boys are encouraged to excel together.</small></span></div>
            <div className="hkn-training__eligibility"><RiMapPin2Line /><span><strong>Important enrollment information</strong><small>HKN Sarsa is a non-residential, day-boarding academy and does not provide hostel facilities. Official Khel Nursery enrollment and state sports benefits are open to Haryana residents aged 8–19 with a valid Family ID (PPP). Athletes from other states or abroad are welcome for open practice sessions and tournaments by arranging their own stay in Pehowa or Kurukshetra.</small></span></div>
          </div>
          <div className="hkn-training__levels">
            <article className="hkn-training__level hkn-training__level--beginner"><span>01</span><h3>Beginners<br /><em>Ages 8–12</em></h3><p>Footwork, coordination, basic ball handling, and a strong love for fitness.</p><img src={trainingOne} alt="Young players learning handball fundamentals" loading="lazy" /></article>
            <article className="hkn-training__level hkn-training__level--junior"><span>02</span><h3>Sub-juniors &amp; juniors<br /><em>Ages 13–19</em></h3><p>Competitive tactical drills, endurance conditioning, and preparation for SGFI school, district, and state tournaments.</p><img src={trainingTwo} alt="Handball players taking part in a training session" loading="lazy" /></article>
          </div>
        </section>

        <section className="hkn-training__routine" id="routine">
          <div className="hkn-training__container">
            <div className="hkn-training__section-heading"><div><p className="hkn-home__eyebrow"><span /> 03 / Daily schedule</p><h2>Small habits.<br /><em>Serious progress.</em></h2></div><p>A player’s routine balances physical preparation, school studies, tactical learning, and the discipline to show up consistently.</p></div>
            <div className="hkn-training__routine-note"><RiTimeLine /><p><strong>For enrolled / selected nursery athletes only.</strong> Morning and evening training has a minimum expectation of 22 days each month. HKN Sarsa is strictly a sports training facility and does not offer academic schooling.</p></div>
            <div className="hkn-training__routine-grid">{routine.map((item, index) => { const Icon = item.icon; return <article className="hkn-training__routine-card" key={item.title}><div className="hkn-training__routine-top"><span>0{index + 1}</span><Icon /></div><p className="hkn-training__routine-time">{item.time}</p><h3>{item.title}</h3><ul>{item.points.map((point) => <li key={point}><RiCheckLine />{point}</li>)}</ul></article> })}</div>
          </div>
        </section>

        <section className="hkn-training__provide hkn-training__container" id="what-we-provide">
          <div className="hkn-training__section-heading hkn-training__section-heading--light"><div><p className="hkn-home__eyebrow hkn-home__eyebrow--dark"><span /> 04 / What we provide</p><h2>Training that<br /><em>opens doors.</em></h2></div><p>From the first warm-up to the next tournament, HKN Sarsa gives players the support and structure to keep moving forward.</p></div>
          <div className="hkn-training__provide-grid">{supportItems.map((item, index) => { const Icon = item.icon; return <article key={item.title} className={index === 0 ? 'is-featured' : ''}><div className="hkn-training__provide-icon"><Icon /></div><span>0{index + 1}</span><h3>{item.title}</h3><p>{item.text}</p></article> })}</div>
        </section>

        <section className="hkn-training__cta" id="contact"><div className="hkn-training__cta-mark">HKN</div><div><p className="hkn-home__eyebrow"><span /> Your place on the team</p><h2>Think you have the<br /><em>discipline to train with us?</em></h2><p>Check upcoming open selection trial dates or register your details to step onto the court.</p></div><div className="hkn-training__cta-actions"><Link className="hkn-home__button hkn-home__button--light" to="/register" reloadDocument>Apply for selection trials <RiArrowRightUpLine /></Link><Link to="/events">View upcoming trials <RiArrowRightUpLine /></Link></div></section>
      </main>

      <HknSarsaFooter />
    </div>
  )
}

export default HknSarsaTraining
