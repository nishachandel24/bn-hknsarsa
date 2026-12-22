import HknSarsaFooter from '../components/layout/HknSarsaFooter'
import HknSarsaHeader from '../components/layout/HknSarsaHeader'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa'
import { FaThreads, FaXTwitter } from 'react-icons/fa6'
import {
  RiArrowRightUpLine,
  RiBuildingLine,
  RiCloseLine,
  RiEarthLine,
  RiHeartPulseLine,
  RiLeafLine,
  RiMapPin2Line,
  RiMenu3Line,
  RiSunLine,
  RiTeamLine,
  RiTrophyLine,
} from 'react-icons/ri'
import logo from '../assets/HKNSarsa/brand/logo.png'
import trainingOne from '../assets/HKNSarsa/training/training-01.jpeg'
import trainingTwo from '../assets/HKNSarsa/training/training-02.jpeg'
import trainingThree from '../assets/HKNSarsa/training/training-03.jpeg'
import achievementOne from '../assets/HKNSarsa/achievements/achievement-01.jpeg'
import achievementTwo from '../assets/HKNSarsa/achievements/achievement-02.jpeg'
import achievementSix from '../assets/HKNSarsa/achievements/achievement-06.jpeg'
import achievementNine from '../assets/HKNSarsa/achievements/achievement-09.jpeg'
import './hknSarsaHome.css'
import './hknSarsaAbout.css'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Meet the coach', href: '/#trainer' },
 { label: 'Events & trials', href: '/events' },
  { label: 'Training & routine', href: '/training' },
  { label: 'Contact', href: '/contact' },
  { label: 'Registration', href: '/register' },
]

