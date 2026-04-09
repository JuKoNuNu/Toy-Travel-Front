"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import { getMe } from "@/lib/api/auth"
import { ApiError } from "@/lib/api"
import type { MeResponse } from "@/lib/api/types"

type Status = "loading" | "authenticated" | "unauthenticated"

interface AuthContextValue {
  user: MeResponse | null
  status: Status
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MeResponse | null>(null)
  const [status, setStatus] = useState<Status>("loading")

  const refresh = useCallback(async () => {
    try {
      const me = await getMe()
      setUser(me)
      setStatus("authenticated")
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setUser(null)
        setStatus("unauthenticated")
      } else {
        // 네트워크 등 기타 에러도 일단 비로그인으로 본다
        setUser(null)
        setStatus("unauthenticated")
        // eslint-disable-next-line no-console
        console.error("auth refresh failed:", e)
      }
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return (
    <AuthContext.Provider value={{ user, status, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>")
  return ctx
}
