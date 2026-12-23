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
    title: 'Morning conditioning',
    icon: RiSunLine,
    points: ['Warm-up, stretching, and roll call.', 'Sprints, agility footwork, and core work.', 'Balance, grip, and injury prevention.'],
  },
  {
    time: '08:00 AM – 03:30 PM',
    title: 'Own school hours',
    icon: RiBookOpenLine,
    points: ['Strictly sports training — no classes.', 'Athletes attend their own schools.', 'Training resumes at 04:30 PM.'],
  },
  {
    time: '04:30 PM – 06:30 PM',
    title: 'Evening court training',
    icon: RiHeartPulseLine,
    points: ['Passing, jump-shots, and goalkeeper drills.', 'Formations, transitions, and match play.', 'Cool-down & Coach Rajender feedback.'],
  },
  {
    time: 'Saturdays · 04:30 PM',
    title: 'Open match simulations',
    icon: RiTrophyLine,
    points: ['High-intensity squad scrimmages.', 'Open matches with visiting players.', 'Build teamwork and match confidence.'],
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
        .hkn-training-page,
        .hkn-training-page main {
          background: #ffffff !important;
          color: #0f172a !important;
        }
        .hkn-training-page .hkn-training__container {
          max-width: none !important;
          width: 100% !important;
          margin: 0 !important;
          padding-left: max(24px, calc((100% - 1280px) / 2)) !important;
          padding-right: max(24px, calc((100% - 1280px) / 2)) !important;
          box-sizing: border-box !important;
        }

        /* 01 / HERO — Full-bleed edge-to-edge photo + strong left scrim for readable text */
        .hkn-training-page .hkn-training__hero {
          position: relative !important;
          overflow: hidden !important;
          background: #08182b !important;
          min-height: 420px !important;
          padding: 0 !important;
          display: flex !important;
          align-items: center !important;
          border-bottom: 2px solid rgba(247, 210, 41, 0.35) !important;
        }
        .hkn-training-page .hkn-training__hero::after {
          display: none !important;
        }
        .hkn-training-page .hkn-training__hero-inner {
          position: static !important;
          max-width: none !important;
          width: 100% !important;
          margin: 0 !important;
          padding-left: max(24px, calc((100% - 1280px) / 2)) !important;
          padding-right: max(24px, calc((100% - 1280px) / 2)) !important;
          display: block !important;
        }
        .hkn-training-page .hkn-training__hero-art {
          position: absolute !important;
          inset: 0 !important;
          z-index: 0 !important;
          width: 100% !important;
          height: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          border: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
        }
        .hkn-training-page .hkn-training__hero-art::before,
        .hkn-training-page .hkn-training__hero-art span {
          display: none !important;
        }
        .hkn-training-page .hkn-training__hero-art::after {
          content: '' !important;
          display: block !important;
          position: absolute !important;
          inset: 0 !important;
          z-index: 1 !important;
          background: linear-gradient(90deg, rgba(10, 24, 18, 0.88) 0%, rgba(12, 26, 20, 0.68) 46%, rgba(12, 26, 20, 0.28) 78%, rgba(12, 26, 20, 0.14) 100%) !important;
          pointer-events: none !important;
        }
        .hkn-training-page .hkn-training__hero-art img {
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
          object-position: center 30% !important;
          border-radius: 0 !important;
          display: block !important;
        }
        .hkn-training-page .hkn-training__hero-copy {
          position: relative !important;
          z-index: 10 !important;
          max-width: 650px !important;
          padding: 58px 0 54px !important;
        }
        .hkn-training-page .hkn-training__hero .hkn-home__eyebrow {
          color: #f7d229 !important;
          margin-bottom: 12px !important;
        }
        .hkn-training-page .hkn-training__hero .hkn-home__eyebrow span {
          background: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__hero h1 {
          font-size: clamp(2.2rem, 4.2vw, 3.4rem) !important;
          line-height: 1.08 !important;
          margin: 0 0 14px !important;
          color: #ffffff !important;
          text-shadow: 0 2px 14px rgba(0, 0, 0, 0.35) !important;
        }
        .hkn-training-page .hkn-training__hero h1 em {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__hero-copy > p:not(.hkn-home__eyebrow) {
          color: rgba(241, 245, 249, 0.95) !important;
          font-size: 1rem !important;
          line-height: 1.6 !important;
          max-width: 560px !important;
          margin: 0 0 22px !important;
        }
        .hkn-training-page .hkn-training__hero-actions {
          display: flex !important;
          align-items: center !important;
          gap: 18px !important;
          flex-wrap: wrap !important;
          margin-bottom: 0 !important;
        }
        .hkn-training-page .hkn-training__hero-actions .hkn-home__button--bright {
          background: #f7d229 !important;
          color: #0b223d !important;
          border-radius: 6px !important;
          padding: 13px 24px !important;
          font-size: 0.82rem !important;
          font-weight: 800 !important;
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.25) !important;
        }
        .hkn-training-page .hkn-training__hero-actions .hkn-home__text-link {
          color: #ffffff !important;
        }
        .hkn-training-page .hkn-training__hero-actions .hkn-home__text-link:hover {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__hero-note {
          display: none !important;
        }

        /* 02 / WHO CAN JOIN (Seamless full-bleed white band) */
        .hkn-training-page .hkn-training__join {
          padding-top: 64px !important;
          padding-bottom: 64px !important;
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
          border-radius: 16px !important;
          box-shadow: 0 12px 28px rgba(11, 34, 61, 0.14) !important;
          border: none !important;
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

        /* 03 / DAILY SCHEDULE — Navy header band + CRISP WHITE cards (not heavy/dark!) */
        .hkn-training-page .hkn-training__routine {
          background: linear-gradient(135deg, #0e2c4e 0%, #143f6b 100%) !important;
          padding: 64px 0 !important;
          width: 100% !important;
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
        .hkn-training-page .hkn-training__routine .hkn-training__section-heading > p {
          color: #dbeafe !important;
        }
        .hkn-training-page .hkn-training__routine-note {
          background: rgba(255, 255, 255, 0.12) !important;
          border: 1px solid rgba(255, 255, 255, 0.22) !important;
          border-left: 4px solid #f7d229 !important;
          border-radius: 12px !important;
          color: #ffffff !important;
        }
        .hkn-training-page .hkn-training__routine-note svg {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__routine-card {
          background: #ffffff !important;
          border: 1px solid rgba(255, 255, 255, 0.9) !important;
          border-top: 4px solid #f7d229 !important;
          border-radius: 16px !important;
          box-shadow: 0 14px 32px rgba(7, 22, 40, 0.22) !important;
          color: #0f172a !important;
          transition: transform 0.2s ease, box-shadow 0.2s ease !important;
        }
        .hkn-training-page .hkn-training__routine-card:hover {
          transform: translateY(-4px) !important;
          box-shadow: 0 20px 38px rgba(7, 22, 40, 0.30) !important;
        }
        .hkn-training-page .hkn-training__routine-top span {
          color: #10375c !important;
          font-weight: 800 !important;
        }
        .hkn-training-page .hkn-training__routine-top svg {
          background: #eff4fa !important;
          color: #0b223d !important;
          padding: 7px !important;
          width: 34px !important;
          height: 34px !important;
          border-radius: 10px !important;
        }
        .hkn-training-page .hkn-training__routine-time {
          display: inline-block !important;
          background: #fef9c3 !important;
          color: #854d0e !important;
          font-size: 0.72rem !important;
          font-weight: 800 !important;
          padding: 4px 10px !important;
          border-radius: 999px !important;
          margin-bottom: 10px !important;
        }
        .hkn-training-page .hkn-training__routine-card h3 {
          color: #0b223d !important;
        }
        .hkn-training-page .hkn-training__routine-card ul li {
          color: #334155 !important;
        }
        .hkn-training-page .hkn-training__routine-card ul li svg {
          color: #10375c !important;
        }

        /* 04 / WHAT WE PROVIDE — Rich soft-slate tinted band + elevated executive white cards */
        .hkn-training-page .hkn-training__provide {
          padding-top: 64px !important;
          padding-bottom: 44px !important;
          background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%) !important;
          border-top: 1px solid #e2e8f0 !important;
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
          background: #ffffff !important;
          border: 1px solid #dce4ee !important;
          border-top: 3px solid #10375c !important;
          border-radius: 16px !important;
          padding: 28px 26px !important;
          box-shadow: 0 10px 26px rgba(11, 34, 61, 0.07) !important;
          transition: transform 0.2s ease, box-shadow 0.2s ease !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article:hover {
          transform: translateY(-3px) !important;
          box-shadow: 0 16px 32px rgba(11, 34, 61, 0.11) !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article:nth-child(4),
        .hkn-training-page .hkn-training__provide-grid > article:nth-child(5) {
          grid-column: span 3 !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured {
          background: linear-gradient(155deg, #0b223d 0%, #10375c 100%) !important;
          border-color: #0b223d !important;
          border-top: 3px solid #f7d229 !important;
          color: #ffffff !important;
          box-shadow: 0 14px 32px rgba(11, 34, 61, 0.18) !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured h3 {
          color: #ffffff !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured p {
          color: #dbeafe !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured > span {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured .hkn-training__provide-icon {
          background: #f7d229 !important;
          color: #0b223d !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article > span {
          color: #10375c !important;
          font-weight: 800 !important;
        }
        .hkn-training-page .hkn-training__provide-icon {
          background: #0b223d !important;
          color: #f7d229 !important;
          border-radius: 12px !important;
          width: 42px !important;
          height: 42px !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article h3 {
          color: #0b223d !important;
          font-size: 1.12rem !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article p {
          color: #475569 !important;
          line-height: 1.6 !important;
        }

        /* 05 / FLOATING NAVY + GOLD CTA CARD (matches Home & About) */
        .hkn-training-page .hkn-training__cta {
          position: relative !important;
          max-width: 1380px !important;
          width: min(94%, 1380px) !important;
          margin: 24px auto 52px !important;
          padding: 32px 52px !important;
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
          font-size: clamp(1.65rem, 2.3vw, 2.15rem) !important;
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
      
        /* COMPACT VERTICAL OVERRIDE FOR 03 / DAILY SCHEDULE */
        .hkn-training-page .hkn-training__routine {
          padding: 38px 0 42px !important;
        }
        .hkn-training-page .hkn-training__routine .hkn-training__section-heading {
          margin-bottom: 16px !important;
          align-items: end !important;
        }
        .hkn-training-page .hkn-training__routine h2 {
          font-size: clamp(1.85rem, 2.8vw, 2.45rem) !important;
          line-height: 1.06 !important;
          margin: 4px 0 0 !important;
        }
        .hkn-training-page .hkn-training__routine-note {
          padding: 10px 16px !important;
          margin: 0 0 18px !important;
          font-size: 0.84rem !important;
        }
        .hkn-training-page .hkn-training__routine-grid {
          gap: 16px !important;
        }
        .hkn-training-page .hkn-training__routine-card {
          padding: 18px 18px 16px !important;
          min-height: auto !important;
        }
        .hkn-training-page .hkn-training__routine-top {
          margin-bottom: 12px !important;
        }
        .hkn-training-page .hkn-training__routine-time {
          margin: 0 0 6px !important;
          padding: 3px 10px !important;
        }
        .hkn-training-page .hkn-training__routine-card h3 {
          font-size: 1rem !important;
          line-height: 1.25 !important;
          margin: 0 0 10px !important;
          min-height: auto !important;
        }
        .hkn-training-page .hkn-training__routine-card ul {
          margin: 0 !important;
          padding: 10px 0 0 !important;
          gap: 6px !important;
          display: flex !important;
          flex-direction: column !important;
        }
        .hkn-training-page .hkn-training__routine-card ul li {
          font-size: 0.81rem !important;
          line-height: 1.38 !important;
          margin: 0 !important;
        }

      
        /* EDITORIAL SPLIT-LIST REDESIGN FOR 04 / WHAT WE PROVIDE (zero card boxes) */
        .hkn-training-page .hkn-training__provide {
          display: grid !important;
          grid-template-columns: minmax(280px, 0.85fr) minmax(0, 1.45fr) !important;
          gap: 56px !important;
          align-items: start !important;
          padding-top: 60px !important;
          padding-bottom: 52px !important;
          background: #f8fafc !important;
          border-top: 1px solid #e2e8f0 !important;
        }
        .hkn-training-page .hkn-training__provide .hkn-training__section-heading {
          display: flex !important;
          flex-direction: column !important;
          align-items: flex-start !important;
          gap: 14px !important;
          margin: 0 !important;
          position: sticky !important;
          top: 120px !important;
        }
        .hkn-training-page .hkn-training__provide .hkn-training__section-heading > p {
          margin: 0 !important;
          max-width: 340px !important;
          font-size: 0.96rem !important;
          line-height: 1.65 !important;
          color: #475569 !important;
        }
        .hkn-training-page .hkn-training__provide-grid {
          display: flex !important;
          flex-direction: column !important;
          gap: 0 !important;
          border-top: 1px solid #cbd5e1 !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article,
        .hkn-training-page .hkn-training__provide-grid > article.is-featured,
        .hkn-training-page .hkn-training__provide-grid > article:nth-child(4),
        .hkn-training-page .hkn-training__provide-grid > article:nth-child(5) {
          display: grid !important;
          grid-template-columns: 36px 46px minmax(0, 1fr) !important;
          grid-template-areas:
            "num icon title"
            "num icon desc" !important;
          column-gap: 18px !important;
          row-gap: 4px !important;
          align-items: center !important;
          background: transparent !important;
          border: none !important;
          border-bottom: 1px solid #cbd5e1 !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          padding: 20px 14px !important;
          margin: 0 !important;
          color: #0f172a !important;
          transition: background 0.18s ease, padding-left 0.18s ease !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article:hover,
        .hkn-training-page .hkn-training__provide-grid > article.is-featured:hover {
          background: rgba(11, 34, 61, 0.035) !important;
          padding-left: 20px !important;
          transform: none !important;
          box-shadow: none !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article > span,
        .hkn-training-page .hkn-training__provide-grid > article.is-featured > span {
          grid-area: num !important;
          font-size: 0.9rem !important;
          font-weight: 800 !important;
          color: #10375c !important;
          letter-spacing: 0.04em !important;
          margin: 0 !important;
          align-self: center !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured > span {
          color: #b45309 !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article .hkn-training__provide-icon,
        .hkn-training-page .hkn-training__provide-grid > article.is-featured .hkn-training__provide-icon {
          grid-area: icon !important;
          width: 44px !important;
          height: 44px !important;
          border-radius: 50% !important;
          background: #0b223d !important;
          color: #f7d229 !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          margin: 0 !important;
          align-self: center !important;
          font-size: 1.15rem !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article.is-featured .hkn-training__provide-icon {
          background: #f7d229 !important;
          color: #0b223d !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article h3,
        .hkn-training-page .hkn-training__provide-grid > article.is-featured h3 {
          grid-area: title !important;
          color: #0b223d !important;
          font-size: 1.08rem !important;
          font-weight: 800 !important;
          margin: 0 !important;
          align-self: end !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article p,
        .hkn-training-page .hkn-training__provide-grid > article.is-featured p {
          grid-area: desc !important;
          color: #475569 !important;
          font-size: 0.9rem !important;
          line-height: 1.5 !important;
          margin: 0 !important;
          align-self: start !important;
        }
        @media (max-width: 960px) {
          .hkn-training-page .hkn-training__provide {
            grid-template-columns: 1fr !important;
            gap: 28px !important;
          }
          .hkn-training-page .hkn-training__provide .hkn-training__section-heading {
            position: static !important;
          }
          .hkn-training-page .hkn-training__provide-grid > article,
          .hkn-training-page .hkn-training__provide-grid > article.is-featured,
          .hkn-training-page .hkn-training__provide-grid > article:nth-child(4),
          .hkn-training-page .hkn-training__provide-grid > article:nth-child(5) {
            grid-template-columns: 28px 40px minmax(0, 1fr) !important;
            column-gap: 12px !important;
            padding: 16px 6px !important;
          }
        }

      
        /* KILL OLD min-height ON 04 / EDITORIAL SPLIT-LIST ROWS */
        .hkn-training-page .hkn-training__provide {
          padding-top: 44px !important;
          padding-bottom: 40px !important;
          min-height: auto !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article,
        .hkn-training-page .hkn-training__provide-grid > article.is-featured,
        .hkn-training-page .hkn-training__provide-grid > article:nth-child(4),
        .hkn-training-page .hkn-training__provide-grid > article:nth-child(5) {
          min-height: 0 !important;
          height: auto !important;
          padding: 15px 14px !important;
          grid-template-rows: auto auto !important;
          align-content: center !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article:hover,
        .hkn-training-page .hkn-training__provide-grid > article.is-featured:hover {
          padding: 15px 14px 15px 20px !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article .hkn-training__provide-icon,
        .hkn-training-page .hkn-training__provide-grid > article.is-featured .hkn-training__provide-icon {
          width: 40px !important;
          height: 40px !important;
          font-size: 1.05rem !important;
        }

      
        /* BALANCED BREATHING ROOM + VERTICALLY CENTERED 04 HEADING */
        .hkn-training-page .hkn-training__routine {
          padding: 56px 0 60px !important;
        }
        .hkn-training-page .hkn-training__routine .hkn-training__section-heading {
          margin-bottom: 24px !important;
        }
        .hkn-training-page .hkn-training__routine-note {
          padding: 12px 18px !important;
          margin: 0 0 26px !important;
          font-size: 0.87rem !important;
        }
        .hkn-training-page .hkn-training__routine-grid {
          gap: 22px !important;
        }
        .hkn-training-page .hkn-training__routine-card {
          padding: 24px 22px 22px !important;
        }
        .hkn-training-page .hkn-training__routine-top {
          margin-bottom: 16px !important;
        }
        .hkn-training-page .hkn-training__routine-time {
          margin: 0 0 10px !important;
          padding: 4px 12px !important;
        }
        .hkn-training-page .hkn-training__routine-card h3 {
          font-size: 1.06rem !important;
          margin: 0 0 14px !important;
        }
        .hkn-training-page .hkn-training__routine-card ul {
          padding: 14px 0 0 !important;
          gap: 10px !important;
        }
        .hkn-training-page .hkn-training__routine-card ul li {
          font-size: 0.85rem !important;
          line-height: 1.48 !important;
        }

        .hkn-training-page .hkn-training__provide {
          padding-top: 64px !important;
          padding-bottom: 60px !important;
          gap: 72px !important;
          align-items: center !important;
        }
        .hkn-training-page .hkn-training__provide .hkn-training__section-heading {
          position: static !important;
          justify-content: center !important;
          align-items: center !important;
          text-align: center !important;
          gap: 14px !important;
        }
        .hkn-training-page .hkn-training__provide .hkn-training__section-heading .hkn-home__eyebrow {
          justify-content: center !important;
        }
        .hkn-training-page .hkn-training__provide .hkn-training__section-heading > p {
          text-align: center !important;
          max-width: 340px !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article,
        .hkn-training-page .hkn-training__provide-grid > article.is-featured,
        .hkn-training-page .hkn-training__provide-grid > article:nth-child(4),
        .hkn-training-page .hkn-training__provide-grid > article:nth-child(5) {
          padding: 20px 18px !important;
          row-gap: 6px !important;
        }
        .hkn-training-page .hkn-training__provide-grid > article:hover,
        .hkn-training-page .hkn-training__provide-grid > article.is-featured:hover {
          padding: 20px 18px 20px 24px !important;
        }

      
        /* INVERTED 03 / DAILY SCHEDULE: LIGHT BG + DEEP NAVY CARDS */
        .hkn-training-page .hkn-training__routine {
          background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%) !important;
          border-top: 1px solid #e2e8f0 !important;
          border-bottom: 1px solid #e2e8f0 !important;
        }
        .hkn-training-page .hkn-training__routine .hkn-home__eyebrow {
          color: #0b223d !important;
        }
        .hkn-training-page .hkn-training__routine .hkn-home__eyebrow span {
          background: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__routine h2 {
          color: #0b223d !important;
        }
        .hkn-training-page .hkn-training__routine h2 em {
          color: #10375c !important;
        }
        .hkn-training-page .hkn-training__routine .hkn-training__section-heading > p {
          color: #475569 !important;
        }
        .hkn-training-page .hkn-training__routine-note {
          background: #ffffff !important;
          border: 1px solid #dde5ef !important;
          border-left: 4px solid #f7d229 !important;
          color: #334155 !important;
          box-shadow: 0 4px 14px rgba(11, 34, 61, 0.04) !important;
        }
        .hkn-training-page .hkn-training__routine-note strong {
          color: #0b223d !important;
        }
        .hkn-training-page .hkn-training__routine-note svg {
          color: #b45309 !important;
        }
        .hkn-training-page .hkn-training__routine-card {
          background: linear-gradient(155deg, #0b223d 0%, #10375c 100%) !important;
          border: 1px solid rgba(11, 34, 61, 0.15) !important;
          border-top: 4px solid #f7d229 !important;
          box-shadow: 0 12px 28px rgba(11, 34, 61, 0.16) !important;
          color: #ffffff !important;
        }
        .hkn-training-page .hkn-training__routine-card:hover {
          transform: translateY(-4px) !important;
          box-shadow: 0 18px 34px rgba(11, 34, 61, 0.24) !important;
        }
        .hkn-training-page .hkn-training__routine-top span {
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__routine-top svg {
          background: rgba(247, 210, 41, 0.16) !important;
          color: #f7d229 !important;
        }
        .hkn-training-page .hkn-training__routine-time {
          background: rgba(247, 210, 41, 0.16) !important;
          color: #f7d229 !important;
          border: 1px solid rgba(247, 210, 41, 0.35) !important;
        }
        .hkn-training-page .hkn-training__routine-card h3 {
          color: #ffffff !important;
        }
        .hkn-training-page .hkn-training__routine-card ul {
          border-top: 1px solid rgba(255, 255, 255, 0.14) !important;
        }
        .hkn-training-page .hkn-training__routine-card ul li {
          color: #e2e8f0 !important;
        }
        .hkn-training-page .hkn-training__routine-card ul li svg {
          color: #f7d229 !important;
        }

      
        /* MATCH 03 HEADING SIZE TO OTHER SECTION HEADINGS */
        .hkn-training-page .hkn-training__routine h2 {
          font-size: clamp(2.4rem, 4.2vw, 3.6rem) !important;
          line-height: 1.04 !important;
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
