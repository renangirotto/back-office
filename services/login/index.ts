import { httpRequest } from "@/services/httpWrapper"
import {
  buildAccessCookie,
  formatRole,
  requireString,
  ServiceError,
  storeAccessCookie,
  toServiceError,
} from "@/services/shared"

import type { LoginResult, PostLoginRequest, PostLoginResponse } from "./types"

export async function PostLogin(data: PostLoginRequest): Promise<LoginResult> {
  const email = requireString(
    data?.email,
    "REQUIRED_EMAIL",
    "Email is required."
  )
  const password = requireString(
    data?.password,
    "REQUIRED_PASSWORD",
    "Password is required.",
    { trim: false }
  )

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

  const role = formatRole(email)
  const accessCookie = buildAccessCookie({
    name: "",
    token: response.token,
    role,
  })
  storeAccessCookie(accessCookie)

  return { name: accessCookie.name, role }
}
