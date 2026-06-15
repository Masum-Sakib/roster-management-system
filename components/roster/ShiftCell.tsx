import { RosterEntry } from '@/types/roster'

type Props = {
  entry: RosterEntry
}

const SHIFT_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  Morning: {
    bg: '#EFF6FF',
    text: '#1D4ED8',
    border: '#BFDBFE',
  },
  Evening: {
    bg: '#FFFBEB',
    text: '#92400E',
    border: '#FDE68A',
  },
  Night: {
    bg: '#F5F3FF',
    text: '#5B21B6',
    border: '#DDD6FE',
  },
}

export default function ShiftCell({ entry }: Props) {
  if (entry.isOff) {
    return (
      <div
        style={{
          backgroundColor: '#F9FAFB',
          border: '1px solid #E5E7EB',
          borderRadius: '6px',
          padding: '6px 10px',
          textAlign: 'center',
          fontSize: '12px',
          color: '#9CA3AF',
          fontWeight: 500,
        }}
      >
        OFF
      </div>
    )
  }

  if (!entry.shiftType) return null

  const style = SHIFT_STYLES[entry.shiftType.name] ?? {
    bg: '#F3F4F6',
    text: '#374151',
    border: '#D1D5DB',
  }

  return (
    <div
      style={{
        backgroundColor: style.bg,
        border: `1px solid ${style.border}`,
        borderRadius: '6px',
        padding: '6px 10px',
        fontSize: '12px',
      }}
    >
      <div style={{ fontWeight: 600, color: style.text }}>
        {entry.shiftType.shortCode} — {entry.user.initials}
      </div>
      <div style={{ color: style.text, opacity: 0.7, marginTop: '2px' }}>
        {entry.shiftType.startTime}–{entry.shiftType.endTime}
      </div>
    </div>
  )
}