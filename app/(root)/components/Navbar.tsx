'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'

interface UserData {
  firstName: string
  lastName: string
  username: string
}

export default function Navbar() {
  const [user, setUser] = useState<UserData | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) return

    fetch('/api/users/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => {
        if (data.success) setUser(data.data)
      })
      .catch(() => {})
  }, [])

  const initials = user
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : 'U'

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
      backgroundColor: 'rgba(0,0,0,0.92)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #1a1a1a',
      height: '56px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 1.5rem',
    }}>
      <Link href="/feed" style={{ textDecoration: 'none' }}>
        <span style={{ fontSize: '18px', fontWeight: 800, color: '#F5E827', letterSpacing: '-0.5px' }}>
          DevConnect
        </span>
      </Link>

      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        backgroundColor: '#0f0f0f', border: '1px solid #1a1a1a',
        borderRadius: '8px', padding: '7px 12px', width: '260px',
      }}>
        <svg width="13" height="13" fill="none" stroke="#555" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input placeholder="Search developers..." style={{
          background: 'none', border: 'none', outline: 'none',
          color: '#ffffff', fontSize: '13px', width: '100%',
        }} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>

        {/* Avatar + username */}
        <Link href="/profile" style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          textDecoration: 'none', marginLeft: '4px',
          padding: '4px 8px 4px 4px', borderRadius: '8px',
        }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#111')}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          <div style={{
            width: '30px', height: '30px', borderRadius: '50%',
            backgroundColor: '#F5E827', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '11px', fontWeight: 700,
            color: '#000', flexShrink: 0,
          }}>
            {initials}
          </div>
          {user && (
            <span style={{ fontSize: '13px', fontWeight: 500, color: '#ffffff' }}>
              {user.firstName}
            </span>
          )}
        </Link>
      </div>
    </nav>
  )
}