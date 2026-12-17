export interface PostNewUserRequest {
  first_name: string
  last_name: string
  email: string
  password: string
}

export interface PostNewUserOptions {
  writeAccessCookie: boolean
}

export interface NewUserSupport {
  url: string
  text: string
  sponsored_by: string
}

export interface NewUserMetaCta {
  label: string
  url: string
}

export interface NewUserMeta {
  powered_by: string
  docs_url: string
  upgrade_url: string
  example_url: string
  variant: string
  message: string
  cta: NewUserMetaCta
  context: string
  persisted: boolean
  persistence: string
}

export interface PostNewUserResponse {
  id: number
  token: string
  support: NewUserSupport
  _meta: NewUserMeta
}

export type NewUserRole = "member"

export interface NewUserResult {
  name: string
  role: NewUserRole
}

export interface SplitFullNameResult {
  first_name: string
  last_name: string
}

export class ServiceError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = "ServiceError"
    this.code = code
  }
}
