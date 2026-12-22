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
            <a className="hkn-home__button hkn-home__button--bright" href="#story">Explore our story <RiArrowRightUpLine /></a>
          </div>
          <div className="hkn-about__hero-mark">HKN<br />SARSA</div>
        </section>

        <section className="hkn-about__intro hkn-about__container" id="story">
          <div className="hkn-about__intro-art">
            <img className="hkn-about__intro-main" src={trainingTwo} alt="HKN Sarsa athletes practicing handball" />
            <img className="hkn-about__intro-float" src={achievementNine} alt="HKN Sarsa athletes and coaches together" />
            <span className="hkn-about__image-label">HKN SARSA · THE JOURNEY</span>
          </div>
          <div className="hkn-about__copy">
            <p className="hkn-home__eyebrow hkn-home__eyebrow--dark"><span /> Join the Handball Khel Nursery</p>
            <h2>Handball builds<br /><em>more than players.</em></h2>
            <p>At HKN Sarsa, we’re more than just a handball club—we’re a community that celebrates the sport and the athletes who play it.</p>
            <p>Whether you’re looking to compete, develop new skills, or be part of an exciting journey, there’s a place for you with us.</p>
            <Link className="hkn-about__text-link" to="/register" reloadDocument>Join the academy <RiArrowRightUpLine /></Link>
          </div>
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
          <div className="hkn-about__container hkn-about__impact-top">
            <div className="hkn-about__impact-copy">
              <p className="hkn-home__eyebrow"><span /> Our impact</p>
              <h2>Experience that<br /><em>creates opportunity.</em></h2>
              <p>HKN Sarsa’s journey is built on consistent coaching, community support, and a commitment to helping young athletes move forward.</p>
            </div>

            <div className="hkn-about__impact-collage">
              <img className="hkn-about__impact-image hkn-about__impact-image--main" src={achievementTwo} alt="HKN Sarsa athletes and coaches celebrating together" />
              <img className="hkn-about__impact-image hkn-about__impact-image--float" src={achievementSix} alt="HKN Sarsa athletes taking part in an outdoor handball event" />
              <div className="hkn-about__impact-badge"><strong>100<span>+</span></strong><small>young athletes<br />reached</small></div>
            </div>
          </div>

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
      </main>

      <HknSarsaFooter />
    </div>
  )
}

export default HknSarsaAbout
