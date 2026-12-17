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
