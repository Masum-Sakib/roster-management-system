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
    if (!resolvedCycleId) {
      return NextResponse.json({ total: 0, covered: 0, uncovered: 0, pending: 0, byPerson: [] })
    }

    const absences = await prisma.absenceLog.findMany({
      where: { rosterEntry: { cycleId: resolvedCycleId } },
      include: { user: true, rosterEntry: true },
    })

    const total = absences.length
    const covered = absences.filter((a) => a.rosterEntry.status === 'COVERED').length
    const uncovered = absences.filter((a) => a.rosterEntry.status === 'ABSENT' && !a.rosterEntry.coveredById).length
    const pending = total - covered - uncovered

    const byPersonMap: Record<string, { userId: string; name: string; initials: string; color: string; count: number }> = {}
    for (const a of absences) {
      if (!byPersonMap[a.userId]) {
        byPersonMap[a.userId] = { userId: a.userId, name: a.user.name, initials: a.user.initials, color: a.user.color, count: 0 }
      }
      byPersonMap[a.userId].count++
    }

    return NextResponse.json({
      total, covered, uncovered, pending,
      byPerson: Object.values(byPersonMap).sort((a, b) => b.count - a.count),
    })
  } catch (error) {
    console.error('Absence stats error:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}