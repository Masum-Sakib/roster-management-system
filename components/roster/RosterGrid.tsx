'use client'

import { useEffect, useState } from 'react'
import { RosterEntry, WeekData, DayData } from '@/types/roster'
import ShiftCell from './ShiftCell'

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

// const PERSON_COLORS: Record<string, string> = {
//   'Person 1': '#378ADD',
//   'Person 2': '#7F77DD',
//   'Person 3': '#1D9E75',
//   'Person 4': '#BA7517',
// }

const PERSON_COLORS: Record<string, string> = {
  'Sakib': '#0474C4',
  'Siam': '#5379AE',
  'Momanin': '#06457F',
  'Moon': '#2C444C',
}

export default function RosterGrid() {
  const [weeks, setWeeks] = useState<WeekData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/roster')
      .then((r) => r.json())
      .then((data) => {
        setWeeks(groupIntoWeeks(data))
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load roster')
        setLoading(false)
      })
  }, [])

  if (loading) return (
    <div style={{ padding: '40px', textAlign: 'center', color: '#6B7280' }}>
      Loading roster...
    </div>
  )

  if (error) return (
    <div style={{ padding: '40px', textAlign: 'center', color: '#EF4444' }}>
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
              background: '#1E293B',
              color: '#fff',
              borderRadius: '6px',
              padding: '2px 10px',
              fontSize: '12px',
              fontWeight: 600,
            }}>
              Week {week.weekNumber}
            </span>
            <span style={{ fontSize: '13px', color: '#6B7280' }}>
              {week.days.length} days · {week.days.length * 3} shifts
            </span>
          </div>

          <div style={{
            background: '#fff',
            border: '1px solid #E5E7EB',
            borderRadius: '12px',
            overflow: 'hidden',
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#F8FAFC' }}>
                  <th style={{
                    padding: '10px 16px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#475569',
                    borderBottom: '1px solid #E5E7EB',
                    width: '80px',
                  }}>Day</th>
                  <th style={{
                    padding: '10px 16px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#375ADD',
                    borderBottom: '1px solid #E5E7EB',
                  }}>Morning 07:30–15:30</th>
                  <th style={{
                    padding: '10px 16px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#92400E',
                    borderBottom: '1px solid #E5E7EB',
                  }}>Evening 15:30–23:30</th>
                  <th style={{
                    padding: '10px 16px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#5B21B6',
                    borderBottom: '1px solid #E5E7EB',
                  }}>Night 23:30–07:30</th>
                  <th style={{
                    padding: '10px 16px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#9CA3AF',
                    borderBottom: '1px solid #E5E7EB',
                  }}>Off</th>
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
                      background: i % 2 === 0 ? '#fff' : '#FAFAFA',
                      borderBottom: '1px solid #F1F5F9',
                    }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 600, fontSize: '13px', color: '#1E293B' }}>
                          {day.dayName}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                          {new Date(day.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        </div>
                      </td>
                      {[morning, evening, night, off].map((entry, idx) => (
                        <td key={idx} style={{ padding: '10px 16px' }}>
                          {entry ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: PERSON_COLORS[entry.user.name] ?? '#888',
                                flexShrink: 0,
                              }} />
                              <ShiftCell entry={entry} />
                            </div>
                          ) : (
                            <span style={{ color: '#E5E7EB', fontSize: '12px' }}>—</span>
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
    </div>
  )
}