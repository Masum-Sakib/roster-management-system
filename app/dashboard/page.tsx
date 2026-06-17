'use client'

import { useEffect, useState } from 'react'
import { StaffSummary } from '@/types/roster'
import SummaryCard from '@/components/dashboard/SummaryCard'

export default function DashboardPage() {
  const [summary, setSummary] = useState<StaffSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/summary')
      .then((r) => r.json())
      .then((data) => {
        setSummary(data)
        setLoading(false)
      })
  }, [])

  const totalShifts = summary.reduce((sum, s) => sum + s.totalShifts, 0)
  const totalHours = summary.reduce((sum, s) => sum + s.totalHours, 0)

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
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            marginBottom: '24px',
          }}>
            <div style={{ background: 'var(--color-navy)', borderRadius: 'var(--radius-lg)', padding: '16px 18px' }}>
              <div style={{ fontSize: '11px', color: 'var(--color-light)' }}>Team members</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#fff' }}>{summary.length}</div>
            </div>
            <div style={{ background: 'var(--color-deep)', borderRadius: 'var(--radius-lg)', padding: '16px 18px' }}>
              <div style={{ fontSize: '11px', color: 'var(--color-light)' }}>Total shifts/month</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#fff' }}>{totalShifts}</div>
            </div>
            <div style={{ background: 'var(--color-primary)', borderRadius: 'var(--radius-lg)', padding: '16px 18px' }}>
              <div style={{ fontSize: '11px', color: 'var(--color-light)' }}>Total hours/month</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#fff' }}>{totalHours}</div>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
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