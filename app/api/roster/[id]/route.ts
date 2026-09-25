import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionUser, hasRole, unauthorized, forbidden } from '@/lib/auth'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sessionUser = await getSessionUser()
  if (!sessionUser)                          return unauthorized()
  if (!hasRole(sessionUser.role, 'MANAGER')) return forbidden()

  const { id }     = await params
  const { userId } = await req.json()

  if (!userId) {
    return NextResponse.json({ error: 'userId is required' }, { status: 400 })
  }

  // Validate target user exists
  const targetUser = await prisma.user.findUnique({ where: { id: userId } })
  if (!targetUser) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  // Validate entry exists and include its cycle
  const entry = await prisma.rosterEntry.findUnique({
    where:   { id },
    include: { cycle: true },
  })
  if (!entry) {
    return NextResponse.json({ error: 'Entry not found' }, { status: 404 })
  }

  // Block changes on closed cycles
  if (!entry.cycle || entry.cycle.status === 'CLOSED') {
    return NextResponse.json(
      { error: 'Cannot modify a closed cycle' },
      { status: 400 }
    )
  }

  // Only reassign SCHEDULED entries
  if (entry.status !== 'SCHEDULED') {
    return NextResponse.json(
      { error: 'Can only reassign scheduled entries. Resolve absence first.' },
      { status: 400 }
    )
  }

  const updated = await prisma.rosterEntry.update({
    where:   { id },
    data:    { userId },
    include: {
      user:       true,
      shiftType:  true,
      coveredBy:  true,
      absenceLog: true,
    },
  })

  return NextResponse.json(updated)
}