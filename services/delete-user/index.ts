import { httpRequest } from "@/services/httpWrapper"
import { requireUserId, toServiceError } from "@/services/shared"

import type { DeleteUserParams, DeleteUserResponse } from "./types"

export async function DeleteUser(
  params: DeleteUserParams
): Promise<DeleteUserResponse> {
  const id = requireUserId(params?.id)

  try {
    await httpRequest<unknown>(`/api/users/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
  } catch (error) {
    throw toServiceError(error)
  }
}
