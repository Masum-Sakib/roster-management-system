'use client'

import { useCycle } from '@/lib/CycleContext'
import { useEffect, useState } from 'react'
import { StaffSummary } from '@/types/roster'
import SummaryCard from '@/components/dashboard/SummaryCard'

export default function DashboardPage() {
  const [summary, setSummary] = useState<StaffSummary[]>([])
  const [loading, setLoading] = useState(true)
  const { selectedCycleId } = useCycle()


  // useEffect(() => {
  //   if (!selectedCycleId) return
  //   setLoading(true)
  //   fetch(`/api/summary?cycleId=${selectedCycleId}`)
  //     .then((r) => r.json())
  //     .then((data) => {
  //       setSummary(data)
  //       setLoading(false)
  //     })
  // }, [selectedCycleId])

  // const totalShifts = summary.reduce((sum, s) => sum + s.totalShifts, 0)
  // const totalHours = summary.reduce((sum, s) => sum + s.totalHours, 0)
useEffect(() => {
    if (!selectedCycleId) return
    setLoading(true)
    fetch(`/api/summary?cycleId=${selectedCycleId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Invalid')
        setSummary(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [selectedCycleId])

  const totalScheduledShifts = summary.reduce((sum, s) => sum + s.scheduledShifts, 0)
  const totalWorkedHours = summary.reduce((sum, s) => sum + s.workedHours, 0)
  const totalAbsences = summary.reduce((sum, s) => sum + s.absences, 0)


  return (
    <main style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '32px 24px',
      background: 'var(--color-bg-page)',
      minHeight: '100vh',
    }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-text-heading)', margin: 0 }}>
          Dashboard
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '6px', fontSize: '14px' }}>
          Team summary for the current 4-week cycle
        </p>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          Loading dashboard...
        </div>
      ) : (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '12px',
            marginBottom: '24px',
          }}>
            <div style={{ background: 'var(--color-navy)', borderRadius: 'var(--radius-lg)', padding: '16px 18px' }}>
              <div style={{ fontSize: '11px', color: 'var(--color-light)' }}>Team members</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#fff' }}>{summary.length}</div>
            </div>
            <div style={{ background: 'var(--color-deep)', borderRadius: 'var(--radius-lg)', padding: '16px 18px' }}>
              <div style={{ fontSize: '11px', color: 'var(--color-light)' }}>Actual hours worked</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#fff' }}>{totalWorkedHours}</div>
            </div>
            <div style={{ background: totalAbsences > 0 ? '#A32D2D' : 'var(--color-primary)', borderRadius: 'var(--radius-lg)', padding: '16px 18px' }}>
              <div style={{ fontSize: '11px', color: 'var(--color-light)' }}>Absences this cycle</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#fff' }}>{totalAbsences}</div>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '14px',
          }}>
            {summary.map((staff) => (
              <SummaryCard key={staff.id} staff={staff} />
            ))}
          </div>
        </>
      )}
    </main>
  )
}