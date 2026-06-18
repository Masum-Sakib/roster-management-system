import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const cycleId = searchParams.get('cycleId')

    let resolvedCycleId = cycleId

    if (!resolvedCycleId) {
      const activeCycle = await prisma.rosterCycle.findFirst({
        where: { status: 'ACTIVE' },
      })
      resolvedCycleId = activeCycle?.id ?? null
    }

    if (!resolvedCycleId) {
      return NextResponse.json([])
    }

    const entries = await prisma.rosterEntry.findMany({
      where: { cycleId: resolvedCycleId },
      include: { user: true, shiftType: true, coveredBy: true },
      orderBy: [{ date: 'asc' }, { user: { name: 'asc' } }],
    })

    return NextResponse.json(entries.map(e => ({
      ...e,
      date: e.date.toISOString(),
    })))
  } catch (error) {
    console.error('Roster fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch roster' }, { status: 500 })
  }
}