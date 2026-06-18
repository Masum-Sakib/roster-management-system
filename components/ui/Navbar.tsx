'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_LINKS = [
  { label: 'Roster', href: '/roster' },
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Absences', href: '/absences' },
  { label: 'Settings', href: '/settings' },
]

export default function Navbar() {
  const pathname = usePathname()

  return (
    <nav style={{
      background: 'var(--color-navy)',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      gap: '0',
      height: '52px',
      position: 'sticky',
      top: 0,
      zIndex: 40,
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginRight: '32px',
        flexShrink: 0,
      }}>
        <div style={{
          width: '28px',
          height: '28px',
          background: 'var(--color-primary)',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '14px',
          color: '#fff',
          fontWeight: 700,
        }}>R</div>
        <span style={{
          color: 'var(--color-light)',
          fontSize: '14px',
          fontWeight: 600,
          letterSpacing: '0.02em',
        }}>RosterApp</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flex: 1 }}>
        {NAV_LINKS.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
          return (
            <Link
              key={link.href}
              href={link.href}
              style={{
                padding: '6px 14px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: isActive ? 500 : 400,
                color: isActive ? '#fff' : 'var(--color-light)',
                background: isActive ? 'var(--color-primary)' : 'transparent',
                textDecoration: 'none',
                transition: 'background 0.15s, color 0.15s',
              }}
            >
              {link.label}
            </Link>
          )
        })}
      </div>

      <div style={{
        fontSize: '12px',
        color: 'var(--color-light)',
        opacity: 0.6,
        flexShrink: 0,
      }}>
        4-week cycle · Jun 2026
      </div>
    </nav>
  )
}