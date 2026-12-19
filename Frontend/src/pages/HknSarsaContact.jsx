import HknSarsaMapSection from '../components/Contact/HknSarsaMapSection'
import HknSarsaFooter from '../components/layout/HknSarsaFooter'
import HknSarsaHeader from '../components/layout/HknSarsaHeader'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa'
import { FaThreads, FaXTwitter } from 'react-icons/fa6'
import {
  RiArrowRightUpLine,
  RiCheckLine,
  RiCloseLine,
  RiMailLine,
  RiMapPin2Line,
  RiMenu3Line,
  RiPhoneLine,
  RiSendPlaneLine,
  RiWhatsappLine,
} from 'react-icons/ri'
import api from '../api/apiConfig'
import logo from '../assets/HKNSarsa/brand/logo.png'
import './hknSarsaHome.css'
import './hknSarsaContact.css'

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

const socialLinks = [
  { label: 'Instagram', href: 'https://www.instagram.com/hknsarsa/', icon: <FaInstagram /> },
  { label: 'Facebook', href: 'https://www.facebook.com/HKNSarsa/', icon: <FaFacebookF /> },
  { label: 'YouTube', href: 'https://www.youtube.com/@HKNSarsa', icon: <FaYoutube /> },
  { label: 'X', href: 'https://x.com/HKNSarsa', icon: <FaXTwitter /> },
  { label: 'Threads', href: 'https://x.com/HKNSarsa', icon: <FaThreads /> },
]

const initialForm = { name: '', email: '', subject: '', message: '' }

const HknSarsaContact = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const updateField = ({ target }) => {
    setForm((current) => ({ ...current, [target.name]: target.value }))
    setStatus(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setStatus(null)

    try {
      await api.post('/admin/inquiries', form)
      setForm(initialForm)
      setStatus({ type: 'success', message: 'Thanks for reaching out. HKN Sarsa will contact you soon.' })
    } catch (error) {
      console.error('Contact form submission failed:', error)
      setStatus({ type: 'error', message: 'We could not send your message right now. Please call or WhatsApp us directly.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="hkn-home hkn-contact-page">
      <HknSarsaHeader />

      <main className="hkn-contact__main">
        <section className="hkn-contact__hero">
          <div className="hkn-contact__inner hkn-contact__grid">
            <div className="hkn-contact__intro">
              <p className="hkn-home__eyebrow hkn-home__eyebrow--dark"><span /> Reach out</p>
              <h1>Have questions?<br /><em>Let&apos;s connect.</em></h1>
              <p className="hkn-contact__lead">Whether you want to visit the nursery, ask about training, or discuss an event, the HKN Sarsa team is ready to help.</p>

              <div className="hkn-contact__details">
                <a className="hkn-contact__detail" href="tel:+919896450005">
                  <span className="hkn-contact__detail-icon hkn-contact__detail-icon--blue"><RiPhoneLine /></span>
                  <span><small>Call or WhatsApp</small><strong>+91 98964 50005</strong></span>
                  <RiArrowRightUpLine className="hkn-contact__detail-arrow" />
                </a>
                <a className="hkn-contact__detail" href="mailto:hknsarsa@gmail.com">
                  <span className="hkn-contact__detail-icon hkn-contact__detail-icon--coral"><RiMailLine /></span>
                  <span><small>Email support</small><strong>hknsarsa@gmail.com</strong></span>
                  <RiArrowRightUpLine className="hkn-contact__detail-arrow" />
                </a>
                <div className="hkn-contact__detail">
                  <span className="hkn-contact__detail-icon hkn-contact__detail-icon--yellow"><RiMapPin2Line /></span>
                  <span><small>Visit the nursery</small><strong>VPO Sarsa, Pehowa,<br />Kurukshetra, Haryana</strong></span>
                </div>
              </div>
            </div>

            <div className="hkn-contact__form-card">
              <div className="hkn-contact__form-heading">
                <div>
                  <p className="hkn-home__eyebrow hkn-home__eyebrow--dark"><span /> Send us a message</p>
                  <h2>Let&apos;s talk about<br /><em>your next step.</em></h2>
                </div>
                <span className="hkn-contact__form-mark"><RiWhatsappLine /></span>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="hkn-contact__form-row">
                  <label>Full name<input name="name" value={form.name} onChange={updateField} placeholder="Your name" required /></label>
                  <label>Email address<input type="email" name="email" value={form.email} onChange={updateField} placeholder="you@example.com" required /></label>
                </div>
                <label>Subject<input name="subject" value={form.subject} onChange={updateField} placeholder="How can we help?" required /></label>
                <label>Your message<textarea name="message" value={form.message} onChange={updateField} placeholder="Write your message here..." rows="5" required /></label>
                <button className="hkn-home__button hkn-home__button--dark hkn-contact__submit" type="submit" disabled={submitting}>
                  {submitting ? 'Sending...' : 'Send message'} <RiSendPlaneLine />
                </button>
                {status && <p className={`hkn-contact__status hkn-contact__status--${status.type}`}><RiCheckLine /> {status.message}</p>}
              </form>
            </div>
          </div>
        </section>

        <HknSarsaMapSection />
      </main>

      <HknSarsaFooter />
    </div>
  )
}

export default HknSarsaContact
