import { AbsenceStats } from '@/types/roster'

type Props = {
  stats: AbsenceStats
}

export default function AbsenceStatsRow({ stats }: Props) {
  const cards = [
    { label: 'Total absences', value: stats.total, color: 'var(--color-navy)' },
    { label: 'Uncovered shifts', value: stats.uncovered, color: '#A32D2D' },
    { label: 'Covered', value: stats.covered, color: 'var(--color-deep)' },
    { label: 'Pending cover', value: stats.pending, color: 'var(--color-secondary)' },
  ]

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px', marginBottom: '20px' }}>
      {cards.map((card) => (
        <div key={card.label} style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-light)',
          borderRadius: 'var(--radius-lg)',
          padding: '14px 16px',
        }}>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
            {card.label}
          </div>
          <div style={{ fontSize: '22px', fontWeight: 700, color: card.color }}>
            {card.value}
          </div>
        </div>
      ))}
    </div>
  )
}