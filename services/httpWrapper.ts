/**
 * Shared HTTP request wrapper.
 *
 * Sends requests to a configured base URL (NEXT_PUBLIC_API_BASE_URL) and
 * attaches an `x-api-key` header from NEXT_PUBLIC_API_KEY plus a `user-token`
 * header from the access cookie named by NEXT_PUBLIC_ACCESS_COOKIE_NAME. Before
 * every request that requires access, it validates that cookie. Expired,
 * missing, or unreadable access is rejected with an `AccessError` that TanStack
 * Query surfaces as the query error. A request can opt out of validation with
 * `requiresAccess: false`.
 *
 * This module is client-only: it reads `document.cookie` and must only be used
 * where `document` is available (client components and TanStack Query hooks).
 */

export const ACCESS_EXPIRED_CODE = "400"
export const ACCESS_EXPIRED_MESSAGE = "Your access has expired."

export interface BackOfficeAccessCookie {
  expiration_date: string
  token: string
  name: string
  role: string
}

export interface HttpRequestOptions {
  method?: string
  headers?: HeadersInit
  body?: unknown
  /**
   * When false, the request is sent without validating the access cookie.
   * Defaults to true.
   */
  requiresAccess?: boolean
}

export class AccessError extends Error {
  readonly error: string

  constructor(code: string, message: string) {
    super(message)
    this.name = "AccessError"
    this.error = code
  }
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null

  const prefix = `${name}=`
  for (const part of document.cookie.split(";")) {
    const trimmed = part.trim()
    if (trimmed.startsWith(prefix)) {
      return trimmed.slice(prefix.length)
    }
  }

  return null
}

function getAccessToken(): string | null {
  const cookieName = process.env.NEXT_PUBLIC_ACCESS_COOKIE_NAME ?? ""
  if (!cookieName) return null

  const raw = getCookie(cookieName)
  if (!raw) return null

  try {
    const parsed = JSON.parse(
      decodeURIComponent(raw)
    ) as Partial<BackOfficeAccessCookie>
    return typeof parsed.token === "string" && parsed.token
      ? parsed.token
      : null
  } catch {
    return null
  }
}

export function validateAccess(): BackOfficeAccessCookie {
  const cookieName = process.env.NEXT_PUBLIC_ACCESS_COOKIE_NAME ?? ""
  const raw = getCookie(cookieName)
  if (!raw) {
    throw new AccessError(ACCESS_EXPIRED_CODE, ACCESS_EXPIRED_MESSAGE)
  }

  let parsed: BackOfficeAccessCookie
  try {
    parsed = JSON.parse(decodeURIComponent(raw)) as BackOfficeAccessCookie
  } catch {
    throw new AccessError(ACCESS_EXPIRED_CODE, ACCESS_EXPIRED_MESSAGE)
  }

  const expiration = new Date(parsed.expiration_date).getTime()
  if (Number.isNaN(expiration) || expiration <= Date.now()) {
    throw new AccessError(ACCESS_EXPIRED_CODE, ACCESS_EXPIRED_MESSAGE)
  }

  return parsed
}

function resolveUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? ""
  if (!base) return path
  return new URL(path, base).toString()
}

function serializeBody(body: unknown): BodyInit | undefined {
  if (body === undefined || body === null) return undefined
  if (typeof body === "string") return body
  if (body instanceof FormData) return body
  if (body instanceof URLSearchParams) return body
  return JSON.stringify(body)
}

export async function httpRequest<T>(
  path: string,
  options: HttpRequestOptions = {}
): Promise<T> {
  if (options.requiresAccess !== false) {
    validateAccess()
  }

  const method = options.method ?? "GET"

  const headers = new Headers({ "Content-Type": "application/json" })
  if (options.headers) {
    new Headers(options.headers).forEach((value, key) =>
      headers.set(key, value)
    )
  }

  const apiKey = process.env.NEXT_PUBLIC_API_KEY
  if (apiKey) {
    headers.set("x-api-key", apiKey)
  }

  const userToken = getAccessToken()
  if (userToken) {
    headers.set("user-token", userToken)
  }

  const response = await fetch(resolveUrl(path), {
    method,
    headers,
    body: serializeBody(options.body),
  })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}
