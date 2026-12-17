"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { usePathname, useRouter } from "next/navigation"

import ROUTES from "@/constants/routes"
import type { BackOfficeAccessCookie } from "@/services/httpWrapper"

const ADMIN_ROLE = "admin"
const DASHBOARD_PREFIX = "/dashboard"
const ACCESS_COOKIE_NAME = process.env.NEXT_PUBLIC_ACCESS_COOKIE_NAME ?? ""

interface AuthContextValue {
  session: BackOfficeAccessCookie | null
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function isDashboardRoute(pathname: string) {
  return (
    pathname === DASHBOARD_PREFIX || pathname.startsWith(`${DASHBOARD_PREFIX}/`)
  )
}

function isSameRoute(pathname: string, destination: string) {
  const normalize = (value: string) =>
    value.length > 1 ? value.replace(/\/+$/, "") : value

  return normalize(pathname) === normalize(destination)
}

function isAuthRoute(pathname: string) {
  return (
    isSameRoute(pathname, ROUTES.login.href) ||
    isSameRoute(pathname, ROUTES.signup.href)
  )
}

function readAccessCookie(): BackOfficeAccessCookie | null {
  if (!ACCESS_COOKIE_NAME) {
    return null
  }

  const prefix = `${ACCESS_COOKIE_NAME}=`
  for (const part of document.cookie.split(";")) {
    const trimmed = part.trim()

    if (!trimmed.startsWith(prefix)) {
      continue
    }

    try {
      return JSON.parse(
        decodeURIComponent(trimmed.slice(prefix.length))
      ) as BackOfficeAccessCookie
    } catch {
      return null
    }
  }

  return null
}

function clearAccessCookie() {
  if (!ACCESS_COOKIE_NAME) {
    return
  }

  document.cookie = `${ACCESS_COOKIE_NAME}=; Max-Age=0; path=/`
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<BackOfficeAccessCookie | null>(null)
  const pathname = usePathname()
  const router = useRouter()

  const signOut = useCallback(() => {
    clearAccessCookie()
    setSession(null)
    router.replace(ROUTES.login.href)
  }, [router])

  const contextValue = useMemo<AuthContextValue>(
    () => ({ session, signOut }),
    [session, signOut]
  )

  useEffect(() => {
    const currentSession = readAccessCookie()
    // Read the browser-only cookie after mount to avoid a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSession(currentSession)

    const redirectIfNeeded = (destination: string) => {
      if (!isSameRoute(pathname, destination)) {
        router.replace(destination)
      }
    }

    if (currentSession) {
      const expiration = new Date(currentSession.expiration_date).getTime()

      if (Number.isNaN(expiration) || expiration <= Date.now()) {
        clearAccessCookie()
        // Clear the exposed session along with its expired cookie.
        setSession(null)
        redirectIfNeeded(ROUTES.login.href)
        return
      }
    }

    if (!currentSession) {
      // Only the login and signup screens may stay open without a session.
      if (!isAuthRoute(pathname)) {
        redirectIfNeeded(ROUTES.login.href)
      }
      return
    }

    if (isAuthRoute(pathname)) {
      // An authenticated visitor must log out before using login or signup.
      redirectIfNeeded(
        currentSession.role === ADMIN_ROLE
          ? ROUTES.dashboard.users.href
          : ROUTES.home.href
      )
      return
    }

    if (
      currentSession &&
      isDashboardRoute(pathname) &&
      currentSession.role !== ADMIN_ROLE
    ) {
      redirectIfNeeded(ROUTES.home.href)
    }
  }, [pathname, router])

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (context === null) {
    throw new Error("useAuth must be used within an AuthProvider")
  }

  return context
}
