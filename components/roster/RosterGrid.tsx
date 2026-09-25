'use client'

import { useCycle }  from '@/lib/CycleContext'
import { useUser }   from '@/lib/UserContext'
import { useEffect, useState } from 'react'
import { motion }    from 'framer-motion'
import { RosterEntry, WeekData, User } from '@/types/roster'
import ShiftCell     from './ShiftCell'
import ShiftEditor   from './ShiftEditor'
import ReassignModal from './ReassignModal'
import ToastContainer from '@/components/ui/ToastContainer'
import { useToast }  from '@/lib/useToast'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function groupIntoWeeks(entries: RosterEntry[]): WeekData[] {
  const byWeek: Record<number, Record<string, RosterEntry[]>> = {}
  for (const entry of entries) {
    const wk      = entry.weekNumber
    const dateKey = entry.date.split('T')[0]
    if (!byWeek[wk])          byWeek[wk] = {}
    if (!byWeek[wk][dateKey]) byWeek[wk][dateKey] = []
    byWeek[wk][dateKey].push(entry)
  }
  return Object.entries(byWeek).map(([weekNum, days]) => ({
    weekNumber: Number(weekNum),
    days: Object.entries(days)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, dayEntries]) => ({
        date,
        dayName: DAY_NAMES[new Date(date).getDay()],
        entries: dayEntries.sort((a, b) =>
          (a.shiftType?.name ?? 'ZZZ').localeCompare(b.shiftType?.name ?? 'ZZZ')
        ),
      })),
  }))
}

const COL_HEADERS = [
  { label: 'Day',                 color: 'var(--color-text-heading)'  },
  { label: 'Morning 07:30–15:30', color: 'var(--color-morning-text)'  },
  { label: 'Evening 15:30–23:30', color: 'var(--color-evening-text)'  },
  { label: 'Night 23:30–07:30',   color: 'var(--color-night-text)'    },
  { label: 'Day Off',             color: 'var(--color-off-text)'      },
]

