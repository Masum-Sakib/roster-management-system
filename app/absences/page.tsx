'use client'

import { useCycle } from '@/lib/CycleContext'
import { useEffect, useState } from 'react'
import { AbsenceEntry, AbsenceStats } from '@/types/roster'
import AbsenceStatsRow from '@/components/absences/AbsenceStats'
import AbsenceTable from '@/components/absences/AbsenceTable'
import ToastContainer from '@/components/ui/ToastContainer'
import { useToast } from '@/lib/useToast'

export default function AbsencesPage() {
  const [absences, setAbsences] = useState<AbsenceEntry[]>([])
  const [stats, setStats] = useState<AbsenceStats | null>(null)
  const [loading, setLoading] = useState(true)
  const { toasts, showToast, dismissToast } = useToast()
  const { selectedCycleId } = useCycle()


  // function loadData() {
  //   if (!selectedCycleId) return
  //   Promise.all([
  //     fetch(`/api/absences?cycleId=${selectedCycleId}`).then((r) => r.json()),
  //     fetch(`/api/absences/stats?cycleId=${selectedCycleId}`).then((r) => r.json()),
  //   ]).then(([absencesData, statsData]) => {
  //     setAbsences(absencesData)
  //     setStats(statsData)
  //     setLoading(false)
  //   })
  // }

  function loadData() {
    if (!selectedCycleId) return
    Promise.all([
      fetch(`/api/absences?cycleId=${selectedCycleId}`).then(r => r.json()),
      fetch(`/api/absences/stats?cycleId=${selectedCycleId}`).then(r => r.json()),
    ]).then(([absencesData, statsData]) => {
      setAbsences(Array.isArray(absencesData) ? absencesData : [])
      setStats(statsData)
      setLoading(false)
    }).catch(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [selectedCycleId])

  return (
   <main style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '24px 16px',
      background: 'var(--color-bg-page)',
      minHeight: '100vh',
    }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-text-heading)', margin: 0 }}>
          Absence log
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '6px', fontSize: '14px' }}>
          Track absences and coverage across the team
        </p>
      </div>

      {loading || !stats ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          Loading absences...
        </div>
      ) : absences.length === 0 ? (
        <div style={{
          background: 'var(--color-bg-card)',
          border: '1px dashed var(--color-light)',
          borderRadius: 'var(--radius-lg)',
          padding: '40px',
          textAlign: 'center',
          color: 'var(--color-text-muted)',
        }}>
          No absences logged yet. This is good news — full attendance so far!
        </div>
      ) : (
        <>
          <AbsenceStatsRow stats={stats} />
          <AbsenceTable absences={absences} onUndo={loadData} onToast={showToast} />
        </>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </main>
  )
}