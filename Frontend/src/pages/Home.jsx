
  const [lightboxIndex, setLightboxIndex] = useState(null);
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i + 1) % achievementImages.length);
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i - 1 + achievementImages.length) % achievementImages.length);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIndex]);
import HknSarsaFooter from '../components/layout/HknSarsaFooter'
import HknSarsaHeader from '../components/layout/HknSarsaHeader'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa'
import { FaThreads, FaXTwitter } from 'react-icons/fa6'
import {
  RiArrowDownLine,
  RiArrowRightUpLine,
  RiAwardLine,
  RiCheckLine,
  RiCloseLine,
  RiHeartPulseLine,
  RiMapPin2Line,
  RiMenu3Line,
  RiTeamLine,
} from 'react-icons/ri'
import logo from '../assets/HKNSarsa/brand/logo.png'
import homeSlideOne from '../assets/HKNSarsa/hero/home-slide-1.png'
import homeSlideTwo from '../assets/HKNSarsa/hero/home-slide-2.png'
import homeSlideThree from '../assets/HKNSarsa/hero/home-slide-3.png'
import homeSlideFour from '../assets/HKNSarsa/hero/home-slide-4.png'
import pressFeature from '../assets/HKNSarsa/recognition/press-feature.png'
import awardFeature from '../assets/HKNSarsa/recognition/award-feature.jpg'
import handballPlaying from '../assets/HKNSarsa/story/handball-playing.png'
import achievementOne from '../assets/HKNSarsa/achievements/achievement-01.jpeg'
import achievementThree from '../assets/HKNSarsa/achievements/achievement-03.jpeg'
import achievementFour from '../assets/HKNSarsa/achievements/achievement-04.jpg'
import achievementFive from '../assets/HKNSarsa/achievements/achievement-05.jpg'
import achievementEight from '../assets/HKNSarsa/achievements/achievement-08.jpeg'
import achievementNine from '../assets/HKNSarsa/achievements/achievement-09.jpeg'
import trainingOne from '../assets/HKNSarsa/training/training-01.jpeg'
import trainingTwo from '../assets/HKNSarsa/training/training-02.jpeg'
import trainingThree from '../assets/HKNSarsa/training/training-03.jpeg'
import './hknSarsaHome.css'

const trainerAssets = import.meta.glob('../assets/HKNSarsa/trainer/*', { eager: true, query: '?url', import: 'default' })
const trainerImage = Object.entries(trainerAssets).find(([path]) => /hknsarsa-trainer\.(png|jpe?g|webp)$/i.test(path))?.[1] || handballPlaying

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

const heroSlides = [
  { src: homeSlideOne, alt: 'HKN Sarsa athletes and coaches together', note: 'Discipline · teamwork · belief' },
  { src: homeSlideTwo, alt: 'HKN Sarsa athletes and coaches at an outdoor event', note: 'Confidence · community · progress' },
  { src: homeSlideThree, alt: 'HKN Sarsa handball community celebrating together', note: 'Training · opportunity · pride' },
  { src: homeSlideFour, alt: 'HKN Sarsa players and coaches sharing a proud moment', note: 'Opportunity · effort · progress' },
]

const achievementImages = [
  { src: achievementOne, alt: 'HKN Sarsa athletes receiving awards', label: 'Team recognition', className: 'hkn-home__gallery-item--wide' },
  { src: achievementThree, alt: 'HKN Sarsa team at a handball event', label: 'Together on the field', className: '' },
  { src: achievementFour, alt: 'HKN Sarsa players celebrating on the field', label: 'A proud moment', className: '' },
  { src: achievementFive, alt: 'HKN Sarsa award ceremony', label: 'Celebrating effort', className: '' },
  { src: achievementEight, alt: 'HKN Sarsa athlete with a medal', label: 'Every medal matters', className: '' },
  { src: achievementNine, alt: 'HKN Sarsa players and coaches together', label: 'Growing together', className: 'hkn-home__gallery-item--wide' },
]

const feedbackItems = [
  { quote: 'The Handball Nursery in Sarsa village is a game-changer for young athletes. The coaching is disciplined, structured, and builds real confidence.', name: 'Rajet Maan', role: 'Parent' },
  { quote: 'Rajender Kumar’s training is a blessing for Sarsa village. The focus on discipline and teamwork is inspiring.', name: 'Tanu Kondal', role: 'Community member' },
  { quote: 'An amazing initiative that gives children a platform to explore their potential and grow through sport.', name: 'Rishika Gupta', role: 'Parent' },
  { quote: 'The combination of expert coaching and motivation helps young players believe in themselves.', name: 'Sandeep Thakur', role: 'Community member' },
]

