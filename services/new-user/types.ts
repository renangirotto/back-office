import type { ApiSupport, PersistedApiMeta, UserRole } from "@/services/shared"

export interface PostNewUserRequest {
  first_name: string
  last_name: string
  email: string
  password: string
}

export interface PostNewUserOptions {
  writeAccessCookie: boolean
}

export interface PostNewUserResponse {
  id: number
  token: string
  support: ApiSupport
  _meta: PersistedApiMeta
}

export type NewUserRole = Extract<UserRole, "member">

export interface NewUserResult {
  name: string
  role: NewUserRole
}

export interface SplitFullNameResult {
  first_name: string
  last_name: string
}
