import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const cycleId = searchParams.get('cycleId')

    let resolvedCycleId = cycleId
    if (!resolvedCycleId) {
      const activeCycle = await prisma.rosterCycle.findFirst({ where: { status: 'ACTIVE' } })
      resolvedCycleId = activeCycle?.id ?? null
    }
    if (!resolvedCycleId) return NextResponse.json([])

    const users = await prisma.user.findMany({
      include: {
        rosterEntries: {
          where: { cycleId: resolvedCycleId },
          include: { shiftType: true },
        },
        coveredShifts: {
          where: { cycleId: resolvedCycleId },
          include: { shiftType: true },
        },
      },
    })

    const summary = users.map((user) => {
      const entries = user.rosterEntries
      const coveredForOthers = user.coveredShifts

      const morningScheduled = entries.filter(e => e.shiftType?.name === 'Morning').length
      const eveningScheduled = entries.filter(e => e.shiftType?.name === 'Evening').length
      const nightScheduled   = entries.filter(e => e.shiftType?.name === 'Night').length
      const daysOff          = entries.filter(e => e.isOff).length
      const scheduledShifts  = morningScheduled + eveningScheduled + nightScheduled
      const scheduledHours   = scheduledShifts * 8

      const absences = entries.filter(e => e.status === 'ABSENT' || e.status === 'COVERED').length
      const shiftsCoveredForOthers = coveredForOthers.length

      const workedShifts = scheduledShifts - absences + shiftsCoveredForOthers
      const workedHours  = workedShifts * 8

      return {
        id: user.id,
        name: user.name,
        initials: user.initials,
        color: user.color,
        scheduledShifts,
        scheduledHours,
        workedShifts,
        workedHours,
        daysOff,
        morning: morningScheduled,
        evening: eveningScheduled,
        night: nightScheduled,
        absences,
        shiftsCoveredForOthers,
        netDifference: workedShifts - scheduledShifts,
      }
    })

    return NextResponse.json(summary)
  } catch (error) {
    console.error('Summary fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch summary' }, { status: 500 })
  }
}