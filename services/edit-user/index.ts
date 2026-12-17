import { httpRequest } from "@/services/httpWrapper"

import { ServiceError } from "./types"
import type {
  PutEditUserParams,
  PutEditUserRequest,
  PutEditUserResponse,
} from "./types"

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

export async function PutEditUser(
  params: PutEditUserParams
): Promise<PutEditUserResponse> {
  const rawId = params?.id
  let id = ""

  if (typeof rawId === "number") {
    if (Number.isFinite(rawId)) {
      id = String(rawId)
    }
  } else if (typeof rawId === "string") {
    id = rawId.trim()
  }

  if (!id) {
    throw new ServiceError("REQUIRED_ID", "User ID is required.")
  }

  const name = params?.name
  const email = params?.email

  if (typeof name !== "string" || name.trim().length === 0) {
    throw new ServiceError("REQUIRED_NAME", "Name is required.")
  }

  if (typeof email !== "string" || email.trim().length === 0) {
    throw new ServiceError("REQUIRED_EMAIL", "Email is required.")
  }

  const body: PutEditUserRequest = { name, email }

  try {
    await httpRequest<unknown>(`/api/users/${encodeURIComponent(id)}`, {
      method: "PUT",
      body,
    })
  } catch (error) {
    throw toServiceError(error)
  }
}
