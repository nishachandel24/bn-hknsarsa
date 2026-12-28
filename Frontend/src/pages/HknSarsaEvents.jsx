import LiveUpcomingEvents from '../components/events/LiveUpcomingEvents'
import KhelMahakumbhSection from '../components/Events/KhelMahakumbhSection';
import HknSarsaFooter from '../components/layout/HknSarsaFooter'
import HknSarsaHeader from '../components/layout/HknSarsaHeader'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa'
import { FaThreads, FaXTwitter } from 'react-icons/fa6'
import {
  RiArrowRightUpLine,
  RiCloseLine,
  RiMapPin2Line,
  RiMenu3Line,
  RiTimeLine,
} from 'react-icons/ri'
import logo from '../assets/HKNSarsa/brand/logo.png'
import heroImage from '../assets/HKNSarsa/hero/home-slide-2.png'
import practiceImage from '../assets/HKNSarsa/training/training-01.jpeg'
import trialsImage from '../assets/HKNSarsa/hero/home-slide-3.png'
import tournamentImage from '../assets/HKNSarsa/training/training-03.jpeg'
import recognitionImage from '../assets/HKNSarsa/recognition/award-feature.jpg'
import championshipsImage from '../assets/HKNSarsa/achievements/achievement-03.jpeg'
import './hknSarsaHome.css'
import './hknSarsaEvents.css'

const events = [
  {
    id: 'saturday-open-practice-talent-scrimmages',
    status: 'ongoing',
    title: 'Saturday Open Practice & Talent Scrimmages',
    schedule: 'Every Saturday • 4:30 PM',
    venue: 'HKN Sarsa Court, Pehowa',
    summary: 'Open weekend match sessions where outside students and parents can visit the ground, play trial scrimmages, and meet Coach Rajender Kumar.',
    image: practiceImage,
  },
  {
    id: 'open-khel-nursery-selection-trials',
    status: 'upcoming',
    title: 'Annual Open Khel Nursery Selection Trials',
    schedule: 'April – May (New Session Intake)',
    venue: 'HKN Sarsa Ground, VPO Sarsa',
    summary: 'Open merit-based fitness and handball skill trials for boys and girls (ages 8–19) to join the regular HKN Sarsa squad.',
    image: trialsImage,
  },
  {
    id: 'inter-village-open-youth-handball-tournament',
    status: 'upcoming',
    title: 'Inter-Village & Open Youth Handball Tournament',
    schedule: 'Winter / Post-Harvest Season',
    venue: 'Govt. Sr. Sec. School Ground, Sarsa',
    summary: 'Open regional tournament welcoming youth teams and external players across Kurukshetra and Pehowa blocks.',
    image: tournamentImage,
  },
  {
    id: 'bharat-gaurav-samman-felicitation',
    status: 'passed',
    title: 'Bharat Gaurav Samman Felicitation',
    schedule: 'January 31, 2025',
    venue: 'Disha Marg & SSP Patiala Honour',
    summary: 'Founder & Coach Rajender Kumar (Retired Army Officer) was honored by SSP Sunita Rani (Arjuna Awardee) for grassroots youth sports mentorship.',
    image: recognitionImage,
  },
  {
    id: 'haryana-state-district-handball-championships',
    status: 'passed',
    title: 'Haryana State & District Handball Championships',
    schedule: '2024 – 2025 Season',
    venue: 'Sarsa & Kurukshetra District Fixtures',
    summary: 'HKN Sarsa players (Daksh, Aashish, Karan Malik, Jatin Malik, Jasan, Gurvinder, Dipanshu, and Aayushi) represented Sarsa across district and state stages.',
    image: championshipsImage,
  },
]

const filters = [
  { id: 'all', label: 'All' },
  { id: 'ongoing', label: 'Ongoing' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'passed', label: 'Passed' },
]

const getOwnerEvents = () => {
  try {
    const overrides = JSON.parse(window.localStorage.getItem('hknSarsaEventOverrides')) || {}
    const customEvents = JSON.parse(window.localStorage.getItem('hknSarsaCustomEvents')) || []
    const updatedEvents = events.map((event) => ({ ...event, ...(overrides[event.id] || {}), title: overrides[event.id]?.title || overrides[event.id]?.label || event.title }))
    return [...updatedEvents, ...customEvents.filter((event) => !events.some((item) => item.id === event.id)).map((event) => ({ ...event, title: event.title || event.label, image: heroImage }))]
  } catch {
    return events
  }
}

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

