import ActiveShiftBanner from '@/components/roster/ActiveShiftBanner'
import RosterGrid        from '@/components/roster/RosterGrid'

export default function RosterPage() {
  return (
    <main style={{
      maxWidth:   '1200px',
      margin:     '0 auto',
      padding:    '28px 16px',
      background: 'var(--color-bg-page)',
      minHeight:  '100vh',
    }}>
      {/* Page header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          fontSize:      '36px',
          fontWeight:    800,
          color:         'var(--color-text-heading)',
          fontFamily:    'var(--font-display)',
          margin:        0,
          letterSpacing: '-0.02em',
          lineHeight:    1.1,
        }}>
          Shift Roster
        </h1>
        <p style={{
          color:      'var(--color-text-muted)',
          marginTop:  '6px',
          fontSize:   '14px',
          fontWeight: 200,
          fontFamily: 'var(--font-body)',
        }}>
          4-week rotating cycle · 4 people · 3 shifts daily
        </p>
      </div>

      {/* Live shift banner */}
      <ActiveShiftBanner />

      {/* Roster */}
      <RosterGrid />
    </main>
  )
}