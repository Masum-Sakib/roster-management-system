'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useCycle } from '@/lib/CycleContext'

const NAV_LINKS = [
  { label: 'Roster', href: '/roster' },
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Absences', href: '/absences' },
  { label: 'Settings', href: '/settings' },
]

const STATUS_DOT: Record<string, string> = {
  DRAFT: '#BA7517',
  ACTIVE: '#1D9E75',
  CLOSED: '#888780',
}

const BADGE_STYLES: Record<string, { bg: string; text: string }> = {
  DRAFT:  { bg: '#854F0B', text: '#FAEEDA' },
  ACTIVE: { bg: '#0F6E56', text: '#E1F5EE' },
  CLOSED: { bg: '#444441', text: '#D3D1C7' },
}

export default function Navbar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [cycleMenuOpen, setCycleMenuOpen] = useState(false)
  const { cycles, selectedCycle, setSelectedCycleId, loading } = useCycle()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/login'
  }

  return (
    <nav style={{ background: 'var(--color-navy)', padding: '0 16px', position: 'sticky', top: 0, zIndex: 40 }}>
      <div style={{ display: 'flex', alignItems: 'center', height: '52px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <div style={{ width: '28px', height: '28px', background: 'var(--color-primary)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#fff', fontWeight: 700 }}>R</div>
          <span style={{ color: 'var(--color-light)', fontSize: '14px', fontWeight: 600 }}>RosterApp</span>
        </div>

        <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '2px', flex: 1, marginLeft: '24px' }}>
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
            return (
              <Link key={link.href} href={link.href} style={{
                padding: '6px 14px', borderRadius: '6px', fontSize: '13px',
                fontWeight: isActive ? 500 : 400,
                color: isActive ? '#fff' : 'var(--color-light)',
                background: isActive ? 'var(--color-primary)' : 'transparent',
                textDecoration: 'none',
              }}>{link.label}</Link>
            )
          })}
        </div>

       {!loading && selectedCycle && (
          <div className="desktop-nav" style={{ position: 'relative', marginRight: '12px' }}>
            <button
              onClick={() => setCycleMenuOpen(!cycleMenuOpen)}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 500,
                background: BADGE_STYLES[selectedCycle.status].bg,
                color: BADGE_STYLES[selectedCycle.status].text,
                border: 'none', borderRadius: '6px',
                padding: '5px 10px', cursor: 'pointer',
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: BADGE_STYLES[selectedCycle.status].text, flexShrink: 0 }} />
              {selectedCycle.status === 'ACTIVE' ? selectedCycle.label : `${selectedCycle.status === 'DRAFT' ? 'Draft' : 'Closed'} · ${selectedCycle.label}`}
              <span style={{ fontSize: '9px', opacity: 0.7 }}>▾</span>
            </button>

            {cycleMenuOpen && (
              <div style={{
                position: 'absolute', top: '36px', right: 0, minWidth: '220px',
                background: 'var(--color-bg-card)', border: '1px solid var(--color-light)',
                borderRadius: 'var(--radius-md)', boxShadow: '0 8px 24px rgba(38,43,64,0.18)',
                zIndex: 50, overflow: 'hidden',
              }}>
               {cycles.map((cycle) => (
                  <div
                    key={cycle.id}
                    onClick={() => { setSelectedCycleId(cycle.id); setCycleMenuOpen(false) }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 12px',
                      fontSize: '12px', cursor: 'pointer',
                      background: cycle.id === selectedCycle.id ? 'var(--color-surface)' : 'transparent',
                      color: 'var(--color-text-heading)',
                      borderBottom: '1px solid var(--color-surface)',
                    }}
                  >
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: STATUS_DOT[cycle.status], flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500 }}>{cycle.label}</div>
                      <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>{cycle.status} · {cycle.cycleRef}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <button onClick={handleLogout} className="desktop-nav" style={{
          fontSize: '12px', color: 'var(--color-light)', background: 'none',
          border: '1px solid var(--color-secondary)', borderRadius: '6px',
          padding: '5px 12px', cursor: 'pointer', flexShrink: 0,
        }}>Sign out</button>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="mobile-toggle"
          aria-label="Toggle menu"
          style={{ display: 'none', marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--color-light)', fontSize: '22px', cursor: 'pointer', padding: '4px 8px' }}
        >{menuOpen ? '✕' : '☰'}</button>
      </div>

      {menuOpen && (
        <div className="mobile-menu" style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '8px 0 16px', borderTop: '1px solid var(--color-secondary)' }}>
          {!loading && selectedCycle && (
            <div style={{ padding: '8px 12px', marginBottom: '4px' }}>
              <div style={{ fontSize: '11px', color: 'var(--color-light)', opacity: 0.7, marginBottom: '6px' }}>Roster cycle</div>
              <select
                value={selectedCycle.id}
                onChange={(e) => setSelectedCycleId(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--color-secondary)', background: 'var(--color-navy)', color: 'var(--color-light)', fontSize: '13px' }}
              >
                {cycles.map(c => <option key={c.id} value={c.id}>{c.label} ({c.status})</option>)}
              </select>
            </div>
          )}
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
            return (
              <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} style={{
                padding: '10px 12px', borderRadius: '6px', fontSize: '14px',
                fontWeight: isActive ? 500 : 400,
                color: isActive ? '#fff' : 'var(--color-light)',
                background: isActive ? 'var(--color-primary)' : 'transparent',
                textDecoration: 'none',
              }}>{link.label}</Link>
            )
          })}
          <button onClick={handleLogout} style={{ textAlign: 'left', fontSize: '14px', color: 'var(--color-light)', background: 'none', border: '1px solid var(--color-secondary)', borderRadius: '6px', padding: '10px 12px', marginTop: '6px', cursor: 'pointer' }}>Sign out</button>
        </div>
      )}

      <style>{`
        @media (max-width: 720px) {
          .desktop-nav { display: none !important; }
          .mobile-toggle { display: block !important; }
        }
      `}</style>
    </nav>
  )
}