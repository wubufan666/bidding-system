import request from '../request'

export interface User {
  id: string
  username: string
  email: string
  phone: string
  realName: string
  avatar?: string
  roleId: string
  status: number
  createdAt?: string
  updatedAt?: string
}

export interface UserListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
  roleId?: string
}

export interface CreateUserParams {
  username: string
  password: string
  email: string
  phone: string
  realName: string
  roleId: string
}

export interface UpdateUserParams {
  email?: string
  phone?: string
  realName?: string
  roleId?: string
  status?: number
}

export const userApi = {
  // 获取用户列表
  getList(params: UserListParams) {
    return request<{ status: string; data: { list: User[]; total: number; page: number; pageSize: number } }>({
      url: '/users',
      method: 'GET',
      params
    })
  },

  // 获取用户详情
  getDetail(id: string) {
    return request<{ status: string; data: User }>({
      url: `/users/${id}`,
      method: 'GET'
    })
  },

  // 创建用户
  create(data: CreateUserParams) {
    return request<{ status: string; data: User; message: string }>({
      url: '/users',
      method: 'POST',
      data
    })
  },

  // 更新用户
  update(id: string, data: UpdateUserParams) {
    return request<{ status: string; data: User; message: string }>({
      url: `/users/${id}`,
      method: 'PUT',
      data
    })
  },

  // 删除用户
  delete(id: string) {
    return request<{ status: string; message: string }>({
      url: `/users/${id}`,
      method: 'DELETE'
    })
  }
}
