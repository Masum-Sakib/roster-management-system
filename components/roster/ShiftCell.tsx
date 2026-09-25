import { RosterEntry } from '@/types/roster'

type Props = {
  entry:      RosterEntry
  isManager?: boolean
  onReassign?: () => void
  onMarkAbsent?: () => void
}

const SHIFT_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  Morning: { bg: 'var(--color-morning-bg)', text: 'var(--color-morning-text)', border: 'var(--color-morning-border)' },
  Evening: { bg: 'var(--color-evening-bg)', text: 'var(--color-evening-text)', border: 'var(--color-evening-border)' },
  Night:   { bg: 'var(--color-night-bg)',   text: 'var(--color-night-text)',   border: 'var(--color-night-border)'   },
}

export default function ShiftCell({ entry, isManager, onReassign, onMarkAbsent }: Props) {
  const firstName = entry.user.name.split(' ')[0]

  // ── OFF cell ──────────────────────────────────────────────────────────────────
  if (entry.isOff) {
    return (
      <div style={{
        backgroundColor: 'var(--color-off-bg)',
        border:          '1px solid var(--color-off-border)',
        borderRadius:    'var(--radius-md)',
        padding:         '8px 12px',
        display:         'flex',
        flexDirection:   'column',
        gap:             '2px',
        minWidth:        '100px',
      }}>
        <span style={{
          fontSize:   '13px',
          fontWeight: 700,
          color:      'var(--color-off-text)',
          fontFamily: 'var(--font-body)',
        }}>
          {firstName}
        </span>
        <span style={{
          fontSize:      '10px',
          fontWeight:    200,
          color:         'var(--color-off-text)',
          opacity:       0.6,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          fontFamily:    'var(--font-body)',
        }}>
          Day Off
        </span>
      </div>
    )
  }

  if (!entry.shiftType) return null

  const style     = SHIFT_STYLES[entry.shiftType.name] ?? {
    bg: 'var(--color-surface)', text: 'var(--color-text-body)', border: 'var(--color-light)',
  }
  const isAbsent  = entry.status === 'ABSENT'
  const isCovered = entry.status === 'COVERED'
  const canEdit   = isManager && !isAbsent && !isCovered

  return (
    <div style={{
      backgroundColor: style.bg,
      border:          `1px solid ${isAbsent ? '#FECACA' : isCovered ? '#BBF7D0' : style.border}`,
      borderRadius:    'var(--radius-md)',
      padding:         '8px 12px',
      display:         'flex',
      flexDirection:   'column',
      gap:             '4px',
      minWidth:        '120px',
    }}>

      {/* ── Name row ────────────────────────────────────────────────────────── */}
      <div style={{
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        gap:            '6px',
      }}>
        <span style={{
          fontSize:   '13px',
          fontWeight: 700,
          color:      style.text,
          fontFamily: 'var(--font-body)',
        }}>
          {firstName}
        </span>

        {/* Manager action buttons — always visible, not hover-only */}
        {canEdit && (
          <div style={{ display: 'flex', gap: '3px', flexShrink: 0 }}>

            {/* Reassign */}
            {onReassign && (
              <button
                onClick={e => { e.stopPropagation(); onReassign() }}
                title="Reassign to different person"
                style={{
                  background:   'rgba(0,0,0,0.07)',
                  border:       'none',
                  cursor:       'pointer',
                  padding:      '2px 5px',
                  borderRadius: '4px',
                  color:        style.text,
                  fontSize:     '12px',
                  lineHeight:   1,
                  fontWeight:   700,
                  transition:   'background 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.15)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.07)')}
              >
                ⇄
              </button>
            )}

            {/* Mark absent */}
            {onMarkAbsent && (
              <button
                onClick={e => { e.stopPropagation(); onMarkAbsent() }}
                title="Mark as absent"
                style={{
                  background:   'rgba(0,0,0,0.07)',
                  border:       'none',
                  cursor:       'pointer',
                  padding:      '2px 5px',
                  borderRadius: '4px',
                  color:        style.text,
                  fontSize:     '11px',
                  lineHeight:   1,
                  fontWeight:   700,
                  transition:   'background 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.15)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.07)')}
              >
                ✕
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Time ────────────────────────────────────────────────────────────── */}
      <span style={{
        fontSize:   '11px',
        color:      style.text,
        opacity:    0.65,
        fontWeight: 200,
        fontFamily: 'var(--font-mono)',
      }}>
        {entry.shiftType.startTime}–{entry.shiftType.endTime}
      </span>

      {/* ── Status badge ────────────────────────────────────────────────────── */}
      {isAbsent  && (
        <span style={{
          fontSize: '10px', color: '#DC2626',
          fontWeight: 700, letterSpacing: '0.04em',
          fontFamily: 'var(--font-body)',
        }}>
          ● ABSENT
        </span>
      )}
      {isCovered && (
        <span style={{
          fontSize: '10px', color: '#16A34A',
          fontWeight: 700,
          fontFamily: 'var(--font-body)',
        }}>
          ✓ COVERED
        </span>
      )}
    </div>
  )
}