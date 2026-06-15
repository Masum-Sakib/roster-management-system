import RosterGrid from '@/components/roster/RosterGrid'

export default function RosterPage() {
  return (
    <main style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '32px 24px',
    }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{
          fontSize: '24px',
          fontWeight: 700,
          color: '#1E293B',
          margin: 0,
        }}>
          Shift Roster
        </h1>
        <p style={{ color: '#64748B', marginTop: '6px', fontSize: '14px' }}>
          4-week rotating cycle · 4 people · 3 shifts daily
        </p>
      </div>
      <RosterGrid />
    </main>
  )
}