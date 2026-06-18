import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

type SlotKey = 'M' | 'E' | 'N' | 'O'
type DayEntry = [SlotKey, SlotKey, SlotKey, SlotKey]

const ROSTER_PATTERN: DayEntry[] = [
  ['M','E','N','O'], ['O','M','E','N'], ['N','O','M','E'], ['E','N','O','M'],
  ['M','E','N','O'], ['O','M','E','N'], ['N','O','M','E'],
  ['E','N','O','M'], ['M','E','N','O'], ['O','M','E','N'], ['N','O','M','E'],
  ['E','N','O','M'], ['M','E','N','O'], ['O','M','E','N'],
  ['N','O','M','E'], ['E','N','O','M'], ['M','E','N','O'], ['O','M','E','N'],
  ['N','O','M','E'], ['E','N','O','M'], ['M','E','N','O'],
  ['O','M','E','N'], ['N','O','M','E'], ['E','N','O','M'], ['M','E','N','O'],
  ['O','M','E','N'], ['N','O','M','E'], ['E','N','O','M'],
]

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const cycle = await prisma.rosterCycle.findUnique({ where: { id } })
    if (!cycle) return NextResponse.json({ error: 'Cycle not found' }, { status: 404 })
    if (cycle.status === 'CLOSED') {
      return NextResponse.json({ error: 'Cannot regenerate a closed cycle' }, { status: 400 })
    }

    const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } })
    if (users.length < 4) {
      return NextResponse.json({ error: 'Need at least 4 team members' }, { status: 400 })
    }

    const shiftTypes = await prisma.shiftType.findMany()
    const morning = shiftTypes.find(s => s.name === 'Morning')
    const evening = shiftTypes.find(s => s.name === 'Evening')
    const night   = shiftTypes.find(s => s.name === 'Night')

    if (!morning || !evening || !night) {
      return NextResponse.json({ error: 'Morning, Evening, Night shift types required' }, { status: 400 })
    }

    const SHIFTS: Record<SlotKey, string | null> = {
      M: morning.id,
      E: evening.id,
      N: night.id,
      O: null,
    }

    await prisma.rosterEntry.deleteMany({ where: { cycleId: id } })

    const startDate = new Date(cycle.startDate)
    let created = 0

    for (let dayIndex = 0; dayIndex < 28; dayIndex++) {
      const date = new Date(startDate)
      date.setDate(startDate.getDate() + dayIndex)
      const weekNumber = Math.floor(dayIndex / 7) + 1
      const daySlots = ROSTER_PATTERN[dayIndex]

      for (let personIndex = 0; personIndex < 4; personIndex++) {
        const slot = daySlots[personIndex]
        await prisma.rosterEntry.create({
          data: {
            userId:      users[personIndex].id,
            shiftTypeId: SHIFTS[slot],
            date,
            weekNumber,
            isOff:   slot === 'O',
            status:  'SCHEDULED',
            cycleId: id,
          },
        })
        created++
      }
    }

    return NextResponse.json({ success: true, entriesCreated: created })
  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Failed to generate roster' }, { status: 500 })
  }
}