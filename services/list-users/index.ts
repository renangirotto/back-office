import { httpRequest } from "@/services/httpWrapper"
import { toServiceError } from "@/services/shared"

import { formatListUsersResponse } from "./formatters"
import type {
  GetListUsersParams,
  GetListUsersResponse,
  ListUsersRawResponse,
} from "./types"

export async function GetListUsers(
  params: GetListUsersParams = {}
): Promise<GetListUsersResponse> {
  const page = params?.page ?? 1
  const query = new URLSearchParams({ page: String(page) })

  let response: ListUsersRawResponse

  try {
    response = await httpRequest<ListUsersRawResponse>(
      `/api/users?${query.toString()}`,
      { method: "GET" }
    )
  } catch (error) {
    throw toServiceError(error)
  }

  return formatListUsersResponse(response)
}
