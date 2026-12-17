import type { ApiSupport, PersistedApiMeta, UserRole } from "@/services/shared"

export interface PostLoginRequest {
  email: string
  password: string
}

export interface PostLoginResponse {
  token: string
  support: ApiSupport
  _meta: PersistedApiMeta
}

export interface LoginResult {
  name: string
  role: UserRole
}
