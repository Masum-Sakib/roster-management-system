import RosterGrid from '@/components/roster/RosterGrid'

export default function RosterPage() {
  return (
    <main style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '24px 16px',
      background: 'var(--color-bg-page)',
      minHeight: '100vh',
    }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{
          fontSize: '24px',
          fontWeight: 700,
          color: 'var(--color-text-heading)',
          margin: 0,
        }}>
          Shift Roster
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '6px', fontSize: '14px' }}>
          4-week rotating cycle · 4 people · 3 shifts daily
        </p>
      </div>
      <RosterGrid />
    </main>
  )
}