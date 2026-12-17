import { httpRequest } from "@/services/httpWrapper"

import { ServiceError } from "./types"
import type { DeleteUserParams, DeleteUserResponse } from "./types"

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

export async function DeleteUser(
  params: DeleteUserParams
): Promise<DeleteUserResponse> {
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

  try {
    await httpRequest<unknown>(`/api/users/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
  } catch (error) {
    throw toServiceError(error)
  }
}
