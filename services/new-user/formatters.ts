import type { BackOfficeAccessCookie } from "@/services/httpWrapper"

import type { NewUserRole, SplitFullNameResult } from "./types"

const MEMBER_ROLE: NewUserRole = "member"
const ACCESS_DURATION_MS = 24 * 60 * 60 * 1000

export function splitFullName(name: string): SplitFullNameResult {
  const parts = name.trim().split(/\s+/)
  const [first_name = "", ...rest] = parts
  return { first_name, last_name: rest.join(" ") }
}

export function buildAccessCookie(
  firstName: string,
  lastName: string,
  token: string
): BackOfficeAccessCookie {
  return {
    expiration_date: new Date(Date.now() + ACCESS_DURATION_MS).toUTCString(),
    token,
    name: `${firstName} ${lastName}`,
    role: MEMBER_ROLE,
  }
}