const HknSarsaEvents = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState('all')
  const [eventCatalogue] = useState(getOwnerEvents)

  const visibleEvents = activeFilter === 'all'
    ? eventCatalogue
    : eventCatalogue.filter((event) => event.status === activeFilter)

  const isMobileHero = typeof window !== 'undefined' && window.innerWidth <= 768

  return (
    <div className="hkn-home hkn-events-page">
      <HknSarsaHeader />

      <main>
        <section className="hkn-events__hero" style={isMobileHero ? { position: "relative", width: "100%", height: "auto", minHeight: 0, maxHeight: "none", padding: 0, overflow: "hidden", display: "block", background: "#0b223d" } : undefined}>
          <img src={heroImage} alt="HKN Sarsa athletes and coaches together" style={isMobileHero ? { position: "relative", width: "100%", height: "auto", display: "block", objectFit: "cover" } : undefined} />
          <div className="hkn-events__hero-shade" style={isMobileHero ? { position: "absolute", inset: 0, zIndex: 1 } : undefined} />
          <div className="hkn-events__hero-inner" style={isMobileHero ? { position: "absolute", inset: 0, zIndex: 2, width: "100%", height: "100%", padding: "14px 18px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", boxSizing: "border-box" } : undefined}>
            <div className="hkn-events__hero-copy">
              <p className="hkn-home__eyebrow"><span /> Events &amp; trials</p>
              <h1>Where training<br /><em>meets the arena.</em></h1>
              <p>Open selection trials, community tournaments, and milestones earned by HKN Sarsa athletes.</p>
            </div>
            <aside className="hkn-events__admission">
              <span>Admissions open</span>
              <h2>How &amp; When to Join HKN Sarsa</h2>
              <p>Admissions are 100% free for boys and girls aged 8–19 through physical fitness and skill trials. Main annual intake runs in April–May, with mid-session trial slots opening whenever seats become available. Required documents: Aadhaar Card, Birth Certificate, and Parivar Pehchan Patra (Family ID).</p>
              <Link to="/register" reloadDocument>Apply for Selection Trials <RiArrowRightUpLine /></Link>
            </aside>
          </div>
        </section>

        <section className="hkn-events__listing" id="events">
          <LiveUpcomingEvents />
          <div className="hkn-events__section-heading">
            <div><p className="hkn-home__eyebrow hkn-home__eyebrow--dark"><span /> Explore the calendar</p><h2>Find your<br /><em>next opportunity.</em></h2></div>
            <p>Discover open sessions, selection opportunities, tournaments, and moments where HKN Sarsa athletes made their mark.</p>
          </div>
          <div className="hkn-events__filters" role="tablist" aria-label="Event filters">
            {filters.map((filter) => (
              <button key={filter.id} type="button" role="tab" aria-selected={activeFilter === filter.id} className={activeFilter === filter.id ? 'is-active' : ''} onClick={() => setActiveFilter(filter.id)}>{filter.label}</button>
            ))}
          </div>
          <div className="hkn-events__grid">
            {visibleEvents.map((event) => (
              <article className="hkn-events__card" key={event.id}>
                <div className="hkn-events__card-image"><img src={event.image} alt="" loading="lazy" /><span className={`hkn-events__status hkn-events__status--${event.status}`}>{event.status}</span></div>
                <div className="hkn-events__card-body">
                  <h3>{event.title}</h3>
                  <div className="hkn-events__meta"><span><RiTimeLine /> {event.schedule}</span><span><RiMapPin2Line /> {event.venue}</span></div>
                  <p>{event.summary}</p>
                  {event.status === 'passed' ? (
                    <Link className="hkn-events__card-link" to="/achievements">View Highlights &amp; Certificates <RiArrowRightUpLine /></Link>
                  ) : (
                    <Link className="hkn-events__card-link" to={`/register?event=${event.id}`} reloadDocument>Register to Participate <RiArrowRightUpLine /></Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      
      <KhelMahakumbhSection />
    </main>

      <HknSarsaFooter />
    </div>
  )
}

export default HknSarsaEvents
