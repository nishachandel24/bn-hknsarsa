import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function forceScrollToTop() {
  window.scrollTo(0, 0)
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
  const root = document.getElementById('root')
  if (root) root.scrollTop = 0
}

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    if (hash) {
      const timer = setTimeout(() => {
        const el = document.querySelector(hash)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 60)
      return () => clearTimeout(timer)
    }

    forceScrollToTop()
    const raf = requestAnimationFrame(forceScrollToTop)
    const t = setTimeout(forceScrollToTop, 80)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(t)
    }
  }, [pathname, hash, key])

  return null
}
