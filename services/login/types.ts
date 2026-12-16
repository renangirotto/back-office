export interface PostLoginRequest {
  email: string
  password: string
}

export interface LoginSupport {
  url: string
  text: string
  sponsored_by: string
}

export interface LoginMetaCta {
  label: string
  url: string
}

export interface LoginMeta {
  powered_by: string
  docs_url: string
  upgrade_url: string
  example_url: string
  variant: string
  message: string
  cta: LoginMetaCta
  context: string
  persisted: boolean
  persistence: string
}

export interface PostLoginResponse {
  token: string
  support: LoginSupport
  _meta: LoginMeta
}

export type UserRole = "admin" | "member"

export interface LoginResult {
  name: string
  role: UserRole
}

export class ServiceError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = "ServiceError"
    this.code = code
  }
}
