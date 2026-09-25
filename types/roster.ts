// ─── Role & Status literals ────────────────────────────────────────────────────
// These mirror the valid string values stored in SQLite.
// SQLite has no native enum support — Prisma enforces nothing at DB level,
// so all validation happens here and in API route handlers.

export type Role        = 'SUPER_ADMIN' | 'MANAGER' | 'EMPLOYEE' | 'VIEWER'
export type CycleStatus = 'DRAFT' | 'ACTIVE' | 'CLOSED'
export type EntryStatus = 'SCHEDULED' | 'ABSENT' | 'COVERED'
export type SwapStatus  = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED'

// ─── Core models ───────────────────────────────────────────────────────────────

export interface User {
  id:           string
  name:         string
  initials:     string
  color:        string
  role:         Role
  phone?:       string | null
  email?:       string | null
  createdAt:    string
}

export interface ShiftType {
  id:        string
  name:      string
  startTime: string
  endTime:   string
  color:     string
  shortCode: string
}

export interface RosterCycle {
  id:           string
  cycleRef:     string
  label:        string
  startDate:    string
  endDate:      string
  status:       CycleStatus
  organisation: string
  createdAt:    string
  updatedAt:    string
  closedAt?:    string | null
}

export interface RosterEntry {
  id:          string
  userId:      string
  shiftTypeId: string | null
  date:        string
  weekNumber:  number
  isOff:       boolean
  status:      EntryStatus
  coveredById: string | null
  cycleId:     string
  createdAt:   string
  updatedAt:   string

  user:       User
  shiftType:  ShiftType | null
  coveredBy:  User | null
  absenceLog: AbsenceLog | null
}

export interface AbsenceLog {
  id:            string
  rosterEntryId: string
  userId:        string
  reason:        string
  notes:         string | null
  loggedAt:      string
}

export interface SwapRequest {
  id:               string
  requesterId:      string
  targetId:         string
  requesterEntryId: string
  targetEntryId:    string
  reason:           string | null
  status:           SwapStatus
  requestedAt:      string
  resolvedAt:       string | null
  resolvedById:     string | null

  requester:      User
  target:         User
  requesterEntry: RosterEntry
  targetEntry:    RosterEntry
  resolvedBy:     User | null
}

// ─── Dashboard ─────────────────────────────────────────────────────────────────

export interface StaffSummary {
  userId:                 string
  name:                   string
  initials:               string
  color:                  string
  role:                   Role
  scheduledShifts:        number
  scheduledHours:         number
  workedShifts:           number
  workedHours:            number
  absences:               number
  shiftsCoveredForOthers: number
  netDifference:          number
  morningShifts:          number
  eveningShifts:          number
  nightShifts:            number
  daysOff:                number
}

// ─── Grid helpers ──────────────────────────────────────────────────────────────

export interface DayData {
  date:    string
  dayName: string
  entries: RosterEntry[]
}

export interface WeekData {
  weekNumber: number
  days:       DayData[]
}