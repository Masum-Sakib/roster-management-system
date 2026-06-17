export type ShiftType = {
  id: string
  name: string
  startTime: string
  endTime: string
  color: string
  shortCode: string
}

export type User = {
  id: string
  name: string
  initials: string
  color: string
}

// export type RosterEntry = {
//   id: string
//   userId: string
//   shiftTypeId: string | null
//   date: string
//   weekNumber: number
//   isOff: boolean
//   status: string
//   coveredById: string | null
//   user: User
//   shiftType: ShiftType | null
// }

export type RosterEntry = {
  id: string
  userId: string
  shiftTypeId: string | null
  date: string
  weekNumber: number
  isOff: boolean
  status: string
  coveredById: string | null
  coveredBy: User | null
  user: User
  shiftType: ShiftType | null
}

export type WeekData = {
  weekNumber: number
  days: DayData[]
}

export type DayData = {
  date: string
  dayName: string
  entries: RosterEntry[]
}

export type StaffSummary = {
  id: string
  name: string
  initials: string
  color: string
  totalShifts: number
  totalHours: number
  daysOff: number
  morning: number
  evening: number
  night: number
}

export type AbsenceEntry = {
  id: string
  rosterEntryId: string
  userId: string
  reason: string
  notes: string | null
  loggedAt: string
  user: User
  rosterEntry: RosterEntry
}

export type AbsenceStats = {
  total: number
  covered: number
  uncovered: number
  pending: number
  byPerson: { userId: string; name: string; initials: string; color: string; count: number }[]
}