const HknSarsaAbout = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="hkn-home hkn-about-page">
      <HknSarsaHeader />

      <main>
        <section className="hkn-about__hero">
          <img src={trainingOne} alt="Young handball players training together" />
          <div className="hkn-about__hero-shade" />
          <div className="hkn-about__hero-copy">
            <p className="hkn-home__eyebrow"><span /> About HKN Sarsa</p>
            <h1>More than a team.<br /><em>A place to grow.</em></h1>
            <p>HKN Sarsa is a grassroots handball nursery where young athletes find coaching, confidence, and a community that believes in them.</p>
            <Link className="hkn-home__button hkn-home__button--bright" to="/register">Be a part today <RiArrowRightUpLine /></Link>
          </div>
          <div className="hkn-about__hero-mark">HKN<br />SARSA</div>
        </section>

        <style>{`
          .hkn-about__impact--clean {
            padding-top: 48px !important;
            padding-bottom: 0 !important;
            background: #0b1421 !important;
          }
          .hkn-about__impact--clean .hkn-about__highlights,
          .hkn-about__impact--clean .hkn-about__proof {
            background: transparent !important;
            padding-top: 0 !important;
            padding-bottom: 42px !important;
          }
          .hkn-about__impact--clean article {
            background: linear-gradient(135deg, rgba(255,255,255,0.07), rgba(255,255,255,0.03)) !important;
            border: 1px solid rgba(255,255,255,0.14) !important;
            border-radius: 18px !important;
            color: #f8fafc !important;
            box-shadow: 0 12px 30px rgba(0,0,0,0.28) !important;
          }
          .hkn-about__impact--clean article svg {
            color: #f7d229 !important;
          }
          .hkn-about__impact--clean article strong {
            color: #ffffff !important;
          }
          .hkn-about__impact--clean article span {
            color: #cbd5e1 !important;
          }
          .hkn-about__impact--clean .hkn-about__stats,
          .hkn-about__impact .hkn-about__stats {
            background: linear-gradient(135deg, #0d2642 0%, #10375c 100%) !important;
            border-top: 1px solid rgba(255,255,255,0.12) !important;
            border-bottom: 1px solid rgba(255,255,255,0.12) !important;
          }
          .hkn-about__impact--clean .hkn-about__stats > *,
          .hkn-about__impact .hkn-about__stats > * {
            border-color: rgba(255,255,255,0.12) !important;
          }
          .hkn-about__impact--clean .hkn-about__stats svg,
          .hkn-about__impact .hkn-about__stats svg {
            color: #38bdf8 !important;
          }
          .hkn-about__impact--clean .hkn-about__stats strong,
          .hkn-about__impact .hkn-about__stats strong {
            color: #ffffff !important;
          }
          .hkn-about__impact--clean .hkn-about__stats strong span,
          .hkn-about__impact .hkn-about__stats strong span {
            color: #f7d229 !important;
          }
        `}</style>
        <section className="hkn-about__impact">
          <div className="hkn-about__container hkn-about__impact-highlights">
            <article><RiLeafLine /><div><strong>Over 30 Years of Experience</strong><span>Building a stronger sporting community</span></div></article>
            <article><RiSunLine /><div><strong>1000+ Successful</strong><span>Players and sporting journeys supported</span></div></article>
          </div>

          <div className="hkn-about__stats">
            <div><RiTeamLine /><strong>5,000<span>+</span></strong><small>Qualified Staff</small></div>
            <div><RiBuildingLine /><strong>700<span>+</span></strong><small>Best Player Team</small></div>
            <div><RiEarthLine /><strong>245<span>+</span></strong><small>Full Day Session</small></div>
            <div><RiTrophyLine /><strong>648<span>+</span></strong><small>International Awards</small></div>
          </div>
        </section>
              <style>{`
          .hkn-about__impact--clean {
            background: #0b1421 !important;
            padding: 44px 0 0 !important;
          }
          .hkn-about__impact--clean article,
          .hkn-about__impact article {
            background: linear-gradient(135deg, rgba(255,255,255,0.07), rgba(255,255,255,0.03)) !important;
            border: 1px solid rgba(255,255,255,0.14) !important;
            border-radius: 16px !important;
            color: #f8fafc !important;
            box-shadow: 0 12px 28px rgba(0,0,0,0.28) !important;
          }
          .hkn-about__impact article svg {
            color: #f7d229 !important;
          }
          .hkn-about__impact article strong {
            color: #ffffff !important;
          }
          .hkn-about__impact article span {
            color: #cbd5e1 !important;
          }
          .hkn-about-clean-strip {
            background: #0b1421;
            padding: 56px 24px 24px;
          }
          .hkn-about-clean-inner {
            max-width: 1120px;
            margin: 0 auto;
          }
          .hkn-about-clean-eyebrow {
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: #38bdf8;
            margin: 0 0 8px;
          }
          .hkn-about-clean-title {
            font-size: clamp(24px, 3vw, 34px);
            font-weight: 800;
            color: #ffffff;
            margin: 0 0 28px;
            line-height: 1.15;
          }
          .hkn-about-clean-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 18px;
          }
          @media (max-width: 860px) {
            .hkn-about-clean-grid { grid-template-columns: 1fr; }
          }
          .hkn-about-clean-card {
            background: rgba(255, 255, 255, 0.045);
            border: 1px solid rgba(255, 255, 255, 0.12);
            border-radius: 16px;
            padding: 24px 22px;
            transition: border-color 0.25s ease, transform 0.25s ease;
          }
          .hkn-about-clean-card:hover {
            border-color: rgba(247, 210, 41, 0.45);
            transform: translateY(-2px);
          }
          .hkn-about-clean-card h3 {
            margin: 0 0 8px;
            color: #f8fafc;
            font-size: 17px;
            font-weight: 700;
          }
          .hkn-about-clean-card p {
            margin: 0;
            color: #cbd5e1;
            font-size: 14px;
            line-height: 1.55;
          }
          .hkn-about-clean-cta {
            max-width: 1120px;
            margin: 40px auto 56px;
            padding: 28px 32px;
            border-radius: 20px;
            background: linear-gradient(135deg, #0d2642 0%, #10375c 100%);
            border: 1px solid rgba(255, 255, 255, 0.14);
            display: flex;
            flex-wrap: wrap;
            gap: 18px;
            align-items: center;
            justify-content: space-between;
          }
          .hkn-about-clean-cta h3 {
            margin: 0 0 4px;
            font-size: 22px;
            font-weight: 800;
            color: #fff;
          }
          .hkn-about-clean-cta p {
            margin: 0;
            color: #cbd5e1;
            font-size: 14px;
          }
          .hkn-about-cta-btns {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
          }
          .hkn-btn-gold {
            background: #f7d229;
            color: #071521;
            padding: 11px 22px;
            border-radius: 999px;
            font-size: 14px;
            font-weight: 700;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 6px;
          }
          .hkn-btn-outline {
            background: transparent;
            color: #f8fafc;
            border: 1px solid rgba(255, 255, 255, 0.28);
            padding: 11px 22px;
            border-radius: 999px;
            font-size: 14px;
            font-weight: 600;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
          }
        `}</style>
        <section className="hkn-about-clean-strip">
          <div className="hkn-about-clean-inner">
            <p className="hkn-about-clean-eyebrow">About HKN Sarsa</p>
            <h2 className="hkn-about-clean-title">Focused on grassroots handball.</h2>
            <div className="hkn-about-clean-grid">
              <div className="hkn-about-clean-card">
                <h3>Our Mission</h3>
                <p>Free, disciplined handball coaching that builds skill, fitness, teamwork, and confidence for young athletes across Sarsa and surrounding villages.</p>
              </div>
              <div className="hkn-about-clean-card">
                <h3>Leadership &amp; Coaching</h3>
                <p>Founded and coached by Rajender Kumar — structured daily sessions designed to help players progress from district trials to state and national stages.</p>
              </div>
              <div className="hkn-about-clean-card">
                <h3>Ground &amp; Location</h3>
                <p>VPO Sarsa, Pehowa, Kurukshetra, Haryana 136128. Strictly a non-residential sports training facility (no academic schooling offered).</p>
              </div>
            </div>
          </div>
        </section>

        <section style={{ background: '#0b1421', padding: '0 24px 8px' }}>
          <div className="hkn-about-clean-cta">
            <div>
              <h3>Ready to step onto the court?</h3>
              <p>Create your athlete profile today and start your journey with HKN Sarsa.</p>
            </div>
            <div className="hkn-about-cta-btns">
              <Link to="/register" className="hkn-btn-gold">Register now <RiArrowRightUpLine /></Link>
              <Link to="/login" className="hkn-btn-outline">Log in</Link>
            </div>
          </div>
        </section>
      </main>

      <HknSarsaFooter />
    </div>
  )
}

export default HknSarsaAbout
