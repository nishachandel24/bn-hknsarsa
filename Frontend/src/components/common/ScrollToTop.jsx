import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function forceScrollToTop() {
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  } catch {
    window.scrollTo(0, 0)
  }
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
  const root = document.getElementById('root')
  if (root) root.scrollTop = 0
  const main = document.querySelector('main')
  if (main && main.scrollTop) main.scrollTop = 0
}

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
  }, [])

  useLayoutEffect(() => {
    if (hash) {
      const timer = setTimeout(() => {
        const el = document.querySelector(hash)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 60)
      return () => clearTimeout(timer)
    }

    forceScrollToTop()
    const raf = requestAnimationFrame(forceScrollToTop)
    const t1 = setTimeout(forceScrollToTop, 60)
    const t2 = setTimeout(forceScrollToTop, 180)
    const t3 = setTimeout(forceScrollToTop, 380)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [pathname, hash, key])

  return null
}
