import { RosterEntry } from '@/types/roster'

type Props = {
  entry: RosterEntry
}

const SHIFT_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  Morning: { bg: 'var(--color-morning-bg)', text: 'var(--color-morning-text)', border: 'var(--color-morning-border)' },
  Evening: { bg: 'var(--color-evening-bg)', text: 'var(--color-evening-text)', border: 'var(--color-evening-border)' },
  Night: { bg: 'var(--color-night-bg)', text: 'var(--color-night-text)', border: 'var(--color-night-border)' },
}

export default function ShiftCell({ entry }: Props) {
  if (entry.isOff) {
    return (
      <div style={{
        backgroundColor: 'var(--color-off-bg)',
        border: '1px solid var(--color-off-border)',
        borderRadius: 'var(--radius-sm)',
        padding: '6px 10px',
        textAlign: 'center',
        fontSize: '12px',
        color: 'var(--color-off-text)',
        fontWeight: 500,
      }}>
        OFF
      </div>
    )
  }

  if (!entry.shiftType) return null

  const style = SHIFT_STYLES[entry.shiftType.name] ?? {
    bg: 'var(--color-surface)', text: 'var(--color-text-body)', border: 'var(--color-light)',
  }

  const isAbsent = entry.status === 'ABSENT'
  const isCovered = entry.status === 'COVERED'
  const borderColor = isAbsent ? '#E24B4A' : isCovered ? '#639922' : style.border

  return (
    <div style={{
      backgroundColor: style.bg,
      border: `1px solid ${borderColor}`,
      borderRadius: 'var(--radius-sm)',
      padding: '6px 10px',
      fontSize: '12px',
      position: 'relative',
    }}>
      <div style={{ fontWeight: 600, color: style.text, display: 'flex', alignItems: 'center', gap: '4px' }}>
        {entry.shiftType.shortCode} — {entry.user.initials}
        {isAbsent && <span style={{ fontSize: '9px', color: '#A32D2D' }}>● absent</span>}
        {isCovered && <span style={{ fontSize: '9px', color: '#3B6D11' }}>✓ covered</span>}
      </div>
      <div style={{ color: style.text, opacity: 0.7, marginTop: '2px' }}>
        {entry.shiftType.startTime}–{entry.shiftType.endTime}
      </div>
    </div>
  )
}