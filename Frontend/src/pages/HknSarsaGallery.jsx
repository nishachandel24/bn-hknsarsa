import HknSarsaHeader from '../components/layout/HknSarsaHeader'
import HknSarsaFooter from '../components/layout/HknSarsaFooter'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa'
import { FaThreads, FaXTwitter } from 'react-icons/fa6'
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiArrowRightUpLine,
  RiCloseLine,
  RiImage2Line,
  RiMapPin2Line,
  RiMenu3Line,
} from 'react-icons/ri'
import logo from '../assets/HKNSarsa/brand/logo.png'
import './hknSarsaHome.css'
import './hknSarsaGallery.css'

const achievementAssets = import.meta.glob('../assets/HKNSarsa/achievements/*', { eager: true, query: '?url', import: 'default' })
const coachCertificateAssets = import.meta.glob('../assets/HKNSarsa/certificates/coaches/*', { eager: true, query: '?url', import: 'default' })
const playerCertificateAssets = import.meta.glob('../assets/HKNSarsa/certificates/players/*', { eager: true, query: '?url', import: 'default' })
const heroAssets = import.meta.glob('../assets/HKNSarsa/hero/*', { eager: true, query: '?url', import: 'default' })
const recognitionAssets = import.meta.glob('../assets/HKNSarsa/recognition/*', { eager: true, query: '?url', import: 'default' })
const trainingAssets = import.meta.glob('../assets/HKNSarsa/training/*', { eager: true, query: '?url', import: 'default' })

const findAsset = (assets, fileName) => Object.entries(assets).find(([path]) => path.endsWith(`/${fileName}`))?.[1]

const getStoredHighlights = () => {
  try {
    const stored = JSON.parse(window.localStorage.getItem('hknSarsaCustomHighlights')) || []
    return stored.filter((item) => item.imageUrl).map((item) => ({ ...item, src: item.imageUrl, category: item.category || 'recognition', title: item.title, description: item.description }))
  } catch {
    return []
  }
}

const numberedItems = (assets, fileNames, category, title, description) => fileNames.map((fileName, index) => ({
  id: `${category}-${fileName}`,
  src: findAsset(assets, fileName),
  category,
  title: `${title} ${index + 1}`,
  description,
})).filter((item) => item.src)

const galleryItems = [
  ...numberedItems(achievementAssets, [
    'achievement-01.jpeg', 'achievement-02.jpeg', 'achievement-03.jpeg', 'achievement-04.jpg', 'achievement-05.jpg',
    'achievement-06.jpeg', 'achievement-07.jpeg', 'achievement-08.jpeg', 'achievement-09.jpeg', 'achievement-10.jpeg',
  ], 'achievements', 'Achievement', 'A proud moment from the HKN Sarsa journey.'),
  ...numberedItems(trainingAssets, ['training-01.jpeg', 'training-02.jpeg', 'training-03.jpeg'], 'training', 'Training moment', 'Learning, teamwork, and confidence on the field.'),
  ...numberedItems(heroAssets, [
    'home-slide-1.png', 'home-slide-2.png', 'home-slide-3.png', 'home-slide-4.png',
    'outdoor-team.png', 'outdoor-team-2.png', 'outdoor-team-3.png', 'team.jpg',
  ], 'team', 'Team moment', 'The HKN Sarsa community growing together.'),
  ...numberedItems(recognitionAssets, ['award-feature.jpg', 'press-feature.png'], 'recognition', 'Recognition', 'Celebrating the people and work behind HKN Sarsa.'),
  ...numberedItems(playerCertificateAssets, [
    'hknsarsa-cert-1.jpg', 'hknsarsa-cert-2.jpg', 'hknsarsa-cert-3.png', 'hknsarsa-cert-4.png',
    'hknsarsa-cert-5.png', 'hknsarsa-cert-6.png', 'hknsarsa-cert-7.png', 'hknsarsa-cert-8.png',
  ], 'player-certificates', 'Player certificate', 'A certificate celebrating an athlete’s participation and progress.'),
  ...numberedItems(coachCertificateAssets, [
    'hknsarsa-coach-cert-1.jpg', 'hknsarsa-coach-cert-2.jpg', 'hknsarsa-coach-cert-3.jpg', 'hknsarsa-coach-cert-4.jpg',
    'hknsarsa-coach-cert-5.jpg', 'hknsarsa-coach-cert-6.jpg', 'hknsarsa-coach-cert-7.jpg', 'hknsarsa-coach-cert-8.jpg',
    'hknsarsa-coach-cert-9.jpg', 'hknsarsa-coach-cert-10.jpg',
  ], 'coach-certificates', 'Coach certificate', 'Recognising learning, commitment, and coaching excellence.'),
].filter((item) => item.src)

const filters = [
  { id: 'all', label: 'All moments' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'training', label: 'Training' },
  { id: 'team', label: 'Team moments' },
  { id: 'recognition', label: 'Recognition' },
  { id: 'certificates', label: 'All certificates' },
  { id: 'player-certificates', label: 'Player certificates' },
  { id: 'coach-certificates', label: 'Coach certificates' },
]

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

