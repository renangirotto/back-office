import { httpRequest } from "@/services/httpWrapper"
import {
  buildAccessCookie,
  MEMBER_ROLE,
  requireString,
  ServiceError,
  storeAccessCookie,
  toServiceError,
} from "@/services/shared"

import type {
  NewUserResult,
  PostNewUserOptions,
  PostNewUserRequest,
  PostNewUserResponse,
} from "./types"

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

  const firstName = requireString(
    body?.first_name,
    "REQUIRED_FIRST_NAME",
    "First name is required."
  )
  const lastName = requireString(
    body?.last_name,
    "REQUIRED_LAST_NAME",
    "Last name is required."
  )
  const email = requireString(
    body?.email,
    "REQUIRED_EMAIL",
    "Email is required."
  )
  const password = requireString(
    body?.password,
    "REQUIRED_PASSWORD",
    "Password is required.",
    { trim: false }
  )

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
    return { name: `${firstName} ${lastName}`, role: MEMBER_ROLE }
  }

  if (!response?.token) {
    throw new ServiceError(
      "INVALID_RESPONSE",
      "The registration response did not include a token."
    )
  }

  const accessCookie = buildAccessCookie({
    name: `${firstName} ${lastName}`,
    token: response.token,
    role: MEMBER_ROLE,
  })
  storeAccessCookie(accessCookie)

  return { name: accessCookie.name, role: MEMBER_ROLE }
}