export default function RosterGrid() {
  const { selectedCycleId } = useCycle()
  const { isManager, user } = useUser()

  const [weeks,         setWeeks]         = useState<WeekData[]>([])
  const [allUsers,      setAllUsers]      = useState<User[]>([])
  const [loading,       setLoading]       = useState(true)
  const [error,         setError]         = useState<string | null>(null)
  const [absentEntry,   setAbsentEntry]   = useState<RosterEntry | null>(null)
  const [reassignEntry, setReassignEntry] = useState<RosterEntry | null>(null)

  const { toasts, showToast, dismissToast } = useToast()

  function loadData() {
    if (!selectedCycleId) return
    setLoading(true)
    fetch(`/api/roster?cycleId=${selectedCycleId}`)
      .then(r => r.json())
      .then(data => {
        if (!Array.isArray(data)) throw new Error('Invalid response')
        setWeeks(groupIntoWeeks(data))
        const map = new Map<string, User>()
        data.forEach((e: RosterEntry) => map.set(e.user.id, e.user))
        setAllUsers(Array.from(map.values()))
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load roster')
        setLoading(false)
      })
  }

  useEffect(() => {
    if (selectedCycleId) loadData()
  }, [selectedCycleId])

  // ── Debug: log role so we can verify in console ───────────────────────────
  useEffect(() => {
    if (user) {
      console.log('[RosterGrid] session user:', user.name, '| role:', user.role, '| isManager:', isManager)
    }
  }, [user, isManager])

  if (loading) return (
    <div style={{
      padding:    '40px',
      textAlign:  'center',
      color:      'var(--color-text-muted)',
      fontFamily: 'var(--font-body)',
      fontWeight: 200,
    }}>
      Loading roster…
    </div>
  )

  if (error) return (
    <div style={{ padding: '40px', textAlign: 'center', color: '#DC2626' }}>
      {error}
    </div>
  )

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {weeks.map((week, wi) => (
          <motion.div
            key={week.weekNumber}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: wi * 0.07, ease: 'easeOut' }}
          >
            {/* Week label */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <span style={{
                background:    'var(--color-navy)',
                color:         'var(--color-surface)',
                borderRadius:  'var(--radius-sm)',
                padding:       '3px 10px',
                fontSize:      '10px',
                fontWeight:    800,
                letterSpacing: '0.08em',
                fontFamily:    'var(--font-body)',
              }}>
                WEEK {week.weekNumber}
              </span>
              <span style={{
                fontSize:   '13px',
                fontWeight: 200,
                color:      'var(--color-text-muted)',
                fontFamily: 'var(--font-body)',
              }}>
                {week.days.length} days · {week.days.length * 3} shifts
              </span>
            </div>

            {/* Grid */}
            <div style={{
              background:              'var(--color-bg-card)',
              border:                  '1px solid var(--color-light)',
              borderRadius:            'var(--radius-lg)',
              overflowX:               'auto',
              WebkitOverflowScrolling: 'touch',
            }}>
              <table style={{
                width:           '100%',
                minWidth:        '700px',
                borderCollapse:  'collapse',
              }}>
                <thead>
                  <tr style={{ background: 'var(--color-surface)' }}>
                    {COL_HEADERS.map((col, i) => (
                      <th key={col.label} style={{
                        padding:       '10px 14px',
                        textAlign:     'left',
                        fontSize:      '10px',
                        fontWeight:    800,
                        letterSpacing: '0.06em',
                        fontFamily:    'var(--font-body)',
                        color:         col.color,
                        borderBottom:  '1px solid var(--color-light)',
                        width:         i === 0 ? '80px' : undefined,
                        whiteSpace:    'nowrap',
                      }}>
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {week.days.map((day, i) => {
                    const morning = day.entries.find(e => e.shiftType?.name === 'Morning')
                    const evening = day.entries.find(e => e.shiftType?.name === 'Evening')
                    const night   = day.entries.find(e => e.shiftType?.name === 'Night')
                    const off     = day.entries.find(e => e.isOff)

                    return (
                      <tr
                        key={day.date}
                        style={{
                          background:   i % 2 === 0
                            ? 'var(--color-bg-card)'
                            : 'var(--color-surface)',
                          borderBottom: '1px solid var(--color-light)',
                        }}
                      >
                        {/* Day label */}
                        <td style={{
                          padding:       '10px 14px',
                          minWidth:      '72px',
                          verticalAlign: 'top',
                        }}>
                          <div style={{
                            fontSize:   '14px',
                            fontWeight: 800,
                            color:      'var(--color-text-heading)',
                            fontFamily: 'var(--font-display)',
                          }}>
                            {day.dayName}
                          </div>
                          <div style={{
                            fontSize:   '11px',
                            fontWeight: 200,
                            color:      'var(--color-text-muted)',
                            marginTop:  '2px',
                            fontFamily: 'var(--font-body)',
                          }}>
                            {new Date(day.date).toLocaleDateString('en-GB', {
                              day: 'numeric', month: 'short',
                            })}
                          </div>
                        </td>

                        {/* Morning / Evening / Night / Off */}
                        {[morning, evening, night, off].map((entry, idx) => (
                          <td
                            key={idx}
                            style={{ padding: '8px 10px', verticalAlign: 'top' }}
                          >
                            {entry ? (
                              <ShiftCell
                                entry={entry}
                                isManager={isManager}
                                onMarkAbsent={
                                  isManager && !entry.isOff && entry.status === 'SCHEDULED'
                                    ? () => setAbsentEntry(entry)
                                    : undefined
                                }
                                onReassign={
                                  isManager && !entry.isOff && entry.status === 'SCHEDULED'
                                    ? () => setReassignEntry(entry)
                                    : undefined
                                }
                              />
                            ) : (
                              <span style={{
                                color:    'var(--color-light)',
                                fontSize: '12px',
                              }}>
                                —
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Mark Absent modal */}
      {absentEntry && (
        <ShiftEditor
          entry={absentEntry}
          allUsers={allUsers}
          onClose={() => setAbsentEntry(null)}
          onSaved={loadData}
          onToast={showToast}
        />
      )}

      {/* Reassign modal */}
      {reassignEntry && (
  <ReassignModal
    entry={reassignEntry}
    onClose={() => setReassignEntry(null)}
    onSaved={loadData}
    onToast={showToast}
  />
)}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}