export interface Session {
  accessToken: string
  refreshToken: string
  sessionToken: string
  userId: number
  username: string
  fullName: string
  roleCodes: string[]
}

export interface SessionPayload {
  access_token: string
  refresh_token: string
  token_type?: string
  expires_in?: number
}

export interface DecodedJwt {
  userId: number
  username: string
  fullName: string
  roleCodes: string[]
}
