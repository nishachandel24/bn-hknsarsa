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
    const prevBody = document.body.style.overflow
    const prevHtml = document.documentElement.style.overflow
    if (selectedItem) {
      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = prevBody
      document.documentElement.style.overflow = prevHtml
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
                <span className={`hkn-gallery__card-image ${item.category.endsWith('-certificates') ? 'is-certificate' : ''}`}><img decoding="async" loading="lazy" src={item.src} alt={item.title} loading="lazy" /><span className="hkn-gallery__card-open"><RiImage2Line /></span></span>
                <span className="hkn-gallery__card-info"><small>{item.category.replaceAll('-', ' ')}</small><strong>{item.title}</strong><span>{item.description}</span></span>
              </button>
            ))}
          </div>
        </section>
      </main>

      {selectedItem && (
        <div className="hkn-gallery__lightbox" role="dialog" aria-modal="true" aria-label={`${selectedItem.title} preview`} style={{ touchAction: 'none', overscrollBehavior: 'contain' }}
          onTouchStart={(e) => {
            if (e.touches.length !== 1) return
            e.currentTarget.dataset.tx = String(e.touches[0].clientX)
            e.currentTarget.dataset.ty = String(e.touches[0].clientY)
            e.currentTarget.dataset.sw = ''
          }}
          onTouchMove={(e) => {
            if (e.touches.length !== 1) return
            const sx = Number(e.currentTarget.dataset.tx)
            const sy = Number(e.currentTarget.dataset.ty)
            if (Number.isNaN(sx) || Number.isNaN(sy)) return
            const dx = e.touches[0].clientX - sx
            const dy = e.touches[0].clientY - sy
            if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
              e.currentTarget.dataset.sw = '1'
            }
          }}
          onTouchEnd={(e) => {
            const el = e.currentTarget
            const sx = Number(el.dataset.tx)
            const sy = Number(el.dataset.ty)
            const sw = el.dataset.sw
            delete el.dataset.tx
            delete el.dataset.ty
            delete el.dataset.sw
            if (Number.isNaN(sx) || Number.isNaN(sy)) return
            if (!e.changedTouches.length) return
            const dx = e.changedTouches[0].clientX - sx
            const dy = e.changedTouches[0].clientY - sy
            if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 55) {
              e.stopPropagation()
              setSelectedItem(null)
            } else if (Math.abs(dx) >= Math.abs(dy) && Math.abs(dx) > 45) {
              e.stopPropagation()
              if (dx > 0) showPrevious()
              else showNext()
            } else if (sw) {
              e.stopPropagation()
            }
          }}
          onTouchCancel={(e) => {
            delete e.currentTarget.dataset.tx
            delete e.currentTarget.dataset.ty
            delete e.currentTarget.dataset.sw
          }} onClick={() => setSelectedItem(null)}>
          <button className="hkn-gallery__lightbox-close" type="button" aria-label="Close preview" onClick={() => setSelectedItem(null)}><RiCloseLine /></button>
          <button className="hkn-gallery__lightbox-arrow hkn-gallery__lightbox-arrow--left" type="button" aria-label="Previous image" onClick={(event) => { event.stopPropagation(); showPrevious() }}><RiArrowLeftLine /></button>
          <figure onClick={(event) => event.stopPropagation()}>
            <img decoding="async" loading="lazy" src={selectedItem.src} alt={selectedItem.title} />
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
