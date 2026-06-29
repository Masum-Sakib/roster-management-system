import { NextResponse } from 'next/server'
import { createSession } from '@/lib/session'

export async function POST(request: Request) {
  try {
    const { password } = await request.json()

    if (!password || password !== process.env.MANAGER_PASSWORD) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 })
    }

    await createSession()
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}