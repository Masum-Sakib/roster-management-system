'use client'

import { useState, useEffect, useCallback } from 'react'
import { RosterEntry, User } from '@/types/roster'

type Props = {
  entry:   RosterEntry
  onClose: () => void
  onSaved: () => void
  onToast: (msg: string, type: 'success' | 'error') => void
}

const SHIFT_THEME = {
  Morning: {
    bg:     'var(--color-morning-bg)',
    text:   'var(--color-morning-text)',
    border: 'var(--color-morning-border)',
  },
  Evening: {
    bg:     'var(--color-evening-bg)',
    text:   'var(--color-evening-text)',
    border: 'var(--color-evening-border)',
  },
  Night: {
    bg:     'var(--color-night-bg)',
    text:   'var(--color-night-text)',
    border: 'var(--color-night-border)',
  },
} as const

export default function ReassignModal({ entry, onClose, onSaved, onToast }: Props) {
  const [users,          setUsers]          = useState<User[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string>(entry.userId)
  const [saving,         setSaving]         = useState(false)
  const [loadingUsers,   setLoadingUsers]   = useState(true)

  // ── Fetch full staff list (has role field, guaranteed) ───────────────────────
  useEffect(() => {
    fetch('/api/staff')
      .then(r => r.ok ? r.json() : [])
      .then((data: User[]) => {
        if (Array.isArray(data)) {
          // Exclude super admin — not in the shift rotation
          setUsers(data.filter(u => u.role !== 'SUPER_ADMIN'))
        }
        setLoadingUsers(false)
      })
      .catch(() => setLoadingUsers(false))
  }, [])

  // ── Close on Escape ──────────────────────────────────────────────────────────
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
  }, [onClose])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  // ── Lock body scroll while open ──────────────────────────────────────────────
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  const theme        = entry.shiftType
    ? (SHIFT_THEME[entry.shiftType.name as keyof typeof SHIFT_THEME] ?? null)
    : null
  const currentUser  = users.find(u => u.id === entry.userId)
  const selectedUser = users.find(u => u.id === selectedUserId)
  const hasChanged   = selectedUserId !== entry.userId

  const dateLabel = new Date(entry.date).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  })

  // ── Save ─────────────────────────────────────────────────────────────────────
  async function handleSave() {
    if (!hasChanged) { onClose(); return }
    setSaving(true)
    try {
      const res = await fetch(`/api/roster/${entry.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ userId: selectedUserId }),
      })
      if (!res.ok) {
        const data = await res.json()
        onToast(data.error ?? 'Reassignment failed', 'error')
        return
      }
      onToast(
        `Shift reassigned to ${selectedUser?.name.split(' ')[0] ?? 'new person'}`,
        'success'
      )
      onSaved()
      onClose()
    } catch {
      onToast('Network error — please try again', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    // ── Fixed overlay — always centered, no scroll dependency ─────────────────
    <div
      onClick={onClose}
      style={{
        position:        'fixed',
        inset:           0,
        zIndex:          9999,
        display:         'flex',
        alignItems:      'center',
        justifyContent:  'center',
        padding:         '16px',
        backgroundColor: 'rgba(6, 69, 127, 0.4)',
        backdropFilter:  'blur(5px)',
        WebkitBackdropFilter: 'blur(5px)',
      }}
    >
      {/* ── Modal panel ────────────────────────────────────────────────────── */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width:           '100%',
          maxWidth:        '480px',
          maxHeight:       '92vh',
          overflowY:       'auto',
          backgroundColor: 'var(--color-bg-card)',
          borderRadius:    'var(--radius-lg)',
          border:          '1px solid var(--color-light)',
          boxShadow: `
            0 32px 64px rgba(4, 116, 196, 0.18),
            0  8px 24px rgba(0, 0, 0, 0.12)
          `,
          animation: 'modal-in 0.18s ease-out',
        }}
      >

        {/* ── Header ───────────────────────────────────────────────────────── */}
        <div style={{
          padding:      '20px 24px',
          background:   theme?.bg ?? 'var(--color-surface)',
          borderBottom: `1px solid ${theme?.border ?? 'var(--color-light)'}`,
          borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0',
        }}>
          <div style={{
            display:        'flex',
            alignItems:     'flex-start',
            justifyContent: 'space-between',
            gap:            '8px',
          }}>
            <h2 style={{
              fontFamily:    'var(--font-display)',
              fontWeight:    800,
              fontSize:      '22px',
              color:         theme?.text ?? 'var(--color-text-heading)',
              margin:        0,
              letterSpacing: '-0.01em',
              lineHeight:    1.2,
            }}>
              Reassign Shift
            </h2>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(0,0,0,0.08)',
                border:     'none',
                cursor:     'pointer',
                fontSize:   '14px',
                color:      theme?.text ?? 'var(--color-text-muted)',
                lineHeight: 1,
                padding:    '5px 7px',
                borderRadius: '6px',
                flexShrink: 0,
                transition: 'background 0.12s',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.16)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.08)')}
            >
              ✕
            </button>
          </div>

          {/* Shift info pill */}
          {entry.shiftType && (
            <div style={{
              display:     'inline-flex',
              alignItems:  'center',
              gap:         '6px',
              marginTop:   '12px',
              padding:     '5px 12px',
              background:  'rgba(255,255,255,0.6)',
              border:      `1px solid ${theme?.border ?? 'var(--color-light)'}`,
              borderRadius: '999px',
            }}>
              <span style={{
                fontSize:      '11px',
                fontWeight:    800,
                color:         theme?.text,
                fontFamily:    'var(--font-body)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}>
                {entry.shiftType.name}
              </span>
              <span style={{
                width:   '1px', height: '10px',
                background: theme?.border, opacity: 0.4,
              }} />
              <span style={{
                fontSize:   '11px',
                fontWeight: 200,
                color:      theme?.text,
                fontFamily: 'var(--font-mono)',
              }}>
                {entry.shiftType.startTime}–{entry.shiftType.endTime}
              </span>
              <span style={{
                width:   '1px', height: '10px',
                background: theme?.border, opacity: 0.4,
              }} />
              <span style={{
                fontSize:   '11px',
                fontWeight: 200,
                color:      theme?.text,
                fontFamily: 'var(--font-body)',
                opacity:    0.8,
              }}>
                {dateLabel}
              </span>
            </div>
          )}
        </div>

        {/* ── Body ─────────────────────────────────────────────────────────── */}
        <div style={{ padding: '24px' }}>

          <p style={{
            margin:        '0 0 14px',
            fontSize:      '11px',
            fontWeight:    200,
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            color:         'var(--color-text-muted)',
            fontFamily:    'var(--font-body)',
          }}>
            Select team member
          </p>

          {/* ── Person picker ─────────────────────────────────────────────── */}
          {loadingUsers ? (
            <div style={{
              textAlign:  'center',
              padding:    '28px',
              color:      'var(--color-text-muted)',
              fontFamily: 'var(--font-body)',
              fontWeight: 200,
              fontSize:   '14px',
            }}>
              Loading team…
            </div>
          ) : (
            <div style={{
              display:             'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap:                 '10px',
            }}>
              {users.map(u => {
                const isSelected = u.id === selectedUserId
                const isCurrent  = u.id === entry.userId
                const firstName  = u.name.split(' ')[0]

                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedUserId(u.id)}
                    style={{
                      display:      'flex',
                      alignItems:   'center',
                      gap:          '10px',
                      padding:      '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      border:       isSelected
                        ? `2px solid ${u.color}`
                        : '2px solid var(--color-light)',
                      background: isSelected
                        ? `${u.color}14`
                        : 'var(--color-surface)',
                      cursor:     'pointer',
                      textAlign:  'left',
                      width:      '100%',
                      transition: 'all 0.12s ease',
                      boxShadow:  isSelected
                        ? `0 0 0 3px ${u.color}22`
                        : 'none',
                    }}
                    onMouseEnter={e => {
                      if (!isSelected) {
                        e.currentTarget.style.background   = `${u.color}08`
                        e.currentTarget.style.borderColor  = u.color
                      }
                    }}
                    onMouseLeave={e => {
                      if (!isSelected) {
                        e.currentTarget.style.background   = 'var(--color-surface)'
                        e.currentTarget.style.borderColor  = 'var(--color-light)'
                      }
                    }}
                  >
                    {/* Avatar */}
                    <div style={{
                      width:           '36px',
                      height:          '36px',
                      borderRadius:    '50%',
                      backgroundColor: u.color,
                      display:         'flex',
                      alignItems:      'center',
                      justifyContent:  'center',
                      flexShrink:      0,
                      fontSize:        '12px',
                      fontWeight:      800,
                      color:           '#fff',
                      fontFamily:      'var(--font-body)',
                    }}>
                      {u.initials}
                    </div>

                    {/* Name */}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{
                        fontSize:   '14px',
                        fontWeight: isSelected ? 800 : 400,
                        color:      isSelected
                          ? u.color
                          : 'var(--color-text-heading)',
                        fontFamily: 'var(--font-body)',
                        transition: 'all 0.12s',
                        whiteSpace: 'nowrap',
                        overflow:   'hidden',
                        textOverflow: 'ellipsis',
                      }}>
                        {firstName}
                      </div>
                      {isCurrent && (
                        <div style={{
                          fontSize:   '10px',
                          fontWeight: 200,
                          color:      'var(--color-text-muted)',
                          fontFamily: 'var(--font-body)',
                          marginTop:  '1px',
                        }}>
                          currently assigned
                        </div>
                      )}
                    </div>

                    {/* Checkmark */}
                    {isSelected && (
                      <div style={{
                        width:           '20px',
                        height:          '20px',
                        borderRadius:    '50%',
                        backgroundColor: u.color,
                        display:         'flex',
                        alignItems:      'center',
                        justifyContent:  'center',
                        flexShrink:      0,
                        fontSize:        '11px',
                        color:           '#fff',
                        fontWeight:      800,
                      }}>
                        ✓
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          )}

          {/* ── Change preview ────────────────────────────────────────────── */}
          {hasChanged && currentUser && selectedUser && (
            <div style={{
              marginTop:    '20px',
              padding:      '12px 16px',
              background:   'var(--color-surface)',
              border:       '1px solid var(--color-light)',
              borderRadius: 'var(--radius-md)',
              display:      'flex',
              alignItems:   'center',
              gap:          '10px',
              flexWrap:     'wrap',
            }}>
              {/* From */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{
                  width:  '8px', height: '8px', borderRadius: '50%',
                  backgroundColor: currentUser.color, flexShrink: 0,
                }} />
                <span style={{
                  fontSize:       '13px',
                  color:          'var(--color-text-muted)',
                  fontFamily:     'var(--font-body)',
                  textDecoration: 'line-through',
                }}>
                  {currentUser.name.split(' ')[0]}
                </span>
              </div>

              <span style={{
                fontSize: '18px',
                color:    'var(--color-text-muted)',
                lineHeight: 1,
              }}>
                →
              </span>

              {/* To */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{
                  width:  '8px', height: '8px', borderRadius: '50%',
                  backgroundColor: selectedUser.color, flexShrink: 0,
                }} />
                <span style={{
                  fontSize:   '13px',
                  fontWeight: 800,
                  color:      selectedUser.color,
                  fontFamily: 'var(--font-body)',
                }}>
                  {selectedUser.name.split(' ')[0]}
                </span>
              </div>

              <span style={{
                marginLeft: 'auto',
                fontSize:   '11px',
                fontWeight: 200,
                color:      'var(--color-text-muted)',
                fontFamily: 'var(--font-body)',
                fontStyle:  'italic',
              }}>
                manual override
              </span>
            </div>
          )}

          {/* ── Footer ───────────────────────────────────────────────────── */}
          <div style={{
            display:        'flex',
            justifyContent: 'flex-end',
            gap:            '10px',
            marginTop:      '24px',
          }}>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              style={{
                padding:      '9px 20px',
                borderRadius: 'var(--radius-md)',
                border:       '1px solid var(--color-light)',
                background:   'var(--color-surface)',
                color:        'var(--color-text-body)',
                fontFamily:   'var(--font-body)',
                fontWeight:   400,
                fontSize:     '14px',
                cursor:       saving ? 'not-allowed' : 'pointer',
                transition:   'background 0.12s',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-light)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'var(--color-surface)')}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !hasChanged}
              style={{
                padding:      '9px 20px',
                borderRadius: 'var(--radius-md)',
                border:       'none',
                background:   hasChanged && selectedUser
                  ? selectedUser.color
                  : 'var(--color-light)',
                color:        hasChanged ? '#fff' : 'var(--color-text-muted)',
                fontFamily:   'var(--font-body)',
                fontWeight:   700,
                fontSize:     '14px',
                cursor:       hasChanged && !saving ? 'pointer' : 'not-allowed',
                minWidth:     '160px',
                opacity:      !hasChanged || saving ? 0.55 : 1,
                transition:   'background-color 0.2s, opacity 0.15s',
              }}
            >
              {saving
                ? 'Saving…'
                : !hasChanged
                  ? 'Select someone'
                  : `Assign to ${selectedUser?.name.split(' ')[0]}`
              }
            </button>
          </div>
        </div>
      </div>

      {/* ── Entrance animation ─────────────────────────────────────────────── */}
      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.96) translateY(8px); }
          to   { opacity: 1; transform: scale(1)    translateY(0);   }
        }
      `}</style>
    </div>
  )
}