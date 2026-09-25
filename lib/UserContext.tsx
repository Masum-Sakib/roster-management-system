'use client'

import { createContext, useContext, useEffect, useState } from 'react'

export interface SessionUser {
  id:       string
  name:     string
  initials: string
  color:    string
  role:     string
  email:    string | null
  phone:    string | null
}

interface UserContextValue {
  user:        SessionUser | null
  loading:     boolean
  isManager:   boolean   // MANAGER or SUPER_ADMIN
  isSuperAdmin: boolean
}

const UserContext = createContext<UserContextValue>({
  user:         null,
  loading:      true,
  isManager:    false,
  isSuperAdmin: false,
})

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user,    setUser]    = useState<SessionUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.ok ? r.json() : null)
      .then(data => { setUser(data); setLoading(false) })
      .catch(()  => setLoading(false))
  }, [])

  return (
    <UserContext.Provider value={{
      user,
      loading,
      isManager:    user?.role === 'MANAGER' || user?.role === 'SUPER_ADMIN',
      isSuperAdmin: user?.role === 'SUPER_ADMIN',
    }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  return useContext(UserContext)
}