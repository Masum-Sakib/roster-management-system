'use client'

import { usePathname } from 'next/navigation'
import Navbar from './Navbar'
import { useCycle } from '@/lib/CycleContext'

export default function NavbarWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { selectedCycle, cycles, setSelectedCycleId, loading } = useCycle()

  // Login page — no navbar, just render the page content
  if (pathname === '/login') {
    return <>{children}</>
  }

  const activeCycle        = cycles.find(c => c.status === 'ACTIVE')
  const isViewingNonActive = !loading && selectedCycle && selectedCycle.status !== 'ACTIVE'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />

      {/* Non-active cycle banner */}
      {isViewingNonActive && (
        <div style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          gap:            '8px',
          padding:        '8px 16px',
          fontSize:       '12px',
          fontFamily:     'var(--font-body)',
          fontWeight:     400,
          background:     selectedCycle!.status === 'DRAFT' ? '#FAEEDA' : '#F1EFE8',
          color:          selectedCycle!.status === 'DRAFT' ? '#633806' : '#444441',
          textAlign:      'center',
          flexShrink:     0,
        }}>
          <span>
            You&apos;re viewing{' '}
            <strong style={{ fontWeight: 700 }}>
              {selectedCycle!.label}
            </strong>
            {' '}
            ({selectedCycle!.status === 'DRAFT'
              ? 'draft — not yet live'
              : 'closed — archived'})
            {' '}— not the live roster.
          </span>

          {activeCycle && (
            <button
              onClick={() => setSelectedCycleId(activeCycle.id)}
              style={{
                background:     'none',
                border:         'none',
                color:          'inherit',
                textDecoration: 'underline',
                fontSize:       '12px',
                cursor:         'pointer',
                fontWeight:     700,
                padding:        0,
                fontFamily:     'var(--font-body)',
              }}
            >
              Switch to active cycle
            </button>
          )}
        </div>
      )}

      {/* Page content */}
      <div style={{ flex: 1 }}>
        {children}
      </div>
    </div>
  )
}