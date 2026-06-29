'use client'

import { usePathname } from 'next/navigation'
import Navbar from './Navbar'
import { useCycle } from '@/lib/CycleContext'

export default function NavbarWrapper() {
  const pathname = usePathname()
  const { selectedCycle, cycles, setSelectedCycleId, loading } = useCycle()

  if (pathname === '/login') {
    return null
  }

  const activeCycle = cycles.find(c => c.status === 'ACTIVE')
  const isViewingNonActive = !loading && selectedCycle && selectedCycle.status !== 'ACTIVE'

  return (
    <>
      <Navbar />
      {isViewingNonActive && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          padding: '8px 16px',
          fontSize: '12px',
          background: selectedCycle!.status === 'DRAFT' ? '#FAEEDA' : '#F1EFE8',
          color: selectedCycle!.status === 'DRAFT' ? '#633806' : '#444441',
          textAlign: 'center',
        }}>
          <span>
            You're viewing <strong style={{ fontWeight: 500 }}>{selectedCycle!.label}</strong>
            {' '}({selectedCycle!.status === 'DRAFT' ? 'draft — not yet live' : 'closed — archived'})
            {' '}— not the live roster.
          </span>
          {activeCycle && (
            <button
              onClick={() => setSelectedCycleId(activeCycle.id)}
              style={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                textDecoration: 'underline',
                fontSize: '12px',
                cursor: 'pointer',
                fontWeight: 500,
                padding: 0,
              }}
            >
              Switch to active cycle
            </button>
          )}
        </div>
      )}
    </>
  )
}