export interface PutEditUserParams {
  id: number | string
  name: string
  email: string
}

export interface PutEditUserRequest {
  name: string
  email: string
}

export type PutEditUserResponse = void

export class ServiceError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = "ServiceError"
    this.code = code
  }
}
