import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

function escapeCSV(value: string | null | undefined): string {
  if (value === null || value === undefined) return ''
  const str = String(value)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function row(values: (string | number | boolean | null | undefined)[]): string {
  return values.map(v => escapeCSV(v === true ? 'TRUE' : v === false ? 'FALSE' : v as string)).join(',')
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') ?? 'full'

    const cycle = await prisma.rosterCycle.findUnique({ where: { id } })
    if (!cycle) return NextResponse.json({ error: 'Cycle not found' }, { status: 404 })

    const entries = await prisma.rosterEntry.findMany({
      where: { cycleId: id },
      include: {
        user:      true,
        shiftType: true,
        coveredBy: true,
        absenceLog: true,
      },
      orderBy: [{ date: 'asc' }, { user: { name: 'asc' } }],
    })

    const exportedAt = new Date().toISOString()
    const safeLabel  = cycle.label.replace(/[^a-zA-Z0-9-]/g, '-')

    if (type === 'summary') {
      const users = await prisma.user.findMany({ orderBy: { name: 'asc' } })
      const lines: string[] = []

      lines.push('# ROSTER SUMMARY REPORT')
      lines.push(`# Organisation: ${cycle.organisation}`)
      lines.push(`# Cycle: ${cycle.cycleRef} — ${cycle.label}`)
      lines.push(`# Period: ${cycle.startDate.toISOString().split('T')[0]} to ${cycle.endDate.toISOString().split('T')[0]}`)
      lines.push(`# Exported: ${exportedAt}`)
      lines.push(`# Status: ${cycle.status}`)
      lines.push('')
      lines.push(row([
        'employee_name',
        'total_shifts',
        'total_hours',
        'morning_shifts',
        'evening_shifts',
        'night_shifts',
        'days_off',
        'absences',
        'shifts_covered_for_others',
      ]))

      for (const user of users) {
        const userEntries = entries.filter(e => e.userId === user.id)
        const morning  = userEntries.filter(e => e.shiftType?.name === 'Morning').length
        const evening  = userEntries.filter(e => e.shiftType?.name === 'Evening').length
        const night    = userEntries.filter(e => e.shiftType?.name === 'Night').length
        const daysOff  = userEntries.filter(e => e.isOff).length
        const absences = userEntries.filter(e => e.status === 'ABSENT' || e.status === 'COVERED').length
        const covered  = entries.filter(e => e.coveredById === user.id).length
        const total    = morning + evening + night

        lines.push(row([
          user.name,
          total,
          total * 8,
          morning,
          evening,
          night,
          daysOff,
          absences,
          covered,
        ]))
      }

      const csv = lines.join('\r\n')
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="roster_${safeLabel}_summary_${exportedAt.split('T')[0]}.csv"`,
        },
      })
    }

    const lines: string[] = []
    lines.push('# ROSTER FULL REPORT')
    lines.push(`# Organisation: ${cycle.organisation}`)
    lines.push(`# Cycle: ${cycle.cycleRef} — ${cycle.label}`)
    lines.push(`# Period: ${cycle.startDate.toISOString().split('T')[0]} to ${cycle.endDate.toISOString().split('T')[0]}`)
    lines.push(`# Exported: ${exportedAt}`)
    lines.push(`# Status: ${cycle.status}`)
    lines.push(`# Total entries: ${entries.length}`)
    lines.push('')
    lines.push(row([
      'organisation',
      'cycle_ref',
      'cycle_label',
      'cycle_start',
      'cycle_end',
      'date',
      'day_of_week',
      'week_number',
      'employee_name',
      'shift_type',
      'shift_start',
      'shift_end',
      'hours',
      'is_day_off',
      'status',
      'absent',
      'absence_reason',
      'covered',
      'covered_by',
      'absence_notes',
      'exported_at',
    ]))

    const DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

    for (const entry of entries) {
      const date     = new Date(entry.date)
      const isAbsent = entry.status === 'ABSENT' || entry.status === 'COVERED'
      const isCovered = entry.status === 'COVERED'

      lines.push(row([
        cycle.organisation,
        cycle.cycleRef,
        cycle.label,
        cycle.startDate.toISOString().split('T')[0],
        cycle.endDate.toISOString().split('T')[0],
        date.toISOString().split('T')[0],
        DAY_NAMES[date.getDay()],
        entry.weekNumber,
        entry.user.name,
        entry.isOff ? 'OFF' : (entry.shiftType?.name ?? ''),
        entry.isOff ? '' : (entry.shiftType?.startTime ?? ''),
        entry.isOff ? '' : (entry.shiftType?.endTime ?? ''),
        entry.isOff ? 0 : 8,
        entry.isOff,
        entry.status,
        isAbsent,
        entry.absenceLog?.reason ?? '',
        isCovered,
        entry.coveredBy?.name ?? '',
        entry.absenceLog?.notes ?? '',
        exportedAt,
      ]))
    }

    const csv = lines.join('\r\n')
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="roster_${safeLabel}_full_${exportedAt.split('T')[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({ error: 'Failed to export' }, { status: 500 })
  }
}