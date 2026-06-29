import { StaffSummary } from '@/types/roster'

type Props = { staff: StaffSummary }

export default function SummaryCard({ staff }: Props) {
  const diffColor = staff.netDifference > 0 ? '#3B6D11' : staff.netDifference < 0 ? '#A32D2D' : 'var(--color-text-muted)'
  const diffLabel = staff.netDifference > 0 ? `+${staff.netDifference} extra` : staff.netDifference < 0 ? `${staff.netDifference} short` : 'on target'

  return (
    <div style={{
      background: 'var(--color-bg-card)',
      border: '1px solid var(--color-light)',
      borderRadius: 'var(--radius-lg)',
      padding: '16px 18px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '50%', background: staff.color,
          color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '13px', fontWeight: 600,
        }}>{staff.initials}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text-heading)' }}>{staff.name}</div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
            {staff.workedHours} hrs worked of {staff.scheduledHours} scheduled
          </div>
        </div>
        <div style={{
          fontSize: '11px', fontWeight: 600, color: diffColor,
          background: staff.netDifference === 0 ? 'var(--color-surface)' : (staff.netDifference > 0 ? '#EAF3DE' : '#FCEBEB'),
          padding: '3px 9px', borderRadius: 'var(--radius-sm)', flexShrink: 0,
        }}>
          {diffLabel}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: '8px', marginBottom: '12px' }}>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
          <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>Worked hours</div>
          <div style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-deep)' }}>{staff.workedHours}</div>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
          <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>Days off</div>
          <div style={{ fontSize: '17px', fontWeight: 600, color: 'var(--color-deep)' }}>{staff.daysOff}</div>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
          <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>Absences</div>
          <div style={{ fontSize: '17px', fontWeight: 600, color: staff.absences > 0 ? '#A32D2D' : 'var(--color-deep)' }}>{staff.absences}</div>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
          <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>Covered for others</div>
          <div style={{ fontSize: '17px', fontWeight: 600, color: staff.shiftsCoveredForOthers > 0 ? '#3B6D11' : 'var(--color-deep)' }}>{staff.shiftsCoveredForOthers}</div>
        </div>
      </div>

      <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        Scheduled shift breakdown
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {[
          { label: 'Morning', value: staff.morning, color: 'var(--color-morning-text)' },
          { label: 'Evening', value: staff.evening, color: 'var(--color-evening-text)' },
          { label: 'Night',   value: staff.night,   color: 'var(--color-night-text)' },
        ].map((row) => (
          <div key={row.label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', width: '54px' }}>{row.label}</span>
            <div style={{ flex: 1, height: '6px', background: 'var(--color-surface)', borderRadius: '3px' }}>
              <div style={{ height: '100%', width: `${(row.value / 7) * 100}%`, background: row.color, borderRadius: '3px' }} />
            </div>
            <span style={{ fontSize: '11px', color: 'var(--color-text-heading)', fontWeight: 500, width: '14px' }}>{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}