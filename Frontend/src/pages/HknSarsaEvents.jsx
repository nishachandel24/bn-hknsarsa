import LiveUpcomingEvents from '../components/events/LiveUpcomingEvents'
import KhelMahakumbhSection from '../components/Events/KhelMahakumbhSection';
import HaryanaSportsEventsSection from '../components/Events/HaryanaSportsEventsSection';
import HknSarsaFooter from '../components/layout/HknSarsaFooter'
import HknSarsaHeader from '../components/layout/HknSarsaHeader'
import { Link } from 'react-router-dom'
import { RiArrowRightUpLine } from 'react-icons/ri'
import heroImage from '../assets/HKNSarsa/hero/home-slide-2.png'
import './hknSarsaHome.css'
import './hknSarsaEvents.css'

const HknSarsaEvents = () => {
  return (
    <div className="hkn-home hkn-events-page">
      <HknSarsaHeader />

      <main>
        <section className="hkn-events__hero">
          <img src={heroImage} alt="HKN Sarsa athletes and coaches together" />
          <div className="hkn-events__hero-shade" />
          <div className="hkn-events__hero-inner">
            <div className="hkn-events__hero-copy">
              <p className="hkn-home__eyebrow"><span /> Upcoming Events &amp; Trials</p>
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
        </section>
      
      <KhelMahakumbhSection />
      <HaryanaSportsEventsSection />
    </main>

      <HknSarsaFooter />
    </div>
  )
}

export default HknSarsaEvents
