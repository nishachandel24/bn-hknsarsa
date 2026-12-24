import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { RiBellLine, RiCheckDoubleLine, RiCloseLine } from 'react-icons/ri'
import { useAuth } from '../../context/AuthContext'

const rawBase = (import.meta.env.VITE_API_URL || 'https://bn-hknsarsa-backend.onrender.com/api').replace(/\/+$/, '')
const API_BASE = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`

export default function NotificationsBell() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [banner, setBanner] = useState(null)
  const dismissedRef = useRef(new Set())
  const wrapRef = useRef(null)

  const getToken = () => window.localStorage.getItem('token') || ''

  const fetchNotifications = useCallback(async () => {
    const token = getToken()
    if (!user || !token) return
    try {
      const res = await fetch(`${API_BASE}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) return
      const data = await res.json()
      const list = Array.isArray(data.notifications) ? data.notifications : []
      setItems(list)
      setUnreadCount(Number(data.unreadCount || 0))

      const urgent = list.find(
        (n) =>
          !n.read &&
          !dismissedRef.current.has(n._id) &&
          (n.type === 'verification' || n.type === 'verification_rejected')
      )
      if (urgent) setBanner(urgent)
    } catch {
      // silent retry on next poll
    }
  }, [user])

  useEffect(() => {
    if (!user) {
      setItems([])
      setUnreadCount(0)
      setBanner(null)
      return undefined
    }
    fetchNotifications()
    const id = setInterval(fetchNotifications, 25000)
    return () => clearInterval(id)
  }, [user, fetchNotifications])

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const markRead = async (id) => {
    const token = getToken()
    if (!token || !id) return
    dismissedRef.current.add(id)
    setItems((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)))
    setUnreadCount((c) => Math.max(0, c - 1))
    if (banner?._id === id) setBanner(null)
    try {
      await fetch(`${API_BASE}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      })
    } catch {}
  }

  const markAllRead = async () => {
    const token = getToken()
    if (!token) return
    items.forEach((n) => dismissedRef.current.add(n._id))
    setItems((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
    setBanner(null)
    try {
      await fetch(`${API_BASE}/notifications/read-all`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
    } catch {}
  }

  if (!user) return null

  const isApprovedBanner = banner?.type === 'verification'

  return (
    <>
      <div ref={wrapRef} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Notifications"
          style={{
            position: 'relative',
            width: '38px',
            height: '38px',
            borderRadius: '999px',
            border: '1px solid #cbd5e1',
            background: '#ffffff',
            color: '#0b223d',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <RiBellLine size={18} />
          {unreadCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                minWidth: '18px',
                height: '18px',
                padding: '0 5px',
                borderRadius: '999px',
                background: '#dc2626',
                color: '#fff',
                fontSize: '10.5px',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid #fff',
              }}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {open && (
          <div
            style={{
              position: 'absolute',
              top: '46px',
              right: 0,
              width: '320px',
              maxWidth: '88vw',
              background: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 18px 42px rgba(11, 34, 61, 0.16)',
              zIndex: 10001,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '12px 16px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#f8fafc',
              }}
            >
              <strong style={{ fontSize: '13.5px', color: '#0b223d' }}>Notifications</strong>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#0369a1',
                    fontSize: '12px',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <RiCheckDoubleLine size={14} /> Mark all read
                </button>
              )}
            </div>
            <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
              {items.length === 0 ? (
                <p style={{ padding: '20px 16px', margin: 0, fontSize: '13px', color: '#64748b', textAlign: 'center' }}>
                  No notifications yet.
                </p>
              ) : (
                items.map((n) => (
                  <button
                    key={n._id}
                    type="button"
                    onClick={() => {
                      markRead(n._id)
                      setOpen(false)
                      if (n.type === 'verification' || n.type === 'verification_rejected') {
                        navigate('/profile?tab=id-card')
                      }
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      border: 'none',
                      borderBottom: '1px solid #f1f5f9',
                      padding: '12px 16px',
                      background: n.read ? '#ffffff' : '#eff6ff',
                      cursor: 'pointer',
                      display: 'block',
                    }}
                  >
                    <div style={{ fontSize: '13px', lineHeight: 1.45, color: '#0f172a', fontWeight: n.read ? 500 : 700 }}>
                      {n.message}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                      {new Date(n.createdAt).toLocaleString()}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {banner && (
        <div
          role="alert"
          style={{
            position: 'fixed',
            top: '112px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10050,
            width: 'min(92vw, 540px)',
            background: isApprovedBanner ? '#0b223d' : '#7f1d1d',
            color: '#ffffff',
            border: isApprovedBanner ? '2px solid #f7d229' : '2px solid #fca5a5',
            borderRadius: '16px',
            padding: '16px 18px',
            boxShadow: '0 20px 44px rgba(11, 34, 61, 0.28)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '14.5px', fontWeight: 800, color: isApprovedBanner ? '#f7d229' : '#fecaca', marginBottom: '4px' }}>
              {isApprovedBanner ? 'Registration Verified!' : 'Verification Update Needed'}
            </div>
            <div style={{ fontSize: '13px', lineHeight: 1.5, color: '#f8fafc' }}>
              {banner.message}
            </div>
            <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  markRead(banner._id)
                  navigate('/profile?tab=id-card')
                }}
                style={{
                  border: 'none',
                  borderRadius: '999px',
                  padding: '6px 14px',
                  background: isApprovedBanner ? '#f7d229' : '#ffffff',
                  color: '#0b223d',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {isApprovedBanner ? 'View Verified Profile & ID' : 'Open Profile'}
              </button>
              <button
                type="button"
                onClick={() => markRead(banner._id)}
                style={{
                  border: '1px solid rgba(255,255,255,0.4)',
                  borderRadius: '999px',
                  padding: '6px 12px',
                  background: 'transparent',
                  color: '#ffffff',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Got it
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close notification"
            onClick={() => markRead(banner._id)}
            style={{
              border: 'none',
              background: 'transparent',
              color: '#ffffff',
              cursor: 'pointer',
              padding: '2px',
            }}
          >
            <RiCloseLine size={20} />
          </button>
        </div>
      )}
    </>
  )
}
