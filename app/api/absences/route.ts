import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// export async function GET() {
//   try {
//     const absences = await prisma.absenceLog.findMany({
//       include: {
//         user: true,
//         rosterEntry: {
//           include: { shiftType: true, user: true, coveredBy: true },
//         },
//       },
//       orderBy: { loggedAt: 'desc' },
//     })

//     const serialized = absences.map((a) => ({
//       ...a,
//       loggedAt: a.loggedAt.toISOString(),
//       rosterEntry: {
//         ...a.rosterEntry,
//         date: a.rosterEntry.date.toISOString(),
//       },
//     }))

//     return NextResponse.json(serialized)
//   } catch (error) {
//     console.error('Absence fetch error:', error)
//     return NextResponse.json({ error: 'Failed to fetch absences' }, { status: 500 })
//   }
// }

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

    const absences = await prisma.absenceLog.findMany({
      where: { rosterEntry: { cycleId: resolvedCycleId } },
      include: {
        user: true,
        rosterEntry: { include: { shiftType: true, user: true, coveredBy: true } },
      },
      orderBy: { loggedAt: 'desc' },
    })

    const serialized = absences.map((a) => ({
      ...a,
      loggedAt: a.loggedAt.toISOString(),
      rosterEntry: { ...a.rosterEntry, date: a.rosterEntry.date.toISOString() },
    }))

    return NextResponse.json(serialized)
  } catch (error) {
    console.error('Absence fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch absences' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { rosterEntryId, reason, notes, coveredById } = body

    if (!rosterEntryId || !reason) {
      return NextResponse.json({ error: 'rosterEntryId and reason are required' }, { status: 400 })
    }

    const updatedEntry = await prisma.rosterEntry.update({
      where: { id: rosterEntryId },
      data: {
        status: coveredById ? 'COVERED' : 'ABSENT',
        coveredById: coveredById || null,
      },
    })

    const absenceLog = await prisma.absenceLog.create({
      data: {
        rosterEntryId,
        userId: updatedEntry.userId,
        reason,
        notes: notes || null,
      },
      include: {
        user: true,
        rosterEntry: { include: { shiftType: true, user: true, coveredBy: true } },
      },
    })

    return NextResponse.json(absenceLog)
  } catch (error) {
    console.error('Absence create error:', error)
    return NextResponse.json({ error: 'Failed to log absence' }, { status: 500 })
  }
}