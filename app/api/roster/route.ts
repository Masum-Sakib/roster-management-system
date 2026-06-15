import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const entries = await prisma.rosterEntry.findMany({
      include: {
        user: true,
        shiftType: true,
      },
      orderBy: [
        { date: 'asc' },
        { user: { name: 'asc' } },
      ],
    })

    const serialized = entries.map((entry) => ({
      ...entry,
      date: entry.date.toISOString(),
    }))

    return NextResponse.json(serialized)
  } catch (error) {
    console.error('Roster fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch roster' },
      { status: 500 }
    )
  }
}