import { httpRequest } from "@/services/httpWrapper"

import { formatListUsersResponse } from "./formatters"
import { ServiceError } from "./types"
import type {
  GetListUsersParams,
  GetListUsersResponse,
  ListUsersRawResponse,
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
