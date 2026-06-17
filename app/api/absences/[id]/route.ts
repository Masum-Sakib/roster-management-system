import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const absence = await prisma.absenceLog.findUnique({
      where: { id },
    })

    if (!absence) {
      return NextResponse.json({ error: 'Absence not found' }, { status: 404 })
    }

    await prisma.rosterEntry.update({
      where: { id: absence.rosterEntryId },
      data: { status: 'SCHEDULED', coveredById: null },
    })

    await prisma.absenceLog.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Absence delete error:', error)
    return NextResponse.json({ error: 'Failed to delete absence' }, { status: 500 })
  }
}