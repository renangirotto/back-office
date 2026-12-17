import { httpRequest } from "@/services/httpWrapper"
import { requireString, requireUserId, toServiceError } from "@/services/shared"

import type {
  PutEditUserParams,
  PutEditUserRequest,
  PutEditUserResponse,
} from "./types"

export async function PutEditUser(
  params: PutEditUserParams
): Promise<PutEditUserResponse> {
  const id = requireUserId(params?.id)
  const name = requireString(params?.name, "REQUIRED_NAME", "Name is required.")
  const email = requireString(
    params?.email,
    "REQUIRED_EMAIL",
    "Email is required."
  )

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
