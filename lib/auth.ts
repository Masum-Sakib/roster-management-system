import { verifySession } from './session'
import { prisma } from './prisma'

// Full user record for the currently authenticated session.
// Use this in API route handlers instead of calling verifySession() directly.
export async function getSessionUser() {
  const session = await verifySession()
  if (!session?.userId) return null

  return prisma.user.findUnique({
    where:  { id: session.userId },
    select: {
      id:       true,
      name:     true,
      initials: true,
      color:    true,
      role:     true,
      email:    true,
      phone:    true,
    },
  })
}

// Role hierarchy helpers
const ROLE_RANK: Record<string, number> = {
  VIEWER:      0,
  EMPLOYEE:    1,
  MANAGER:     2,
  SUPER_ADMIN: 3,
}

export function hasRole(userRole: string, minimum: string): boolean {
  return (ROLE_RANK[userRole] ?? -1) >= (ROLE_RANK[minimum] ?? 999)
}

// Standard JSON responses
export function unauthorized() {
  return Response.json({ error: 'Unauthorized' }, { status: 401 })
}

export function forbidden() {
  return Response.json({ error: 'Forbidden — insufficient role' }, { status: 403 })
}