'use client'

import { useCycle } from '@/lib/CycleContext'
import { useEffect, useState } from 'react'
import { RosterEntry, WeekData, User } from '@/types/roster'
import ShiftCell from './ShiftCell'
import ShiftEditor from './ShiftEditor'
import ToastContainer from '@/components/ui/ToastContainer'
import { useToast } from '@/lib/useToast'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function groupIntoWeeks(entries: RosterEntry[]): WeekData[] {
  const byWeek: Record<number, Record<string, RosterEntry[]>> = {}

  for (const entry of entries) {
    const wk = entry.weekNumber
    const dateKey = entry.date.split('T')[0]
    if (!byWeek[wk]) byWeek[wk] = {}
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

const PERSON_COLORS: Record<string, string> = {
  'Sakib': 'var(--color-primary)',
  'Siam': 'var(--color-secondary)',
  'Momanin': 'var(--color-deep)',
  'Moon': 'var(--color-dark)',
}

export default function RosterGrid() {
  const { selectedCycleId } = useCycle()
  const [weeks, setWeeks] = useState<WeekData[]>([])
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedEntry, setSelectedEntry] = useState<RosterEntry | null>(null)
  const { toasts, showToast, dismissToast } = useToast()

  function loadData() {
    if (!selectedCycleId) return
    fetch(`/api/roster?cycleId=${selectedCycleId}`)
      .then((r) => r.json())
      .then((data) => {
        setWeeks(groupIntoWeeks(data))
        const usersMap = new Map<string, User>()
        data.forEach((e: RosterEntry) => usersMap.set(e.user.id, e.user))
        setAllUsers(Array.from(usersMap.values()))
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load roster')
        setLoading(false)
      })
  }

  useEffect(() => {
    loadData()
  }, [selectedCycleId])

  if (loading) return (
    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
      Loading roster...
    </div>
  )

  if (error) return (
    <div style={{ padding: '40px', textAlign: 'center', color: '#E24B4A' }}>
      {error}
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {weeks.map((week) => (
        <div key={week.weekNumber}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px',
          }}>
            <span style={{
              background: 'var(--color-navy)',
              color: 'var(--color-surface)',
              borderRadius: 'var(--radius-sm)',
              padding: '2px 10px',
              fontSize: '12px',
              fontWeight: 600,
            }}>
              Week {week.weekNumber}
            </span>
            <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
              {week.days.length} days · {week.days.length * 3} shifts
            </span>
          </div>

          {/* <div style={{
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-light)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
          }}> */}
          <div style={{
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-light)',
            borderRadius: 'var(--radius-lg)',
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
          }}>
            <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse' }}></table>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--color-surface)' }}>
                  <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-heading)', borderBottom: '1px solid var(--color-light)', width: '80px' }}>Day</th>
                  <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: 'var(--color-morning-text)', borderBottom: '1px solid var(--color-light)' }}>Morning 07:30–15:30</th>
                  <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: 'var(--color-evening-text)', borderBottom: '1px solid var(--color-light)' }}>Evening 15:30–23:30</th>
                  <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: 'var(--color-night-text)', borderBottom: '1px solid var(--color-light)' }}>Night 23:30–07:30</th>
                  <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: 'var(--color-off-text)', borderBottom: '1px solid var(--color-light)' }}>Off</th>
                </tr>
              </thead>
              <tbody>
                {week.days.map((day, i) => {
                  const morning = day.entries.find(e => e.shiftType?.name === 'Morning')
                  const evening = day.entries.find(e => e.shiftType?.name === 'Evening')
                  const night = day.entries.find(e => e.shiftType?.name === 'Night')
                  const off = day.entries.find(e => e.isOff)

                  return (
                    <tr key={day.date} style={{
                      background: i % 2 === 0 ? 'var(--color-bg-card)' : 'var(--color-surface)',
                      borderBottom: '1px solid var(--color-surface)',
                    }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--color-text-heading)' }}>
                          {day.dayName}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                          {new Date(day.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        </div>
                      </td>
                      {[morning, evening, night, off].map((entry, idx) => (
                        <td key={idx} style={{ padding: '10px 16px' }}>
                          {entry ? (
                            <div
                              style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: entry.isOff ? 'default' : 'pointer' }}
                              onClick={() => !entry.isOff && entry.status === 'SCHEDULED' && setSelectedEntry(entry)}
                            >
                              <div style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: PERSON_COLORS[entry.user.name] ?? 'var(--color-secondary)',
                                flexShrink: 0,
                              }} />
                              <ShiftCell entry={entry} />
                            </div>
                          ) : (
                            <span style={{ color: 'var(--color-light)', fontSize: '12px' }}>—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}

     {selectedEntry && (
  <ShiftEditor
    entry={selectedEntry}
    allUsers={allUsers}
    onClose={() => setSelectedEntry(null)}
    onSaved={loadData}
    onToast={showToast}
  />
)}

<ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )

  
}