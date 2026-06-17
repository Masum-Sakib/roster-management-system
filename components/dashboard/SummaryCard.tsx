import { StaffSummary } from '@/types/roster'

type Props = {
  staff: StaffSummary
}

export default function SummaryCard({ staff }: Props) {
  return (
    <div style={{
      background: 'var(--color-bg-card)',
      border: '1px solid var(--color-light)',
      borderRadius: 'var(--radius-lg)',
      padding: '16px 18px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          background: staff.color,
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '13px',
          fontWeight: 600,
        }}>
          {staff.initials}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text-heading)' }}>
            {staff.name}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
            {staff.totalShifts} shifts · {staff.totalHours} hrs
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
          <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>Total hours</div>
          <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-deep)' }}>{staff.totalHours}</div>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
          <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>Days off</div>
          <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-deep)' }}>{staff.daysOff}</div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {[
          { label: 'Morning', value: staff.morning, color: 'var(--color-morning-text)', bg: 'var(--color-morning-bg)' },
          { label: 'Evening', value: staff.evening, color: 'var(--color-evening-text)', bg: 'var(--color-evening-bg)' },
          { label: 'Night', value: staff.night, color: 'var(--color-night-text)', bg: 'var(--color-night-bg)' },
        ].map((row) => (
          <div key={row.label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', width: '54px' }}>{row.label}</span>
            <div style={{ flex: 1, height: '6px', background: 'var(--color-surface)', borderRadius: '3px' }}>
              <div style={{
                height: '100%',
                width: `${(row.value / 7) * 100}%`,
                background: row.color,
                borderRadius: '3px',
              }} />
            </div>
            <span style={{ fontSize: '11px', color: 'var(--color-text-heading)', fontWeight: 500, width: '14px' }}>{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}