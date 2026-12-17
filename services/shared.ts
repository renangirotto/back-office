/**
 * Shared service primitives: error handling, validation, user roles, API
 * envelope types, and access-cookie helpers shared across service modules.
 */

export const ADMIN_ROLE = "admin"
export const MEMBER_ROLE = "member"

export type UserRole = typeof ADMIN_ROLE | typeof MEMBER_ROLE

export interface ApiSupport {
  url: string
  text: string
  sponsored_by: string
}

export interface ApiMetaCta {
  label: string
  url: string
}

export interface ApiMeta {
  powered_by: string
  docs_url: string
  upgrade_url: string
  example_url: string
  variant: string
  message: string
  cta: ApiMetaCta
  context: string
}

export interface PersistedApiMeta extends ApiMeta {
  persisted: boolean
  persistence: string
}

export interface BackOfficeAccessCookie {
  expiration_date: string
  token: string
  name: string
  role: string
}

export interface BuildAccessCookieParams {
  name: string
  token: string
  role: UserRole
}

export class ServiceError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = "ServiceError"
    this.code = code
  }
}

export function toServiceError(error: unknown): ServiceError {
  if (error instanceof ServiceError) {
    return error
  }

  if (error instanceof Error) {
    const status = /status (\d+)/.exec(error.message)?.[1]
    return new ServiceError(status ?? "REQUEST_ERROR", error.message)
  }

  return new ServiceError(
    "REQUEST_ERROR",
    "Something went wrong. Please try again."
  )
}

export interface RequiredStringOptions {
  /**
   * When true (default), whitespace-only strings are rejected. Set to false to
   * only reject the empty string, as required for passwords.
   */
  trim?: boolean
}

export function requireString(
  value: unknown,
  code: string,
  message: string,
  { trim = true }: RequiredStringOptions = {}
): string {
  if (
    typeof value !== "string" ||
    (trim ? value.trim().length === 0 : value.length === 0)
  ) {
    throw new ServiceError(code, message)
  }

  return value
}

/**
 * Normalizes a numeric or string identifier and rejects missing/invalid values.
 */
export function requireUserId(value: unknown): string {
  let id = ""

  if (typeof value === "number") {
    if (Number.isFinite(value)) {
      id = String(value)
    }
  } else if (typeof value === "string") {
    id = value.trim()
  }

  if (!id) {
    throw new ServiceError("REQUIRED_ID", "User ID is required.")
  }

  return id
}

const ADMIN_EMAIL = "eve.holt@reqres.in"
const ACCESS_DURATION_MS = 24 * 60 * 60 * 1000
const ACCESS_COOKIE_MAX_AGE_SECONDS = ACCESS_DURATION_MS / 1000

export function formatRole(email: string): UserRole {
  return email === ADMIN_EMAIL ? ADMIN_ROLE : MEMBER_ROLE
}

export function buildAccessCookie({
  name,
  token,
  role,
}: BuildAccessCookieParams): BackOfficeAccessCookie {
  return {
    expiration_date: new Date(Date.now() + ACCESS_DURATION_MS).toUTCString(),
    token,
    name,
    role,
  }
}

export function storeAccessCookie(cookie: BackOfficeAccessCookie): void {
  const cookieName = process.env.NEXT_PUBLIC_ACCESS_COOKIE_NAME ?? ""
  if (!cookieName) {
    throw new ServiceError(
      "CONFIG_ERROR",
      "The access cookie is not configured."
    )
  }

  if (typeof document === "undefined") {
    throw new ServiceError("COOKIE_UNAVAILABLE", "Unable to store the session.")
  }

  document.cookie = `${cookieName}=${encodeURIComponent(
    JSON.stringify(cookie)
  )}; path=/; max-age=${ACCESS_COOKIE_MAX_AGE_SECONDS}; expires=${
    cookie.expiration_date
  }; SameSite=Lax`
}
