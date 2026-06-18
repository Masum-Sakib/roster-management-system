import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { action } = body

    const cycle = await prisma.rosterCycle.findUnique({ where: { id } })
    if (!cycle) return NextResponse.json({ error: 'Cycle not found' }, { status: 404 })

    if (action === 'activate') {
      if (cycle.status !== 'DRAFT') {
        return NextResponse.json({ error: 'Only draft cycles can be activated' }, { status: 400 })
      }
      const activeExists = await prisma.rosterCycle.findFirst({
        where: { status: 'ACTIVE' },
      })
      if (activeExists) {
        return NextResponse.json({
          error: `Cannot activate — cycle "${activeExists.label}" is already active. Close it first.`,
        }, { status: 409 })
      }
      const updated = await prisma.rosterCycle.update({
        where: { id },
        data:  { status: 'ACTIVE' },
      })
      return NextResponse.json(updated)
    }

    if (action === 'close') {
      if (cycle.status !== 'ACTIVE') {
        return NextResponse.json({ error: 'Only active cycles can be closed' }, { status: 400 })
      }
      const updated = await prisma.rosterCycle.update({
        where: { id },
        data:  { status: 'CLOSED', closedAt: new Date() },
      })
      return NextResponse.json(updated)
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (error) {
    console.error('Cycle update error:', error)
    return NextResponse.json({ error: 'Failed to update cycle' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const cycle = await prisma.rosterCycle.findUnique({ where: { id } })

    if (!cycle) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (cycle.status !== 'DRAFT') {
      return NextResponse.json({ error: 'Only draft cycles can be deleted' }, { status: 400 })
    }

    await prisma.rosterEntry.deleteMany({ where: { cycleId: id } })
    await prisma.rosterCycle.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Cycle delete error:', error)
    return NextResponse.json({ error: 'Failed to delete cycle' }, { status: 500 })
  }
}