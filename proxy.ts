import { NextRequest, NextResponse } from 'next/server'

const COOKIE            = 'roster_session'
const PUBLIC_PATHS      = ['/login', '/api/auth/login', '/api/cycles']
const MANAGER_ONLY_PATHS = ['/settings']

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'))) {
    return NextResponse.next()
  }

  const token = req.cookies.get(COOKIE)?.value

  if (!token) {
    // API routes → 401 JSON so fetch() callers handle it gracefully
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.redirect(new URL('/login', req.url))
  }

  const secret = process.env.MANAGER_SECRET ?? ''
  const valid  = await verifyJWT(token, secret)

  if (!valid) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const res = NextResponse.redirect(new URL('/login', req.url))
    res.cookies.delete(COOKIE)
    return res
  }

  const payload = decodePayload(token)
  const role    = payload?.role as string | undefined

  if (MANAGER_ONLY_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'))) {
    if (!role || !['MANAGER', 'SUPER_ADMIN'].includes(role)) {
      return NextResponse.redirect(new URL('/roster', req.url))
    }
  }

  return NextResponse.next()
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function decodePayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(b64))
  } catch {
    return null
  }
}

async function verifyJWT(token: string, secret: string): Promise<boolean> {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return false

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )

    const data      = new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
    const b64sig    = parts[2].replace(/-/g, '+').replace(/_/g, '/')
    const signature = Uint8Array.from(atob(b64sig), c => c.charCodeAt(0))

    return await crypto.subtle.verify('HMAC', key, signature, data)
  } catch {
    return false
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}