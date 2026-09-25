import { NextResponse } from 'next/server'
import { prisma }        from '@/lib/prisma'
import { verifySession } from '@/lib/session'

export async function GET() {
  const session = await verifySession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Current time in Bangladesh (UTC+6)
  const now       = new Date()
  const bdNow     = new Date(now.getTime() + 6 * 60 * 60 * 1000)
  const hour      = bdNow.getUTCHours()
  const min       = bdNow.getUTCMinutes()
  const totalMin  = hour * 60 + min

  // Determine shift and lookup date
  // Morning  07:30–15:30  (450–929 min)
  // Evening  15:30–23:30  (930–1409 min)
  // Night    23:30–07:30  (1410+ or 0–449 min — spans midnight)
  let shiftName:  string
  let lookupDate: Date

  const todayUTC = new Date(
    Date.UTC(bdNow.getUTCFullYear(), bdNow.getUTCMonth(), bdNow.getUTCDate())
  )

  if (totalMin >= 450 && totalMin < 930) {
    shiftName  = 'Morning'
    lookupDate = todayUTC
  } else if (totalMin >= 930 && totalMin < 1410) {
    shiftName  = 'Evening'
    lookupDate = todayUTC
  } else if (totalMin >= 1410) {
    // 23:30–23:59 — Night entry date is today
    shiftName  = 'Night'
    lookupDate = todayUTC
  } else {
    // 00:00–07:29 — Night entry date was yesterday
    shiftName  = 'Night'
    const yesterday = new Date(todayUTC)
    yesterday.setUTCDate(yesterday.getUTCDate() - 1)
    lookupDate = yesterday
  }

  // Need an active cycle
  const activeCycle = await prisma.rosterCycle.findFirst({
    where: { status: 'ACTIVE' },
  })
  if (!activeCycle) return NextResponse.json(null)

  // Find the entry for this shift on this date
  const entry = await prisma.rosterEntry.findFirst({
    where: {
      cycleId: activeCycle.id,
      isOff:   false,
      date: {
        gte: lookupDate,
        lt:  new Date(lookupDate.getTime() + 24 * 60 * 60 * 1000),
      },
      shiftType: { name: shiftName },
    },
    include: {
      user:      { select: { id: true, name: true, initials: true, color: true, phone: true } },
      shiftType: true,
    },
  })

  if (!entry?.shiftType) return NextResponse.json(null)

  return NextResponse.json({
    shiftName:  entry.shiftType.name,
    shiftStart: entry.shiftType.startTime,
    shiftEnd:   entry.shiftType.endTime,
    person:     entry.user,
    date:       lookupDate.toISOString().split('T')[0],
  })
}