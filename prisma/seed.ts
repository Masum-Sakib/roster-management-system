import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  await prisma.absenceLog.deleteMany()
  await prisma.rosterEntry.deleteMany()
  await prisma.shiftType.deleteMany()
  await prisma.user.deleteMany()

  // const p1 = await prisma.user.create({ data: { name: 'Person 1', initials: 'P1', color: '#378ADD' } })
  // const p2 = await prisma.user.create({ data: { name: 'Person 2', initials: 'P2', color: '#7F77DD' } })
  // const p3 = await prisma.user.create({ data: { name: 'Person 3', initials: 'P3', color: '#1D9E75' } })
  // const p4 = await prisma.user.create({ data: { name: 'Person 4', initials: 'P4', color: '#BA7517' } })

  const p1 = await prisma.user.create({ data: { name: 'Sakib', initials: 'SK', color: '#0474C4' } })
const p2 = await prisma.user.create({ data: { name: 'Siam', initials: 'SM', color: '#5379AE' } })
const p3 = await prisma.user.create({ data: { name: 'Momanin', initials: 'MM', color: '#06457F' } })
const p4 = await prisma.user.create({ data: { name: 'Moon', initials: 'MN', color: '#2C444C' } })

  const morning = await prisma.shiftType.create({
    data: { name: 'Morning', startTime: '07:30', endTime: '15:30', color: '#BFDBFE', shortCode: 'M' },
  })
  const evening = await prisma.shiftType.create({
    data: { name: 'Evening', startTime: '15:30', endTime: '23:30', color: '#FDE68A', shortCode: 'E' },
  })
  const night = await prisma.shiftType.create({
    data: { name: 'Night', startTime: '23:30', endTime: '07:30', color: '#DDD6FE', shortCode: 'N' },
  })

  const SHIFTS = { M: morning.id, E: evening.id, N: night.id, O: null }

  type SlotKey = 'M' | 'E' | 'N' | 'O'
  type DayEntry = [SlotKey, SlotKey, SlotKey, SlotKey]

  const roster: DayEntry[] = [
    ['M','E','N','O'],
    ['O','M','E','N'],
    ['N','O','M','E'],
    ['E','N','O','M'],
    ['M','E','N','O'],
    ['O','M','E','N'],
    ['N','O','M','E'],

    ['E','N','O','M'],
    ['M','E','N','O'],
    ['O','M','E','N'],
    ['N','O','M','E'],
    ['E','N','O','M'],
    ['M','E','N','O'],
    ['O','M','E','N'],

    ['N','O','M','E'],
    ['E','N','O','M'],
    ['M','E','N','O'],
    ['O','M','E','N'],
    ['N','O','M','E'],
    ['E','N','O','M'],
    ['M','E','N','O'],

    ['O','M','E','N'],
    ['N','O','M','E'],
    ['E','N','O','M'],
    ['M','E','N','O'],
    ['O','M','E','N'],
    ['N','O','M','E'],
    ['E','N','O','M'],
  ]

  const people = [p1, p2, p3, p4]
  const startDate = new Date('2026-06-21')

  for (let dayIndex = 0; dayIndex < 28; dayIndex++) {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + dayIndex)
    const weekNumber = Math.floor(dayIndex / 7) + 1
    const daySlots = roster[dayIndex]

    for (let personIndex = 0; personIndex < 4; personIndex++) {
      const slot = daySlots[personIndex]
      const shiftTypeId = SHIFTS[slot]
      const isOff = slot === 'O'

      await prisma.rosterEntry.create({
        data: {
          userId: people[personIndex].id,
          shiftTypeId,
          date,
          weekNumber,
          isOff,
          status: 'SCHEDULED',
        },
      })
    }
  }

  console.log('✅ Done! Database seeded with:')
  console.log('   4 people')
  console.log('   3 shift types')
  console.log('   112 roster entries (4 people × 28 days)')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })