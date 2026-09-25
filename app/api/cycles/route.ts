import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// export async function GET() {
//   try {
//     const cycles = await prisma.rosterCycle.findMany({
//       orderBy: { startDate: 'desc' },
//       include: { _count: { select: { rosterEntries: true } } },
//     })
//     return NextResponse.json(cycles.map(c => ({
//       ...c,
//       startDate: c.startDate.toISOString(),
//       endDate:   c.endDate.toISOString(),
//       createdAt: c.createdAt.toISOString(),
//       closedAt:  c.closedAt?.toISOString() ?? null,
//     })))
//   } catch (error) {
//     console.error('Cycles fetch error:', error)
//     return NextResponse.json({ error: 'Failed to fetch cycles' }, { status: 500 })
//   }
// }

export async function GET() {
  try {
    const cycles = await prisma.rosterCycle.findMany({
      orderBy: { startDate: 'desc' },
      include: { _count: { select: { rosterEntries: true } } },
    })
    return NextResponse.json(cycles.map(c => ({
      ...c,
      startDate: c.startDate.toISOString(),
      endDate:   c.endDate.toISOString(),
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
      closedAt:  c.closedAt?.toISOString() ?? null,
    })))
  } catch (error) {
    console.error('Cycles fetch error:', error)
    return NextResponse.json([], { status: 200 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { label, startDate, organisation } = body

    if (!label || !startDate) {
      return NextResponse.json({ error: 'label and startDate required' }, { status: 400 })
    }

    const start = new Date(startDate)
    const end   = new Date(startDate)
    end.setDate(end.getDate() + 27)

    const count = await prisma.rosterCycle.count()
    const cycleRef = `CYC-${start.getFullYear()}-${String(count + 1).padStart(3, '0')}`

    const cycle = await prisma.rosterCycle.create({
      data: {
        cycleRef,
        label,
        startDate: start,
        endDate:   end,
        status:    'DRAFT',
        organisation: organisation ?? 'Project 2morrow Software Ltd',
      },
    })

    return NextResponse.json({
      ...cycle,
      startDate: cycle.startDate.toISOString(),
      endDate:   cycle.endDate.toISOString(),
      createdAt: cycle.createdAt.toISOString(),
      closedAt:  null,
    })
  } catch (error) {
    console.error('Cycle create error:', error)
    return NextResponse.json({ error: 'Failed to create cycle' }, { status: 500 })
  }
}