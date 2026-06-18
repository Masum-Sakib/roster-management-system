import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const shifts = await prisma.shiftType.findMany({ orderBy: { name: 'asc' } })
    return NextResponse.json(shifts)
  } catch (error) {
    console.error('Shifts fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch shifts' }, { status: 500 })
  }
}