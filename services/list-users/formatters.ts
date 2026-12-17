import type {
  GetListUsersResponse,
  ListUsersRawResponse,
  ListUsersRawUser,
  ListUsersUser,
  UserRole,
} from "./types"

const ADMIN_EMAIL = "eve.holt@reqres.in"

function formatRole(email: string): UserRole {
  return email === ADMIN_EMAIL ? "admin" : "member"
}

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
