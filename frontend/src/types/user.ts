export interface UserInfo {
  id: string
  username: string
  email: string
  phone: string
  realName: string
  role: {
    id: string
    name: string
    code: string
  } | null
  createdAt?: string
}

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  status: string
  data: {
    token: string
    user: UserInfo
  }
  message: string
}
