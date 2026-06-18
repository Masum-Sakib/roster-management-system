import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, startTime, endTime, color, shortCode } = body

    const updated = await prisma.shiftType.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(startTime && { startTime }),
        ...(endTime && { endTime }),
        ...(color && { color }),
        ...(shortCode && { shortCode }),
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Shift update error:', error)
    return NextResponse.json({ error: 'Failed to update shift' }, { status: 500 })
  }
}