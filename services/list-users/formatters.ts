import { formatRole } from "@/services/shared"

import type {
  GetListUsersResponse,
  ListUsersRawResponse,
  ListUsersRawUser,
  ListUsersUser,
} from "./types"

export function formatUser(raw: ListUsersRawUser): ListUsersUser {
  return {
    id: raw.id,
    name: `${raw.first_name} ${raw.last_name}`,
    email: raw.email,
    avatar: raw.avatar,
    role: formatRole(raw.email),
  }
}

export function formatListUsersResponse(
  raw: ListUsersRawResponse
): GetListUsersResponse {
  return {
    users: raw.data.map(formatUser),
    page: raw.page,
    total_pages: raw.total_pages,
  }
}
