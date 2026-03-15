import request from '../request'
import type { LoginParams, LoginResult, UserInfo } from '@/types/user'

export const login = (data: LoginParams) => {
  return request<LoginResult>({
    url: '/auth/login',
    method: 'POST',
    data
  })
}

export const logout = () => {
  return request({
    url: '/auth/logout',
    method: 'POST'
  })
}

export const getProfile = () => {
  return request<{ data: UserInfo }>({
    url: '/auth/profile',
    method: 'GET'
  })
}

export const changePassword = (data: { oldPassword: string; newPassword: string }) => {
  return request({
    url: '/auth/password',
    method: 'PUT',
    data
  })
}
