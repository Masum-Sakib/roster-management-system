'use client'

import { useState } from 'react'
import { RosterEntry, User } from '@/types/roster'

type Props = {
  entry: RosterEntry
  allUsers: User[]
  onClose: () => void
  onSaved: () => void
}

const REASONS = ['Sick leave', 'Personal', 'Emergency', 'Approved leave', 'Other']

export default function ShiftEditor({ entry, allUsers, onClose, onSaved }: Props) {
  const [reason, setReason] = useState(REASONS[0])
  const [coveredById, setCoveredById] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const otherUsers = allUsers.filter((u) => u.id !== entry.userId)

  async function handleSubmit() {
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/absences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rosterEntryId: entry.id,
          reason,
          notes: notes || null,
          coveredById: coveredById || null,
        }),
      })
      if (!res.ok) throw new Error('Failed to save')
      onSaved()
      onClose()
    } catch {
      setError('Could not save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(38, 43, 64, 0.45)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50,
    }} onClick={onClose}>
      <div
        style={{
          background: 'var(--color-bg-card)',
          borderRadius: 'var(--radius-lg)',
          padding: '24px',
          width: '360px',
          maxWidth: '90vw',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-heading)', marginBottom: '4px' }}>
          Mark {entry.user.name} absent
        </div>
        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '18px' }}>
          {entry.shiftType?.name} shift · {new Date(entry.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}
        </div>

        <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-heading)', display: 'block', marginBottom: '6px' }}>
          Reason
        </label>
        <select
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-light)',
            fontSize: '13px',
            marginBottom: '14px',
            background: 'var(--color-bg-card)',
            color: 'var(--color-text-body)',
          }}
        >
          {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>

        <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-heading)', display: 'block', marginBottom: '6px' }}>
          Covered by (optional)
        </label>
        <select
          value={coveredById}
          onChange={(e) => setCoveredById(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-light)',
            fontSize: '13px',
            marginBottom: '14px',
            background: 'var(--color-bg-card)',
            color: 'var(--color-text-body)',
          }}
        >
          <option value="">No cover assigned yet</option>
          {otherUsers.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>

        <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-heading)', display: 'block', marginBottom: '6px' }}>
          Notes (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-light)',
            fontSize: '13px',
            marginBottom: '14px',
            resize: 'none',
            background: 'var(--color-bg-card)',
            color: 'var(--color-text-body)',
            fontFamily: 'inherit',
          }}
        />

        {error && (
          <div style={{ fontSize: '12px', color: '#A32D2D', marginBottom: '10px' }}>{error}</div>
        )}

        <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '9px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-light)',
              background: 'var(--color-bg-card)',
              color: 'var(--color-text-body)',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            style={{
              flex: 1,
              padding: '9px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: 'var(--color-primary)',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 500,
              cursor: saving ? 'default' : 'pointer',
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? 'Saving...' : 'Mark absent'}
          </button>
        </div>
      </div>
    </div>
  )
}