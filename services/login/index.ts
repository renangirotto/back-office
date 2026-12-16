import { httpRequest } from "@/services/httpWrapper"

import { buildAccessCookie, formatRole } from "./formatters"
import { ServiceError } from "./types"
import type { LoginResult, PostLoginRequest, PostLoginResponse } from "./types"

const ACCESS_COOKIE_MAX_AGE_SECONDS = 24 * 60 * 60

function toServiceError(error: unknown): ServiceError {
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

export async function PostLogin(data: PostLoginRequest): Promise<LoginResult> {
  const email = data?.email
  const password = data?.password

  if (typeof email !== "string" || email.trim().length === 0) {
    throw new ServiceError("REQUIRED_EMAIL", "Email is required.")
  }

  if (typeof password !== "string" || password.length === 0) {
    throw new ServiceError("REQUIRED_PASSWORD", "Password is required.")
  }

  let response: PostLoginResponse

  try {
    response = await httpRequest<PostLoginResponse>("/api/login", {
      method: "POST",
      body: { email, password },
      requiresAccess: false,
    })
  } catch (error) {
    throw toServiceError(error)
  }

  if (!response?.token) {
    throw new ServiceError(
      "INVALID_RESPONSE",
      "The login response did not include a token."
    )
  }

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

  const accessCookie = buildAccessCookie(email, response.token)

  document.cookie = `${cookieName}=${encodeURIComponent(
    JSON.stringify(accessCookie)
  )}; path=/; max-age=${ACCESS_COOKIE_MAX_AGE_SECONDS}; expires=${
    accessCookie.expiration_date
  }; SameSite=Lax`

  return { name: accessCookie.name, role: formatRole(email) }
}
