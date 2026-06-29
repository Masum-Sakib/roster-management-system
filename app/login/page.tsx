'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Login failed')
        setLoading(false)
        return
      }

      router.push('/roster')
      router.refresh()
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--color-bg-page)',
    }}>
     <form onSubmit={handleSubmit} style={{
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-light)',
        borderRadius: 'var(--radius-lg)',
        padding: '32px 28px',
        width: '320px',
        maxWidth: '90vw',
        boxSizing: 'border-box',
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          background: 'var(--color-primary)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontWeight: 700,
          fontSize: '16px',
          marginBottom: '16px',
        }}>R</div>

        <div style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-text-heading)', marginBottom: '4px' }}>
          RosterApp
        </div>
        <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '22px' }}>
          Sign in to manage the roster
        </div>

        <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-heading)', display: 'block', marginBottom: '6px' }}>
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-light)',
            fontSize: '14px',
            marginBottom: '14px',
            background: 'var(--color-bg-card)',
            color: 'var(--color-text-body)',
            boxSizing: 'border-box',
          }}
        />

        {error && (
          <div style={{ fontSize: '12px', color: '#A32D2D', marginBottom: '14px' }}>{error}</div>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            background: 'var(--color-primary)',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 500,
            cursor: loading ? 'default' : 'pointer',
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}