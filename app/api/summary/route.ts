import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        rosterEntries: {
          include: { shiftType: true },
        },
      },
    })

    const summary = users.map((user) => {
      const entries = user.rosterEntries
      const morning = entries.filter((e) => e.shiftType?.name === 'Morning').length
      const evening = entries.filter((e) => e.shiftType?.name === 'Evening').length
      const night = entries.filter((e) => e.shiftType?.name === 'Night').length
      const daysOff = entries.filter((e) => e.isOff).length
      const totalShifts = morning + evening + night
      const totalHours = totalShifts * 8

      return {
        id: user.id,
        name: user.name,
        initials: user.initials,
        color: user.color,
        totalShifts,
        totalHours,
        daysOff,
        morning,
        evening,
        night,
      }
    })

    return NextResponse.json(summary)
  } catch (error) {
    console.error('Summary fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch summary' }, { status: 500 })
  }
}