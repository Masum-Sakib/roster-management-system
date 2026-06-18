import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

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

async function main() {
  console.log('🌱 Seeding database...')

  // Clean in correct dependency order
  await prisma.absenceLog.deleteMany()
  await prisma.rosterEntry.deleteMany()
  await prisma.rosterCycle.deleteMany()
  await prisma.shiftType.deleteMany()
  await prisma.user.deleteMany()

  // Create team
  const p1 = await prisma.user.create({
    data: { name: 'Sakib',   initials: 'SK', color: '#0474C4' },
  })
  const p2 = await prisma.user.create({
    data: { name: 'Siam',    initials: 'SM', color: '#5379AE' },
  })
  const p3 = await prisma.user.create({
    data: { name: 'Momanin', initials: 'MM', color: '#06457F' },
  })
  const p4 = await prisma.user.create({
    data: { name: 'Moon',    initials: 'MN', color: '#2C444C' },
  })

  // Create shift types
  const morning = await prisma.shiftType.create({
    data: { name: 'Morning', startTime: '07:30', endTime: '15:30', color: '#BFDBFE', shortCode: 'M' },
  })
  const evening = await prisma.shiftType.create({
    data: { name: 'Evening', startTime: '15:30', endTime: '23:30', color: '#FDE68A', shortCode: 'E' },
  })
  const night = await prisma.shiftType.create({
    data: { name: 'Night',   startTime: '23:30', endTime: '07:30', color: '#DDD6FE', shortCode: 'N' },
  })

  // Create first cycle
  const firstCycle = await prisma.rosterCycle.create({
    data: {
      cycleRef:     'CYC-2026-001',
      label:        'Jun–Jul 2026',
      startDate:    new Date('2026-06-21'),
      endDate:      new Date('2026-07-18'),
      status:       'ACTIVE',
      organisation: 'Project 2morrow Software Ltd',
    },
  })

  // Map slot keys to shift IDs
  const SHIFTS: Record<SlotKey, string | null> = {
    M: morning.id,
    E: evening.id,
    N: night.id,
    O: null,
  }

  const people = [p1, p2, p3, p4]
  const startDate = new Date('2026-06-21')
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
          userId:      people[personIndex].id,
          shiftTypeId: SHIFTS[slot],
          date,
          weekNumber,
          isOff:   slot === 'O',
          status:  'SCHEDULED',
          cycleId: firstCycle.id,
        },
      })
      created++
    }
  }

  console.log('✅ Done! Seeded:')
  console.log(`   4 people`)
  console.log(`   3 shift types`)
  console.log(`   1 active cycle — CYC-2026-001 (Jun–Jul 2026)`)
  console.log(`   ${created} roster entries`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })