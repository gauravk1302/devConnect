'use client'
import { useState } from 'react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (data.success) setSent(true)
      else setError(data.message || 'Something went wrong')
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', 
      backgroundColor: '#000000',
      display: 'flex', 
      fontFamily: 'sans-serif',
      flexWrap: 'wrap'
    }}>
      
      {/* Left Side: Illustration */}
      <div style={{
        flex: '1 1 50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        boxSizing: 'border-box'
      }}>
        <img 
          src="/forgot-password.svg" 
          alt="Forgot Password Graphic" 
          style={{ width: '100%', maxWidth: '500px', height: 'auto' }} 
        />
      </div>

      {/* Right Side: Form */}
      <div style={{
        flex: '1 1 50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1rem',
        boxSizing: 'border-box'
      }}>
        <div style={{ width: '100%', maxWidth: '440px' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 500, color: '#FFFFFF', marginBottom: '6px' }}>
            Reset your password
          </h1>
          <p style={{ fontSize: '14px', color: '#A1A1AA', marginBottom: '2rem' }}>
            Enter your email and we'll send you a reset link.
          </p>

          <div style={{
            backgroundColor: '#000000', border: '1px solid #2A2A3A',
            borderRadius: '16px', padding: '2rem',
          }}>
            {sent ? (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                {/* Clean SVG Mail Icon */}
                <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#F5E827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2"></rect>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                  </svg>
                </div>
                <p style={{ color: '#FFFFFF', fontWeight: 500, marginBottom: '8px' }}>Check your inbox</p>
                <p style={{ color: '#A1A1AA', fontSize: '14px' }}>
                  If <strong style={{ color: '#F5E827' }}>{email}</strong> exists, a reset link has been sent.
                </p>
              </div>
            ) : (
              <>
                {error && (
                  <div style={{
                    backgroundColor: '#1A0505', border: '1px solid #E24B4A',
                    borderRadius: '8px', padding: '10px 14px',
                    fontSize: '13px', color: '#E24B4A', marginBottom: '1rem',
                  }}>
                    {error}
                  </div>
                )}
                <form onSubmit={handleSubmit}>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#A1A1AA', marginBottom: '6px' }}>
                      Email address
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="email" required value={email} onChange={e => setEmail(e.target.value)}
                        placeholder="jane@example.com"
                        style={{
                          width: '100%', backgroundColor: '#000000', border: '1px solid #2A2A3A',
                          borderRadius: '10px', padding: '11px 14px', fontSize: '14px', 
                          color: '#FFFFFF', outline: 'none', boxSizing: 'border-box',
                        }}
                        onFocus={e => (e.target.style.borderColor = '#F5E827')}
                        onBlur={e => (e.target.style.borderColor = '#2A2A3A')}
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={loading} style={{
                    width: '100%', backgroundColor: loading ? '#A89B00' : '#F5E827', color: '#050505',
                    border: 'none', borderRadius: '10px', padding: '13px', transition: 'background-color 0.15s',
                    fontSize: '15px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
                  }}>
                    {loading ? 'Sending...' : 'Send reset link'}
                  </button>
                </form>
              </>
            )}
          </div>

          <p style={{ textAlign: 'center', fontSize: '13px', color: '#A1A1AA', marginTop: '1.25rem' }}>
            <Link href="/login" style={{ color: '#F5E827', textDecoration: 'none', fontWeight: 500 }}>
              ← Back to sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}