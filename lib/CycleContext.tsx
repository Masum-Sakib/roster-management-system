'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { RosterCycle } from '@/types/roster'

type CycleContextType = {
  cycles: RosterCycle[]
  selectedCycleId: string | null
  selectedCycle: RosterCycle | null
  setSelectedCycleId: (id: string) => void
  loading: boolean
  reloadCycles: () => void
}

const CycleContext = createContext<CycleContextType | undefined>(undefined)

export function CycleProvider({ children }: { children: ReactNode }) {
  const [cycles, setCycles] = useState<RosterCycle[]>([])
  const [selectedCycleId, setSelectedCycleId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  function reloadCycles() {
    fetch('/api/cycles')
      .then(r => r.json())
      .then((data: RosterCycle[]) => {
        setCycles(data)
        const active = data.find(c => c.status === 'ACTIVE')
        setSelectedCycleId(prev => prev ?? active?.id ?? data[0]?.id ?? null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => { reloadCycles() }, [])

  const selectedCycle = cycles.find(c => c.id === selectedCycleId) ?? null

  return (
    <CycleContext.Provider value={{ cycles, selectedCycleId, selectedCycle, setSelectedCycleId, loading, reloadCycles }}>
      {children}
    </CycleContext.Provider>
  )
}

export function useCycle() {
  const ctx = useContext(CycleContext)
  if (!ctx) throw new Error('useCycle must be used within CycleProvider')
  return ctx
}