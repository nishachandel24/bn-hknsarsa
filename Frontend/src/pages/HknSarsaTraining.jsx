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
