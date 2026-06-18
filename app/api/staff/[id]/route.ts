import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, initials, color } = body

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(initials && { initials }),
        ...(color && { color }),
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Staff update error:', error)
    return NextResponse.json({ error: 'Failed to update staff' }, { status: 500 })
  }
}