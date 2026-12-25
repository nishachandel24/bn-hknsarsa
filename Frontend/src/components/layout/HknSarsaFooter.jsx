import { forceScrollToTop } from '../common/ScrollToTop'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router-dom'
import { FaEnvelope, FaFacebookF, FaInstagram, FaMapMarkerAlt, FaPhoneAlt, FaYoutube } from 'react-icons/fa'
import { FaThreads, FaXTwitter } from 'react-icons/fa6'
import logo from '../../assets/HKNSarsa/brand/logo.png'

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Players', to: '/players' },
  { label: 'Meet the coach', to: '/#trainer' },
  { label: 'Events & trials', to: '/events' },
  { label: 'Training', to: '/training' },
  { label: 'Contact', to: '/contact' },
]

const portalLinks = [
  { label: 'Register as Athlete', to: '/register' },
  { label: 'Log in', to: '/login' },
  { label: 'Players Directory', to: '/players' },
]

const HknSarsaFooter = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    if (typeof logout === 'function') {
      await logout()
    }
    navigate('/')
  }

  return (
  <footer className="hkn-ft" onClickCapture={(e) => { if (e.target.closest("a")) setTimeout(forceScrollToTop, 0); }}>
    <style>{`
      .hkn-ft {
        background: linear-gradient(180deg, #0b223d 0%, #071628 100%);
        color: #cbd5e1;
        border-top: 2px solid rgba(247, 210, 41, 0.35);
        font-family: inherit;
      }
      .hkn-ft__inner {
        max-width: 1380px;
        width: min(94%, 1380px);
        margin: 0 auto;
        padding: 32px 0 24px;
        display: grid;
        grid-template-columns: minmax(260px, 1.35fr) minmax(240px, 1.15fr) minmax(170px, 0.85fr) minmax(230px, 1fr);
        gap: 32px;
        align-items: start;
      }
      .hkn-ft__brand-link {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        text-decoration: none;
        color: #ffffff;
        margin-bottom: 10px;
      }
      .hkn-ft__logo-wrap {
        width: 96px;
        height: 96px;
        border-radius: 0;
        background: transparent;
        padding: 0;
        flex-shrink: 0;
        border: none;
        box-shadow: none;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: visible;
      }
      .hkn-ft__logo-wrap img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        border-radius: 0;
        display: block;
        filter: drop-shadow(0 6px 16px rgba(0, 0, 0, 0.32));
      }
      .hkn-ft__brand-text {
        display: flex;
        flex-direction: column;
        line-height: 1.2;
      }
      .hkn-ft__brand-text strong {
        font-size: 1.12rem;
        font-weight: 800;
        color: #ffffff;
        letter-spacing: 0.02em;
      }
      .hkn-ft__brand-text small {
        font-size: 0.75rem;
        color: #94a3b8;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        margin-top: 3px;
      }
      .hkn-ft__desc {
        font-size: 0.9rem;
        line-height: 1.65;
        color: #94a3b8;
        max-width: 320px;
        margin: 0 0 12px;
      }
      .hkn-ft__socials {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      .hkn-ft__socials a {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.08);
        color: #e2e8f0;
        border: 1px solid rgba(255, 255, 255, 0.12);
        font-size: 0.9rem;
        transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
      }
      .hkn-ft__socials a:hover {
        background: #f7d229;
        color: #0b223d;
        border-color: #f7d229;
        transform: translateY(-2px);
      }
      .hkn-ft__heading {
        font-size: 0.76rem;
        font-weight: 800;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: #f7d229;
        margin: 0 0 12px;
      }
      .hkn-ft__quick-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px 22px;
      }
      .hkn-ft__list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hkn-ft__link {
        color: #cbd5e1;
        text-decoration: none;
        font-size: 0.9rem;
        line-height: 1.4;
        transition: color 0.18s ease, transform 0.18s ease;
        display: inline-block;
      }
      .hkn-ft__link:hover {
        color: #f7d229;
        transform: translateX(2px);
      }
      .hkn-ft__contact-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .hkn-ft__contact-item {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        color: #cbd5e1;
        font-size: 0.9rem;
        line-height: 1.5;
        text-decoration: none;
      }
      .hkn-ft__contact-item:hover {
        color: #f7d229;
      }
      .hkn-ft__contact-icon {
        color: #f7d229;
        font-size: 0.95rem;
        margin-top: 3px;
        flex-shrink: 0;
      }
      .hkn-ft__bottom {
        border-top: 1px solid rgba(255, 255, 255, 0.08);
      }
      .hkn-ft__bottom-inner {
        max-width: 1380px;
        width: min(94%, 1380px);
        margin: 0 auto;
        padding: 12px 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        font-size: 0.82rem;
        color: #94a3b8;
        flex-wrap: wrap;
      }
      @media (max-width: 1024px) {
        .hkn-ft__inner {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 36px;
        }
      }
      @media (max-width: 640px) {
        .hkn-ft__inner {
          grid-template-columns: 1fr;
          padding: 26px 0 20px;
          gap: 32px;
        }
        .hkn-ft__bottom-inner {
          flex-direction: column;
          text-align: center;
        }
      }
    
      /* HKN Mobile Compact Footer */
      @media (max-width: 720px) {
        .hkn-ft {
          padding: 30px 18px 56px !important;
        }
        .hkn-ft__inner,
        .hkn-ft__grid {
          gap: 20px !important;
          padding-top: 0 !important;
          padding-bottom: 16px !important;
        }
        .hkn-ft h4,
        .hkn-ft [class*="heading"],
        .hkn-ft [class*="title"] {
          margin-bottom: 8px !important;
          font-size: 11.5px !important;
        }
        .hkn-ft ul,
        .hkn-ft [class*="links"],
        .hkn-ft [class*="list"] {
          gap: 6px !important;
          row-gap: 6px !important;
        }
        .hkn-ft__logo,
        .hkn-ft img {
          width: 68px !important;
          height: 68px !important;
        }
        .hkn-ft__bottom {
          padding-top: 14px !important;
          margin-top: 10px !important;
          gap: 6px !important;
          font-size: 12px !important;
        }
      }
    
      /* HKN Mobile Side-by-Side Footer */
      @media (max-width: 720px) {
        .hkn-ft__grid {
          display: grid !important;
          grid-template-columns: 1fr 1fr !important;
          gap: 18px 14px !important;
        }
        .hkn-ft__grid > :first-child {
          grid-column: 1 / -1 !important;
        }
        .hkn-ft__grid > :last-child {
          grid-column: 1 / -1 !important;
        }
        .hkn-ft ul,
        .hkn-ft__links {
          grid-template-columns: 1fr !important;
          gap: 6px !important;
        }
        .hkn-ft {
          padding: 26px 18px 62px !important;
        }
      }
    `}</style>

    <div className="hkn-ft__inner">
      <div>
        <Link to="/" className="hkn-ft__brand-link">
          <span className="hkn-ft__logo-wrap">
            <img src={logo} alt="HKN Sarsa logo" />
          </span>
          <span className="hkn-ft__brand-text">
            <strong>HKN Sarsa</strong>
            <small>Handball Khel Nursery</small>
          </span>
        </Link>
        <div className="hkn-ft__socials" aria-label="Social links">
          <a href="https://www.facebook.com/HKNSarsa/" target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebookF /></a>
          <a href="https://www.instagram.com/hknsarsa/" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
          <a href="https://www.youtube.com/@HKNSarsa" target="_blank" rel="noreferrer" aria-label="YouTube"><FaYoutube /></a>
          <a href="https://x.com/HKNSarsa" target="_blank" rel="noreferrer" aria-label="X"><FaXTwitter /></a>
          <a href="https://x.com/HKNSarsa" target="_blank" rel="noreferrer" aria-label="Threads"><FaThreads /></a>
        </div>
      </div>

      <div>
        <h4 className="hkn-ft__heading">Quick Links</h4>
        <div className="hkn-ft__quick-grid">
          {quickLinks.map((link) => (
            <Link key={link.label} to={link.to} className="hkn-ft__link">
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <div>
        <h4 className="hkn-ft__heading">Athlete Portal</h4>
        <div className="hkn-ft__list">
          {user ? (
            <>
              <button
                type="button"
                onClick={handleLogout}
                className="hkn-ft__link"
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  margin: 0,
                  textAlign: 'left',
                  cursor: 'pointer',
                  font: 'inherit',
                }}
              >
                Logout
              </button>
              <Link to="/players" className="hkn-ft__link">Players Directory</Link>
            </>
          ) : (
            portalLinks.map((item) => (
              <Link key={item.to} to={item.to} className="hkn-ft__link">{item.label}</Link>
            ))
          )}
        </div>
      </div>

      <div>
        <h4 className="hkn-ft__heading">Contact</h4>
        <div className="hkn-ft__contact-list">
          <div className="hkn-ft__contact-item">
            <FaMapMarkerAlt className="hkn-ft__contact-icon" />
            <span>VPO Sarsa, Pehowa,<br />Kurukshetra, Haryana 136128</span>
          </div>
          <a href="tel:+919896450005" className="hkn-ft__contact-item">
            <FaPhoneAlt className="hkn-ft__contact-icon" />
            <span>+91 98964 50005</span>
          </a>
          <a href="mailto:hknsarsa@gmail.com" className="hkn-ft__contact-item">
            <FaEnvelope className="hkn-ft__contact-icon" />
            <span>hknsarsa@gmail.com</span>
          </a>
        </div>
      </div>
    </div>

    <div className="hkn-ft__bottom">
      <div className="hkn-ft__bottom-inner">
        <span>© {new Date().getFullYear()} HKN Sarsa. All rights reserved.</span>
        <span>Built for the next generation of champions.</span>
      </div>
    </div>
  </footer>
)
}

export default HknSarsaFooter
