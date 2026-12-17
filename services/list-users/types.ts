import type { ApiMeta, ApiSupport, UserRole } from "@/services/shared"

export interface GetListUsersParams {
  page?: number
}

export interface ListUsersRawUser {
  id: number
  email: string
  first_name: string
  last_name: string
  avatar: string
}

export interface ListUsersRawResponse {
  page: number
  per_page: number
  total: number
  total_pages: number
  data: ListUsersRawUser[]
  support: ApiSupport
  _meta: ApiMeta
}

export interface ListUsersUser {
  id: number
  name: string
  email: string
  avatar: string
  role: UserRole
}

export interface GetListUsersResponse {
  users: ListUsersUser[]
  page: number
  total_pages: number
}
