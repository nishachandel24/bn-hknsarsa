import { useState } from 'react'
import {
  RiCompass3Line,
  RiExternalLinkLine,
  RiMapPin2Line,
  RiNavigationLine,
  RiPhoneLine,
  RiTimeLine,
  RiMailLine,
} from 'react-icons/ri'
import './hknSarsaMapSection.css'

const HKN_COORDS = '29.9308435,76.6681908'
const HKN_QUERY = encodeURIComponent(HKN_COORDS)
const PIN_MAP_URL = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3456.8!2d76.6681908!3d29.9308435!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390e3d8789ee73fb%3A0x382baa51ab9f50e6!2sHandball%20Khel%20Nursery%20Sarsa!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin'

const HknSarsaMapSection = () => {
  const [origin, setOrigin] = useState('')
  const [manualAddress, setManualAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [statusNote, setStatusNote] = useState('')

  const mapSrc = origin
    ? `https://maps.google.com/maps?saddr=${encodeURIComponent(origin)}&daddr=${HKN_QUERY}&output=embed`
    : PIN_MAP_URL

  const navUrl = origin
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${HKN_QUERY}&travelmode=driving`
    : 'https://maps.app.goo.gl/zqUWKuSEVGMfUAq37'

  const handleUseMyLocation = () => {
    setError('')
    setStatusNote('')

    if (!navigator.geolocation) {
      setError('Location services are not supported in this browser. Please enter your city or address below.')
      return
    }

    setLoading(true)
    const onOk = (position) => {
      const { latitude, longitude } = position.coords
      setOrigin(`${latitude.toFixed(6)},${longitude.toFixed(6)}`)
      setStatusNote('Location detected! Showing the route to HKN Sarsa. Open Google Maps below for live ETA and turn-by-turn timing.')
      setLoading(false)
    }
    const onFail = (geoErr) => {
      setLoading(false)
      setError(geoErr.code === 1
        ? 'Location permission is turned off. Please allow location access in your browser, or type your city/address below.'
        : 'Could not detect your current location. Please open in Chrome with GPS on, or type your city/address below.')
    }
    navigator.geolocation.getCurrentPosition(
      onOk,
      (err) => err.code === 1 ? onFail(err) : navigator.geolocation.getCurrentPosition(onOk, onFail, { enableHighAccuracy: false, timeout: 15000, maximumAge: 120000 }),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    )
  }

  const handleManualRoute = (e) => {
    e.preventDefault()
    const trimmed = manualAddress.trim()
    if (!trimmed) {
      setError('Please enter your village, city, or starting address.')
      return
    }
    setError('')
    setOrigin(trimmed)
    setStatusNote(`Showing route from "${trimmed}" to HKN Sarsa. Open Google Maps below for live travel timing and turn-by-turn directions.`)
  }

  const resetMap = () => {
    setOrigin('')
    setManualAddress('')
    setError('')
    setStatusNote('')
  }

  return (
    <section className="hkn-map-section" aria-labelledby="hkn-map-title">
      <div className="hkn-map-heading">
        <span className="hkn-map-eyebrow"><RiMapPin2Line /> Find the Nursery</span>
        <h2 id="hkn-map-title">Visit HKN Sarsa Ground</h2>
        <p>
          Located in the heart of VPO Sarsa (Pehowa, Kurukshetra), our handball nursery welcomes aspiring
          athletes, parents, and visiting teams. Use the map below to locate our ground or generate a direct
          route with live travel timing from your current location.
        </p>
      </div>

      <div className="hkn-map-grid">
        {/* Highlighted Map */}
        <div className="hkn-map-frame-card">
          <div className="hkn-map-badge">
            <RiMapPin2Line size={14} /> {origin ? 'Route to HKN Sarsa' : 'HKN Sarsa · Pin Location'}
          </div>
          <iframe
            className="hkn-map-iframe"
            title="HKN Sarsa Ground Location Map"
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        {/* Rich Info & Directions Side Panel */}
        <aside className="hkn-map-side">
          <div>
            <h3>Plan Your Visit</h3>
            <p className="hkn-map-side-intro">
              Stop by during training hours for admissions, trial enquiries, or to meet Coach Rajender Kumar.
            </p>
          </div>

          <div className="hkn-map-info-list">
            <div className="hkn-map-info-item">
              <RiMapPin2Line />
              <span>
                <strong>Ground Address</strong>
                Handball Khel Nursery Sarsa<br />Sarsa, Pehowa, Haryana 136128<br />Plus Code: WMJ9+87
              </span>
            </div>
            <div className="hkn-map-info-item">
              <RiTimeLine />
              <span>
                <strong>Training &amp; Visiting Timings</strong>
                Opens 4:30 PM (Evening Sessions)<br />
                Saturday Open Scrimmages · 4:30 PM
              </span>
            </div>
            <div className="hkn-map-info-item">
              <RiPhoneLine />
              <span>
                <strong>Office Contact</strong>
                +91 98964 50005
              </span>
            </div>
            <div className="hkn-map-info-item">
              <RiMailLine />
              <span>
                <strong>Office Email</strong>
                hknsarsa@gmail.com
              </span>
            </div>
          </div>

          <div className="hkn-map-route-box">
            <p>
              <strong>Get Directions from Your Location:</strong> Turn on your device location so we can map
              your route directly to HKN Sarsa with live travel timing.
            </p>

            <button
              type="button"
              className="hkn-map-btn-primary"
              onClick={handleUseMyLocation}
              disabled={loading}
            >
              <RiNavigationLine size={16} />
              {loading ? 'Detecting location…' : 'Show Path from My Location'}
            </button>

            <form className="hkn-map-manual" onSubmit={handleManualRoute}>
              <input
                type="text"
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                placeholder="Or enter your city / address"
              />
              <button type="submit"><RiCompass3Line size={16} /></button>
            </form>

            {error && <p className="hkn-map-error" role="alert">{error}</p>}
            {statusNote && <p className="hkn-map-success" role="status">{statusNote}</p>}

            <a
              className="hkn-map-btn-link"
              href={navUrl}
              target="_blank"
              rel="noreferrer"
            >
              <RiExternalLinkLine size={15} />
              {origin ? 'Open Live ETA & Turn-by-Turn Timing' : 'Open HKN Sarsa in Google Maps'}
            </a>

            {origin && (
              <button type="button" className="hkn-map-btn-reset" onClick={resetMap}>
                Reset to HKN Sarsa Pin
              </button>
            )}
          </div>
        </aside>
      </div>
    </section>
  )
}

export default HknSarsaMapSection
