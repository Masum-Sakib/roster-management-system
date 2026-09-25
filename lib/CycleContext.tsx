'use client'

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react'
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

  // const reloadCycles = useCallback(() => {
  //   setLoading(true)
  //   fetch('/api/cycles')
  //     .then(r => {
  //       if (!r.ok) throw new Error('Failed to fetch cycles')
  //       return r.json()
  //     })
  //     .then((data: unknown) => {
  //       const safeData = Array.isArray(data) ? data as RosterCycle[] : []
  //       setCycles(safeData)
  //       setSelectedCycleId(prev => {
  //         if (prev && safeData.find(c => c.id === prev)) return prev
  //         const active = safeData.find(c => c.status === 'ACTIVE')
  //         return active?.id ?? safeData[0]?.id ?? null
  //       })
  //       setLoading(false)
  //     })
  //     .catch((err) => {
  //       console.error('CycleContext fetch error:', err)
  //       setCycles([])
  //       setLoading(false)
  //     })
  // }, [])

  const reloadCycles = useCallback(() => {
    setLoading(true)
    fetch('/api/cycles')
      .then(r => {
        if (r.status === 401) {
          setCycles([])
          setLoading(false)
          return null
        }
        if (!r.ok) throw new Error('Failed to fetch cycles')
        return r.json()
      })
      .then((data: unknown) => {
        if (data === null) return
        const safeData = Array.isArray(data) ? data as RosterCycle[] : []
        setCycles(safeData)
        setSelectedCycleId(prev => {
          if (prev && safeData.find(c => c.id === prev)) return prev
          const active = safeData.find(c => c.status === 'ACTIVE')
          return active?.id ?? safeData[0]?.id ?? null
        })
        setLoading(false)
      })
      .catch((err) => {
        console.error('CycleContext fetch error:', err)
        setCycles([])
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    reloadCycles()
  }, [reloadCycles])

  const selectedCycle = cycles.find(c => c.id === selectedCycleId) ?? null

  return (
    <CycleContext.Provider value={{
      cycles,
      selectedCycleId,
      selectedCycle,
      setSelectedCycleId,
      loading,
      reloadCycles,
    }}>
      {children}
    </CycleContext.Provider>
  )
}

export function useCycle() {
  const ctx = useContext(CycleContext)
  if (!ctx) throw new Error('useCycle must be used within CycleProvider')
  return ctx
}