const HknSarsaGallery = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedItem, setSelectedItem] = useState(null)
  const [customHighlights] = useState(getStoredHighlights)

  const filteredItems = useMemo(() => {
    const allItems = [...galleryItems, ...customHighlights]
    if (activeFilter === 'all') return allItems
    if (activeFilter === 'certificates') return allItems.filter((item) => item.category.endsWith('-certificates'))
    return allItems.filter((item) => item.category === activeFilter)
  }, [activeFilter, customHighlights])

  const selectedIndex = selectedItem ? filteredItems.findIndex((item) => item.id === selectedItem.id) : -1

  const showPrevious = useCallback(() => {
    if (selectedIndex < 0) return
    setSelectedItem(filteredItems[(selectedIndex - 1 + filteredItems.length) % filteredItems.length])
  }, [filteredItems, selectedIndex])

  const showNext = useCallback(() => {
    if (selectedIndex < 0) return
    setSelectedItem(filteredItems[(selectedIndex + 1) % filteredItems.length])
  }, [filteredItems, selectedIndex])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!selectedItem) return
      if (event.key === 'Escape') setSelectedItem(null)
      if (event.key === 'ArrowLeft') showPrevious()
      if (event.key === 'ArrowRight') showNext()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = selectedItem ? 'hidden' : ''
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [selectedItem, showNext, showPrevious])

  return (
    <div className="hkn-home hkn-gallery-page">
      <HknSarsaHeader />

      <main>
        <section className="hkn-gallery__hero">
          <div className="hkn-gallery__hero-inner">
            <p className="hkn-home__eyebrow"><span /> HKN Sarsa / Gallery</p>
            <h1>Moments that<br /><em>move us forward.</em></h1>
            <p>Explore the people, milestones, training days, and certificates that tell the HKN Sarsa story.</p>
          </div>
        </section>

        <section className="hkn-gallery__content" id="gallery">
          <div className="hkn-gallery__filters" role="tablist" aria-label="Gallery filters">
            {filters.map((filter) => (
              <button key={filter.id} type="button" role="tab" aria-selected={activeFilter === filter.id} className={activeFilter === filter.id ? 'is-active' : ''} onClick={() => setActiveFilter(filter.id)}>
                {filter.label}
              </button>
            ))}
          </div>

          <div className="hkn-gallery__grid">
            {filteredItems.map((item) => (
              <button className="hkn-gallery__card" type="button" key={item.id} onClick={() => setSelectedItem(item)}>
                <span className={`hkn-gallery__card-image ${item.category.endsWith('-certificates') ? 'is-certificate' : ''}`}><img src={item.src} alt={item.title} loading="lazy" /><span className="hkn-gallery__card-open"><RiImage2Line /></span></span>
                <span className="hkn-gallery__card-info"><small>{item.category.replaceAll('-', ' ')}</small><strong>{item.title}</strong><span>{item.description}</span></span>
              </button>
            ))}
          </div>
        </section>
      </main>

      <footer className="hkn-home__footer" id="gallery-contact">
        <div className="hkn-home__footer-main">
          <Link to="/" className="hkn-home__footer-brand"><img src={logo} alt="HKN Sarsa logo" /><span>HKN SARSA<br /><small>Handball Khel Nursery</small></span></Link>
          <div><p className="hkn-home__footer-label">Visit the nursery</p><p>Sarsa, Pehowa<br />Kurukshetra, Haryana</p></div>
          <div><p className="hkn-home__footer-label">Reach out</p><a href="tel:+919896450005">+91 98964 50005</a><a href="mailto:hknsarsa@gmail.com">hknsarsa@gmail.com</a></div>
          <div className="hkn-home__footer-links"><p className="hkn-home__footer-label">Explore</p>{navLinks.map((link) => <Link key={link.label} to={link.to}>{link.label}</Link>)}</div>
        </div>
        <div className="hkn-home__footer-bottom"><span>© {new Date().getFullYear()} HKN Sarsa. All rights reserved.</span><span>Built for the next generation of champions.</span><div className="hkn-home__footer-socials"><a href="https://www.instagram.com/hknsarsa/" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a><a href="https://www.facebook.com/HKNSarsa/" target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebookF /></a><a href="https://www.youtube.com/@HKNSarsa" target="_blank" rel="noreferrer" aria-label="YouTube"><FaYoutube /></a><a href="https://x.com/HKNSarsa" target="_blank" rel="noreferrer" aria-label="X"><FaXTwitter /></a><a href="https://x.com/HKNSarsa" target="_blank" rel="noreferrer" aria-label="Threads"><FaThreads /></a></div></div>
      </footer>

      {selectedItem && (
        <div className="hkn-gallery__lightbox" role="dialog" aria-modal="true" aria-label={`${selectedItem.title} preview`} onClick={() => setSelectedItem(null)}>
          <button className="hkn-gallery__lightbox-close" type="button" aria-label="Close preview" onClick={() => setSelectedItem(null)}><RiCloseLine /></button>
          <button className="hkn-gallery__lightbox-arrow hkn-gallery__lightbox-arrow--left" type="button" aria-label="Previous image" onClick={(event) => { event.stopPropagation(); showPrevious() }}><RiArrowLeftLine /></button>
          <figure onClick={(event) => event.stopPropagation()}>
            <img src={selectedItem.src} alt={selectedItem.title} />
            <figcaption><strong>{selectedItem.title}</strong><span>{selectedItem.description}</span></figcaption>
          </figure>
          <button className="hkn-gallery__lightbox-arrow hkn-gallery__lightbox-arrow--right" type="button" aria-label="Next image" onClick={(event) => { event.stopPropagation(); showNext() }}><RiArrowRightLine /></button>
        </div>
      )}
          <HknSarsaFooter />
    </div>
  )
}

export default HknSarsaGallery
