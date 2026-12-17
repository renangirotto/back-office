import { httpRequest } from "@/services/httpWrapper"

import { buildAccessCookie } from "./formatters"
import { ServiceError } from "./types"
import type {
  NewUserResult,
  PostNewUserOptions,
  PostNewUserRequest,
  PostNewUserResponse,
} from "./types"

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

export async function PostNewUser(
  body: PostNewUserRequest,
  options: PostNewUserOptions
): Promise<NewUserResult> {
  const writeAccessCookie = options?.writeAccessCookie
  if (typeof writeAccessCookie !== "boolean") {
    throw new ServiceError(
      "INVALID_ACCESS_COOKIE_OPTION",
      "Specify whether registration should write the access cookie."
    )
  }

  const firstName = body?.first_name
  const lastName = body?.last_name
  const email = body?.email
  const password = body?.password

  if (typeof firstName !== "string" || firstName.trim().length === 0) {
    throw new ServiceError("REQUIRED_FIRST_NAME", "First name is required.")
  }

  if (typeof lastName !== "string" || lastName.trim().length === 0) {
    throw new ServiceError("REQUIRED_LAST_NAME", "Last name is required.")
  }

  if (typeof email !== "string" || email.trim().length === 0) {
    throw new ServiceError("REQUIRED_EMAIL", "Email is required.")
  }

  if (typeof password !== "string" || password.length === 0) {
    throw new ServiceError("REQUIRED_PASSWORD", "Password is required.")
  }

  let response: PostNewUserResponse | undefined

  try {
    response = await httpRequest<PostNewUserResponse | undefined>(
      "/api/register",
      {
        method: "POST",
        body: { first_name: firstName, last_name: lastName, email, password },
        requiresAccess: false,
      }
    )
  } catch (error) {
    throw toServiceError(error)
  }

  if (!writeAccessCookie) {
    return { name: `${firstName} ${lastName}`, role: "member" }
  }

  if (!response?.token) {
    throw new ServiceError(
      "INVALID_RESPONSE",
      "The registration response did not include a token."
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

  const accessCookie = buildAccessCookie(firstName, lastName, response.token)

  document.cookie = `${cookieName}=${encodeURIComponent(
    JSON.stringify(accessCookie)
  )}; path=/; max-age=${ACCESS_COOKIE_MAX_AGE_SECONDS}; expires=${
    accessCookie.expiration_date
  }; SameSite=Lax`

  return { name: accessCookie.name, role: "member" }
}
