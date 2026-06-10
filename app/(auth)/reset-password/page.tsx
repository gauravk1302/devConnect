'use client'
import { Suspense } from 'react'
import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'

const getStrength = (p: string) => {
  let s = 0
  if (p.length >= 8) s++
  if (/[A-Z]/.test(p)) s++
  if (/[0-9]/.test(p)) s++
  if (/[^A-Za-z0-9]/.test(p)) s++
  return s
}

export function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')

  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const strength = getStrength(form.password)
  const strengthColors = ['#E24B4A', '#EF9F27', '#F5E827', '#22C55E']

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password: form.password, confirmPassword: form.confirmPassword }),
      })
      const data = await res.json()

      if (!data.success) {
        setError(data.message || 'Reset failed')
        return
      }

      setSuccess(true)
      setTimeout(() => router.push('/login'), 2000)
    } catch {
      setError('Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#000000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
        <div style={{ textAlign: 'center', color: '#FFFFFF' }}>
          <p style={{ color: '#E24B4A', marginBottom: '1rem' }}>Invalid reset link.</p>
          <Link href="/forgot-password" style={{ color: '#F5E827', textDecoration: 'none' }}>Request a new one</Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh', backgroundColor: '#000000',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1rem', fontFamily: 'sans-serif',
    }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 500, color: '#FFFFFF', marginBottom: '6px' }}>
          Set new password
        </h1>
        <p style={{ fontSize: '14px', color: '#A1A1AA', marginBottom: '2rem' }}>
          Choose a strong password for your account.
        </p>

        <div style={{
          backgroundColor: '#000000', border: '1px solid #2A2A3A',
          borderRadius: '16px', padding: '2rem',
        }}>
          {success ? (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <p style={{ color: '#FFFFFF', fontWeight: 500 }}>Password updated!</p>
              <p style={{ color: '#A1A1AA', fontSize: '14px', marginTop: '8px' }}>Redirecting to login...</p>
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
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#A1A1AA', marginBottom: '6px' }}>
                    New password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPass ? 'text' : 'password'} required
                      value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                      placeholder="Min. 8 characters"
                      style={{
                        width: '100%', backgroundColor: '#000000', border: '1px solid #2A2A3A',
                        borderRadius: '10px', padding: '11px 50px 11px 14px', fontSize: '14px',
                        color: '#FFFFFF', outline: 'none', boxSizing: 'border-box',
                      }}
                      onFocus={e => (e.target.style.borderColor = '#F5E827')}
                      onBlur={e => (e.target.style.borderColor = '#2A2A3A')}
                    />
                    <button type="button" onClick={() => setShowPass(v => !v)} style={{
                      position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', color: '#A1A1AA',
                      fontWeight: 500,
                    }}>
                      {showPass ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {form.password.length > 0 && (
                    <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
                      {[0, 1, 2, 3].map(i => (
                        <div key={i} style={{
                          flex: 1, height: '3px', borderRadius: '2px',
                          backgroundColor: i < strength ? strengthColors[strength - 1] : '#2A2A3A',
                          transition: 'background-color 0.3s',
                        }} />
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#A1A1AA', marginBottom: '6px' }}>
                    Confirm password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="password" required
                      value={form.confirmPassword} onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                      placeholder="Re-enter password"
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
                  {loading ? 'Updating...' : 'Update password'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', backgroundColor: '#000000' }} />}>
      <ResetPasswordForm />
    </Suspense>
  )
}