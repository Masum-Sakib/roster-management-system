'use client'

import { useState } from 'react'
import { AbsenceEntry } from '@/types/roster'

type Props = {
  absences: AbsenceEntry[]
  onUndo: () => void
  onToast: (message: string, type?: 'success' | 'error') => void
}

function getStatus(absence: AbsenceEntry) {
  const status = absence.rosterEntry.status
  if (status === 'COVERED') return { label: 'Covered', bg: '#EAF3DE', text: '#3B6D11' }
  if (status === 'ABSENT' && !absence.rosterEntry.coveredById) return { label: 'Uncovered', bg: '#FCEBEB', text: '#A32D2D' }
  return { label: 'Pending', bg: '#FAEEDA', text: '#854F0B' }
}

export default function AbsenceTable({ absences, onUndo, onToast }: Props) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [undoingId, setUndoingId] = useState<string | null>(null)

  async function handleUndo(id: string) {
    setUndoingId(id)
    try {
      const res = await fetch(`/api/absences/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      onToast('Absence undone — shift restored to scheduled', 'success')
      onUndo()
    } catch {
      onToast('Could not undo absence. Please try again.', 'error')
    } finally {
      setUndoingId(null)
      setConfirmingId(null)
    }
  }

  return (
    <div style={{
       background: 'var(--color-bg-card)',
      border: '1px solid var(--color-light)',
      borderRadius: 'var(--radius-lg)',
      padding: '16px 18px',
    }}>
      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-heading)', marginBottom: '12px' }}>
        Full absence log
      </div>
<div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {['Date', 'Person', 'Shift', 'Reason', 'Covered by', 'Status', ''].map((h) => (
              <th key={h} style={{
                textAlign: 'left',
                padding: '8px 10px',
                fontSize: '11px',
                color: 'var(--color-text-muted)',
                borderBottom: '1px solid var(--color-light)',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {absences.map((a) => {
            const status = getStatus(a)
            const isConfirming = confirmingId === a.id
            const isUndoing = undoingId === a.id

            return (
              <tr key={a.id} style={{ borderBottom: '1px solid var(--color-surface)' }}>
                <td style={{ padding: '10px', fontSize: '12px', color: 'var(--color-text-body)' }}>
                  {new Date(a.rosterEntry.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                </td>
                <td style={{ padding: '10px', fontSize: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{
                      width: '20px', height: '20px', borderRadius: '50%',
                      background: a.user.color, color: '#fff', fontSize: '9px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600,
                    }}>{a.user.initials}</div>
                    {a.user.name}
                  </div>
                </td>
                <td style={{ padding: '10px', fontSize: '12px', color: 'var(--color-text-body)' }}>
                  {a.rosterEntry.shiftType?.name ?? '—'}
                </td>
                <td style={{ padding: '10px', fontSize: '12px', color: 'var(--color-text-body)' }}>
                  {a.reason}
                </td>
                <td style={{ padding: '10px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  {a.rosterEntry.coveredBy ? a.rosterEntry.coveredBy.name : '—'}
                </td>
                <td style={{ padding: '10px' }}>
                  <span style={{
                    fontSize: '10px', padding: '3px 8px', borderRadius: '4px',
                    background: status.bg, color: status.text, fontWeight: 600,
                  }}>{status.label}</span>
                </td>
                <td style={{ padding: '10px' }}>
                  {isConfirming ? (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => handleUndo(a.id)}
                        disabled={isUndoing}
                        style={{
                          fontSize: '11px', color: '#fff', background: '#E24B4A',
                          border: 'none', borderRadius: 'var(--radius-sm)',
                          padding: '4px 10px', cursor: 'pointer',
                        }}
                      >
                        {isUndoing ? '...' : 'Confirm'}
                      </button>
                      <button
                        onClick={() => setConfirmingId(null)}
                        style={{
                          fontSize: '11px', color: 'var(--color-text-muted)', background: 'none',
                          border: '1px solid var(--color-light)', borderRadius: 'var(--radius-sm)',
                          padding: '4px 10px', cursor: 'pointer',
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmingId(a.id)}
                      style={{
                        fontSize: '11px', color: 'var(--color-text-muted)', background: 'none',
                        border: '1px solid var(--color-light)', borderRadius: 'var(--radius-sm)',
                        padding: '4px 10px', cursor: 'pointer',
                      }}
                    >
                      Undo
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      </div>
    </div>
  )
}