const HknSarsaHome = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState(location.state?.registrationSuccess || '')

  useEffect(() => {
    if (location.state?.registrationSuccess) {
      setSuccessMessage(location.state.registrationSuccess)
      window.history.replaceState({}, document.title)
    }
  }, [location.state])

  const handleLogout = async () => {
    await logout()
    setMenuOpen(false)
    navigate('/')
  }
  const [activeHeroSlide, setActiveHeroSlide] = useState(0)
  const [heroPaused, setHeroPaused] = useState(false)

  useEffect(() => {
    const closeMenu = () => setMenuOpen(false)
    window.addEventListener('resize', closeMenu)
    return () => window.removeEventListener('resize', closeMenu)
  }, [])

  useEffect(() => {
    if (heroPaused) return undefined

    const timer = window.setInterval(() => {
      setActiveHeroSlide((current) => (current + 1) % heroSlides.length)
    }, 5500)

    return () => window.clearInterval(timer)
  }, [heroPaused])

  return (
    <div className="hkn-home">
      <HknSarsaHeader />

      <main>
        {successMessage && (
          <div style={{ background: '#0f5132', color: '#ffffff', padding: '14px 20px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '14px', fontSize: '14px', fontWeight: 600 }} role="status">
            <span>{successMessage}</span>
            <Link to="/profile?tab=id-card" style={{ background: '#f7d229', color: '#071521', padding: '6px 14px', borderRadius: '999px', fontWeight: 700, textDecoration: 'none' }}>View Profile &amp; ID Card</Link>
            <button type="button" onClick={() => setSuccessMessage('')} aria-label="Dismiss message" style={{ background: 'transparent', border: 'none', color: '#ffffff', cursor: 'pointer', fontSize: '18px', lineHeight: 1 }}>×</button>
          </div>
        )}
        <section className="hkn-home__hero" aria-labelledby="hkn-hero-title">
          <div className="hkn-home__hero-grid">
            <div className="hkn-home__hero-copy">
              <p className="hkn-home__eyebrow"><span /> Join the handball journey</p>
              <h1 id="hkn-hero-title">Build skill.<br /><em>Find your team.</em></h1>
              <p className="hkn-home__hero-lead">HKN Sarsa gives young athletes the coaching, confidence, and community to turn their love for handball into a lifelong strength.</p>
              <div className="hkn-home__hero-actions">
                {!user ? (
                  <Link className="hkn-home__button hkn-home__button--bright" to="/register">Join the academy <RiArrowRightUpLine /></Link>
                ) : (
                  <Link className="hkn-home__button hkn-home__button--bright" to="/profile?tab=id-card">View Profile &amp; ID <RiArrowRightUpLine /></Link>
                )}
                <a className="hkn-home__button hkn-home__button--outline" href="#training">Explore training <RiArrowRightUpLine /></a>
              </div>
            </div>

            <div
              className="hkn-home__hero-media"
              role="region"
              aria-roledescription="carousel"
              aria-label="HKN Sarsa highlights"
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
              onFocusCapture={() => setHeroPaused(true)}
              onBlurCapture={() => setHeroPaused(false)}
            >
              {heroSlides.map((slide, index) => (
                <img
                  className={`hkn-home__hero-slide ${index === activeHeroSlide ? 'is-active' : ''}`}
                  key={slide.src}
                  src={slide.src}
                  alt={slide.alt}
                  aria-hidden={index !== activeHeroSlide}
                />
              ))}
              <div className="hkn-home__hero-overlay" />
              <div className="hkn-home__hero-tag"><RiHeartPulseLine /><span>More than a game<br /><strong>A place to belong</strong></span></div>
              <div className="hkn-home__hero-corner">HKN<br />SARSA</div>
            </div>
          </div>
          <div className="hkn-home__hero-controls">
            <div className="hkn-home__hero-progress" aria-label={`Hero slide ${activeHeroSlide + 1} of ${heroSlides.length}`}>
              <strong>0{activeHeroSlide + 1}</strong>
              {heroSlides.map((slide, index) => (
                <button
                  aria-label={`Show hero slide ${index + 1}`}
                  className={index === activeHeroSlide ? 'is-active' : ''}
                  key={slide.src}
                  type="button"
                  onClick={() => setActiveHeroSlide(index)}
                />
              ))}
            </div>
            <div className="hkn-home__hero-controls-note">{heroSlides[activeHeroSlide].note}</div>
          </div>
          <div className="hkn-home__hero-quick-links" aria-label="Quick links">
            <Link to="/register"><span className="hkn-home__quick-icon"><RiTeamLine /></span><span><strong>Join the academy</strong><small>Register as an athlete</small></span><RiArrowRightUpLine /></Link>
            <a href="#training"><span className="hkn-home__quick-icon"><RiHeartPulseLine /></span><span><strong>Training programme</strong><small>Build skill with purpose</small></span><RiArrowRightUpLine /></a>
            <a href="#achievements"><span className="hkn-home__quick-icon"><RiAwardLine /></span><span><strong>Achievements</strong><small>See our proud moments</small></span><RiArrowRightUpLine /></a>
          </div>
          <a className="hkn-home__scroll-cue" href="#story"><RiArrowDownLine /> Scroll to explore</a>
        </section>

        <section className="hkn-home__stats" aria-label="HKN Sarsa at a glance">
          <div><strong>100<span>+</span></strong><small>young athletes reached</small></div>
          <div><strong>01</strong><small>grassroots handball home</small></div>
          <div><strong>∞</strong><small>room to grow together</small></div>
          <div><strong>0<span>₹</span></strong><small>coaching should cost talent</small></div>
        </section>

        <section className="hkn-home__story hkn-home__section" id="story">
          <div className="hkn-home__section-label">01 / The idea</div>
          <div className="hkn-home__story-layout">
            <div className="hkn-home__story-art">
              <img className="hkn-home__player-art" src={handballPlaying} alt="Handball player illustration" />
              <span className="hkn-home__story-art-label">HKN SARSA · THE IDEA</span>
            </div>
            <div className="hkn-home__story-copy">
              <p className="hkn-home__eyebrow hkn-home__eyebrow--dark"><span /> A nursery, not just a team</p>
              <h2>Talent grows<br /><em>when people care.</em></h2>
              <p>HKN Sarsa is a dedicated handball nursery in Sarsa village, built around a simple belief: every young person deserves a fair chance to discover what they can do.</p>
              <p>Through free coaching, structured training, and steady mentorship, we help athletes build more than technique. We build discipline, self-belief, and the courage to take their place on bigger stages.</p>
              <div className="hkn-home__story-signature"><span /> Rajender Kumar · Founder &amp; Coach</div>
            </div>
          </div>
        </section>

        <section className="hkn-home__achievements hkn-home__section" id="achievements">
          <div className="hkn-home__section-heading">
            <div><div className="hkn-home__section-label">02 / In the arena</div><h2>Small steps.<br /><em>Big moments.</em></h2></div>
            <p>Every medal, match, and shared celebration is proof that consistent support can change the direction of a young athlete&apos;s life.</p>
          </div>
          <style>{`
            .hkn-home__gallery { gap: 18px !important; }
            .hkn-home__gallery-item {
              border-radius: 18px !important;
              overflow: hidden !important;
              border: 1px solid rgba(255,255,255,0.12) !important;
              cursor: pointer !important;
              box-shadow: 0 12px 30px rgba(0,0,0,0.32) !important;
              transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease !important;
            }
            .hkn-home__gallery-item:hover {
              transform: translateY(-5px) !important;
              border-color: rgba(255,255,255,0.32) !important;
              box-shadow: 0 22px 44px rgba(0,0,0,0.5) !important;
            }
            .hkn-home__gallery-item img {
              transition: transform 0.5s ease !important;
            }
            .hkn-home__gallery-item:hover img {
              transform: scale(1.07) !important;
            }
            .hkn-home__gallery-item figcaption {
              background: linear-gradient(to top, rgba(4,12,24,0.92) 0%, rgba(4,12,24,0.45) 55%, transparent 100%) !important;
              padding: 28px 18px 16px !important;
              transition: background 0.3s ease !important;
            }
            .hkn-home__gallery-item figcaption span {
              font-weight: 700 !important;
              letter-spacing: 0.01em !important;
            }
            .hkn-home__gallery-item figcaption svg {
              transition: transform 0.25s ease !important;
            }
            .hkn-home__gallery-item:hover figcaption svg {
              transform: translate(3px, -3px) !important;
            }
          `}</style>
          <div className="hkn-home__gallery">
            {achievementImages.map((image, idx) => (
              <figure
                key={image.src}
                className={`hkn-home__gallery-item ${image.className || ''}`}
                role="button"
                tabIndex={0}
                onClick={() => setLightboxIndex(idx)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLightboxIndex(idx); } }}
                aria-label={`View full image: ${image.label}`}
              >
                <img src={image.src} alt={image.alt} loading="lazy" />
                <figcaption>
                  <span>{image.label}</span>
                  <RiArrowRightUpLine />
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="hkn-home__gallery-footer"><p>Explore achievements, training moments, team photos, and certificates.</p><Link to="/gallery" className="hkn-home__gallery-cta">View full gallery <RiArrowRightUpLine /></Link></div>
        </section>
        {lightboxIndex !== null && achievementImages[lightboxIndex] && (
          <div
            onClick={() => setLightboxIndex(null)}
            style={{
              position: 'fixed', inset: 0, zIndex: 99999,
              background: 'rgba(3, 10, 22, 0.92)', backdropFilter: 'blur(8px)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              padding: '24px'
            }}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image preview"
              style={{
                position: 'fixed', top: '20px', right: '24px', width: '44px', height: '44px',
                borderRadius: '999px', border: '1px solid rgba(255,255,255,0.25)',
                background: 'rgba(15,23,42,0.85)', color: '#fff', fontSize: '26px',
                lineHeight: 1, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              ×
            </button>

            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + achievementImages.length) % achievementImages.length); }}
              aria-label="Previous image"
              style={{
                position: 'fixed', left: '16px', top: '50%', transform: 'translateY(-50%)',
                width: '46px', height: '46px', borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(15,23,42,0.85)',
                color: '#fff', fontSize: '28px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              ‹
            </button>

            <img
              src={achievementImages[lightboxIndex].src}
              alt={achievementImages[lightboxIndex].alt}
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: '90vw', maxHeight: '78vh', objectFit: 'contain',
                borderRadius: '16px', boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
                border: '1px solid rgba(255,255,255,0.14)'
              }}
            />

            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % achievementImages.length); }}
              aria-label="Next image"
              style={{
                position: 'fixed', right: '16px', top: '50%', transform: 'translateY(-50%)',
                width: '46px', height: '46px', borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(15,23,42,0.85)',
                color: '#fff', fontSize: '28px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              ›
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                marginTop: '16px', textAlign: 'center', color: '#f1f5f9',
                display: 'flex', alignItems: 'center', gap: '12px', fontSize: '15px', fontWeight: 600
              }}
            >
              <span>{achievementImages[lightboxIndex].label}</span>
              <span style={{ color: '#94a3b8', fontSize: '13px' }}>
                {lightboxIndex + 1} / {achievementImages.length}
              </span>
            </div>
          </div>
        )}


        <section className="hkn-home__training hkn-home__section" id="training">
          <div className="hkn-home__section-label">03 / How we train</div>
          <div className="hkn-home__training-heading"><h2>Training with<br /><em>purpose.</em></h2><p>We meet athletes where they are and give them a clear path forward — on the field, in the classroom, and in life.</p></div>
          <div className="hkn-home__training-grid">
            <article className="hkn-home__training-card hkn-home__training-card--large"><img src={trainingOne} alt="HKN Sarsa athletes training together" loading="lazy" /><div><span>01</span><h3>Skill development</h3><p>Strong fundamentals, sharper decisions, and the confidence to keep learning.</p></div></article>
            <article className="hkn-home__training-card"><img src={trainingTwo} alt="HKN Sarsa players practising on the field" loading="lazy" /><div><span>02</span><h3>Holistic growth</h3><p>Teamwork and resilience that travel far beyond the court.</p></div></article>
            <article className="hkn-home__training-card hkn-home__training-card--accent"><img src={trainingThree} alt="HKN Sarsa athletes celebrating after competition" loading="lazy" /><div><RiTeamLine /><span>03</span><h3>Performance &amp; exposure</h3><p>Regular matches and competitions help athletes see what is possible next.</p><a href="#contact">Learn about the programme <RiArrowRightUpLine /></a></div></article>
          </div>
        </section>

        <section className="hkn-home__trainer hkn-home__section" id="trainer" style={{ scrollMarginTop: "90px" }}>
          <div className="hkn-home__trainer-image-wrap">
            <div className="hkn-home__trainer-image-frame"><img src={trainerImage} alt="Rajender Kumar, HKN Sarsa trainer" /></div>
            <span className="hkn-home__trainer-number">04</span>
            <div className="hkn-home__trainer-image-meta"><span>HKN SARSA</span><strong>Founder &amp; coach</strong></div>
          </div>
          <div className="hkn-home__trainer-copy">
            <div className="hkn-home__section-label">04 / Meet the coach</div>
            <p className="hkn-home__eyebrow hkn-home__eyebrow--dark"><span /> We help you stay healthy</p>
            <h2>Meet<br /><em>Rajender Kumar.</em></h2>
            <p>Rajender Kumar, a retired army officer and passionate handball trainer, established the Handball Khel Nursery in Sarsa village to give young talent a place to train, compete, and believe in themselves.</p>
            <p>His coaching combines professional discipline with the warmth of a community. Every session is designed to build better athletes and stronger, more confident people.</p>
            <div className="hkn-home__trainer-facts" aria-label="Trainer highlights">
              <span><strong>Founder</strong> HKN Sarsa</span>
              <span><strong>Focus</strong> Youth development</span>
            </div>
            <div className="hkn-home__trainer-signature">Rajender Kumar</div>
            <Link className="hkn-home__trainer-link" to="/about">Know the trainer <RiArrowRightUpLine /></Link>
          </div>
        </section>

        <section className="hkn-home__feedback hkn-home__section" id="feedback">
          <div className="hkn-home__feedback-heading">
            <div><div className="hkn-home__section-label">05 / From the community</div><h2>Good words.<br /><em>Real impact.</em></h2></div>
            <p>Parents and community members share what makes HKN Sarsa special for young athletes.</p>
          </div>
          <div className="hkn-home__feedback-grid">
            {feedbackItems.map((feedback) => (
              <article className="hkn-home__feedback-card" key={feedback.name}>
                <span className="hkn-home__feedback-quote">“</span>
                <p>{feedback.quote}</p>
                <div><strong>{feedback.name}</strong><small>{feedback.role}</small></div>
              </article>
            ))}
          </div>
        </section>

        <section className="hkn-home__recognition hkn-home__section">
          <div className="hkn-home__recognition-copy">
            <div className="hkn-home__section-label">06 / Beyond the field</div>
            <h2>Hard work<br /><em>gets noticed.</em></h2>
            <p>Our athletes and coaches carry the HKN Sarsa spirit into every room they enter. From local tournaments to moments of national recognition, their journey keeps opening doors for the next player.</p>
            <ul><li><RiCheckLine /> Competitive opportunities at district and state level</li><li><RiCheckLine /> A supportive space for girls to lead and excel</li><li><RiCheckLine /> A culture that celebrates effort before results</li></ul>
          </div>
          <div className="hkn-home__recognition-images"><img className="hkn-home__recognition-main" src={awardFeature} alt="Rajender Kumar receiving recognition" loading="lazy" /><img className="hkn-home__recognition-float" src={pressFeature} alt="HKN Sarsa in the news" loading="lazy" /><div className="hkn-home__recognition-badge"><RiAwardLine /><span>Recognition<br /><strong>with purpose</strong></span></div></div>
        </section>

        <section className="hkn-home__cta" id="contact">
          <div className="hkn-home__cta-mark">HKN</div>
          <div><p className="hkn-home__eyebrow"><span /> Your place on the team</p><h2>Ready to play<br /><em>your part?</em></h2><p>Whether you are an aspiring athlete, a parent, or someone who believes in grassroots sport, there is a place for you at HKN Sarsa.</p></div>
          <div className="hkn-home__cta-actions"><Link className="hkn-home__button hkn-home__button--light" to="/register">Join the academy <RiArrowRightUpLine /></Link><a href="mailto:hknsarsa@gmail.com">Start a conversation <RiArrowRightUpLine /></a></div>
        </section>
      </main>

      <HknSarsaFooter />
    </div>
  )
}

export default HknSarsaHome
