import { Link } from 'react-router-dom'
import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa'
import { FaThreads, FaXTwitter } from 'react-icons/fa6'
import logo from '../../assets/HKNSarsa/brand/logo.png'
import '../../pages/hknSarsaHome.css'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Players', to: '/players' },
  { label: 'Meet the coach', to: '/#trainer' },
  { label: 'Events & trials', to: '/events' },
  { label: 'Training & routine', to: '/training' },
  { label: 'Contact', to: '/contact' },
  { label: 'Registration', to: '/register' },
]

const HknSarsaFooter = () => (
  <footer className="hkn-home__footer">
    <div className="hkn-home__footer-main">
      <Link to="/" className="hkn-home__footer-brand">
        <img src={logo} alt="HKN Sarsa logo" />
        <span>HKN SARSA<br /><small>Handball Khel Nursery</small></span>
      </Link>
      <div>
        <p className="hkn-home__footer-label">Visit the nursery</p>
        <p>Sarsa, Pehowa<br />Kurukshetra, Haryana</p>
      </div>
      <div>
        <p className="hkn-home__footer-label">Reach out</p>
        <a href="tel:+919896450005">+91 98964 50005</a>
        <a href="mailto:hknsarsa@gmail.com">hknsarsa@gmail.com</a>
      </div>
      <div className="hkn-home__footer-links">
        <p className="hkn-home__footer-label">Explore</p>
        {navLinks.map((link) => (
          <Link key={link.label} to={link.to}>{link.label}</Link>
        ))}
      </div>
    </div>
    <div className="hkn-home__footer-bottom">
      <span>© {new Date().getFullYear()} HKN Sarsa. All rights reserved.</span>
      <span>Built for the next generation of champions.</span>
      <div className="hkn-home__footer-socials" aria-label="Social links">
        <a href="https://www.instagram.com/hknsarsa/" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
        <a href="https://www.facebook.com/HKNSarsa/" target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebookF /></a>
        <a href="https://www.youtube.com/@HKNSarsa" target="_blank" rel="noreferrer" aria-label="YouTube"><FaYoutube /></a>
        <a href="https://x.com/HKNSarsa" target="_blank" rel="noreferrer" aria-label="X"><FaXTwitter /></a>
        <a href="https://x.com/HKNSarsa" target="_blank" rel="noreferrer" aria-label="Threads"><FaThreads /></a>
      </div>
    </div>
  </footer>
)

export default HknSarsaFooter
