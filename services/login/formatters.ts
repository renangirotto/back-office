import type { BackOfficeAccessCookie } from "@/services/httpWrapper"

import type { UserRole } from "./types"

const ADMIN_EMAIL = "eve.holt@reqres.in"
const ACCESS_DURATION_MS = 24 * 60 * 60 * 1000

export function formatRole(email: string): UserRole {
  return email === ADMIN_EMAIL ? "admin" : "member"
}

export function buildAccessCookie(
  email: string,
  token: string
): BackOfficeAccessCookie {
  return {
    expiration_date: new Date(Date.now() + ACCESS_DURATION_MS).toUTCString(),
    token,
    name: "",
    role: formatRole(email),
  }
}
