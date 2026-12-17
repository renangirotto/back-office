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

export interface ListUsersRawSupport {
  url: string
  text: string
  sponsored_by: string
}

export interface ListUsersRawMetaCta {
  label: string
  url: string
}

export interface ListUsersRawMeta {
  powered_by: string
  docs_url: string
  upgrade_url: string
  example_url: string
  variant: string
  message: string
  cta: ListUsersRawMetaCta
  context: string
}

export interface ListUsersRawResponse {
  page: number
  per_page: number
  total: number
  total_pages: number
  data: ListUsersRawUser[]
  support: ListUsersRawSupport
  _meta: ListUsersRawMeta
}

export type UserRole = "admin" | "member"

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

export class ServiceError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = "ServiceError"
    this.code = code
  }
}
