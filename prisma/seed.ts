import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

type ShiftCode = 'M' | 'E' | 'N' | 'O'

const ROTATION: [ShiftCode, ShiftCode, ShiftCode, ShiftCode][] = [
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
  console.log('\n🌱 Seeding RosterApp database...\n')

  // ── 0. Clean slate (reverse dependency order) ────────────────────────────────
  await prisma.swapRequest.deleteMany()
  await prisma.absenceLog.deleteMany()
  await prisma.rosterEntry.deleteMany()
  await prisma.rosterCycle.deleteMany()
  await prisma.shiftType.deleteMany()
  await prisma.user.deleteMany()
  console.log('  ✓ Existing data cleared')

  const SALT = 10
  const adminHash = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD ?? 'Admin@P2M2026', SALT)
  const empHash   = await bcrypt.hash(process.env.SEED_EMPLOYEE_PASSWORD ?? 'Team@P2M2026', SALT)
  console.log('  ✓ Passwords hashed')

  // ── 1. Super Admin ────────────────────────────────────────────────────────────
  await prisma.user.upsert({
    where:  { email: 'admin@p2msoft.com' },
    update: {},
    create: {
      name:         'Masum B. Sakib',
      initials:     'MB',
      color:        '#E11D48',
      role:         'SUPER_ADMIN',
      passwordHash: adminHash,
      email:        'admin@p2msoft.com',
    },
  })

  // ── 2. Employees (order = rotation order P1/P2/P3/P4) ────────────────────────
  const sakib = await prisma.user.upsert({
    where:  { email: 'sakib@p2msoft.com' },
    update: {},
    create: {
      name: 'Sakib', initials: 'SK', color: '#0474C4',
      role: 'EMPLOYEE', passwordHash: empHash,
      email: 'sakib@p2msoft.com', phone: '+8801910419272',
    },
  })

  const siam = await prisma.user.upsert({
    where:  { email: 'siam@p2msoft.com' },
    update: {},
    create: {
      name: 'Siam', initials: 'SM', color: '#5379AE',
      role: 'EMPLOYEE', passwordHash: empHash,
      email: 'siam@p2msoft.com', phone: '+8801631086947',
    },
  })

  const momanin = await prisma.user.upsert({
    where:  { email: 'momanin@p2msoft.com' },
    update: {},
    create: {
      name: 'Momanin', initials: 'MM', color: '#06457F',
      role: 'EMPLOYEE', passwordHash: empHash,
      email: 'momanin@p2msoft.com', phone: '+8801531715326',
    },
  })

  const moon = await prisma.user.upsert({
    where:  { email: 'moon@p2msoft.com' },
    update: {},
    create: {
      name: 'Moon', initials: 'MN', color: '#2C444C',
      role: 'EMPLOYEE', passwordHash: empHash,
      email: 'moon@p2msoft.com', phone: '+8801712910047',
    },
  })

  const people = [sakib, siam, momanin, moon]
  console.log('  ✓ Users created  (1 super admin + 4 employees)')

  // ── 3. Shift types ────────────────────────────────────────────────────────────
  const morning = await prisma.shiftType.upsert({
    where:  { id: 'shift-morning' },
    update: {},
    create: { id: 'shift-morning', name: 'Morning', startTime: '07:30', endTime: '15:30', color: '#BFDBFE', shortCode: 'M' },
  })
  const evening = await prisma.shiftType.upsert({
    where:  { id: 'shift-evening' },
    update: {},
    create: { id: 'shift-evening', name: 'Evening', startTime: '15:30', endTime: '23:30', color: '#FDE68A', shortCode: 'E' },
  })
  const night = await prisma.shiftType.upsert({
    where:  { id: 'shift-night' },
    update: {},
    create: { id: 'shift-night', name: 'Night', startTime: '23:30', endTime: '07:30', color: '#DDD6FE', shortCode: 'N' },
  })

  console.log('  ✓ Shift types created  (Morning / Evening / Night)')

  const shiftMap: Record<ShiftCode, string | null> = {
    M: morning.id,
    E: evening.id,
    N: night.id,
    O: null,
  }

  // ── 4. Roster cycle ───────────────────────────────────────────────────────────
  const cycleStart = new Date('2026-06-21T00:00:00.000Z')

  const cycle = await prisma.rosterCycle.upsert({
    where:  { cycleRef: 'CYC-2026-001' },
    update: {},
    create: {
      cycleRef:     'CYC-2026-001',
      label:        'Jun–Jul 2026',
      startDate:    cycleStart,
      endDate:      new Date('2026-07-18T00:00:00.000Z'),
      status:       'ACTIVE',
      organisation: 'Project 2morrow Software Ltd',
    },
  })

  console.log('  ✓ Roster cycle created  (CYC-2026-001 · ACTIVE)')

  // ── 5. Roster entries (28 days × 4 people = 112 rows) ────────────────────────
  let entryCount = 0

  for (let day = 0; day < 28; day++) {
    const date = new Date(cycleStart)
    date.setUTCDate(date.getUTCDate() + day)
    const weekNumber = Math.floor(day / 7) + 1
    const dayPattern = ROTATION[day]

    for (let p = 0; p < 4; p++) {
      const code = dayPattern[p]
      await prisma.rosterEntry.create({
        data: {
          userId:      people[p].id,
          shiftTypeId: shiftMap[code],
          date,
          weekNumber,
          isOff:       code === 'O',
          status:      'SCHEDULED',
          cycleId:     cycle.id,
        },
      })
      entryCount++
    }
  }

  console.log(`  ✓ ${entryCount} roster entries created  (28 days × 4 people)`)
  console.log('\n✅ Seeding complete!\n')
  console.log('─────────────────────────────────────────')
  console.log('  Super Admin  admin@p2msoft.com')
  console.log(`               ${process.env.SEED_ADMIN_PASSWORD ?? 'Admin@P2M2026'}`)
  console.log('  Employees    [name]@p2msoft.com')
  console.log(`               ${process.env.SEED_EMPLOYEE_PASSWORD ?? 'Team@P2M2026'}`)
  console.log('─────────────────────────────────────────\n')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })