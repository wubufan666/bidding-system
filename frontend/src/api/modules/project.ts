import request from '../request'

export interface Project {
  id: string
  name: string
  code: string
  type: string
  budget: number
  description?: string
  managerId?: string
  managerName?: string
  startDate?: string
  endDate?: string
  status: number
  createdAt?: string
  updatedAt?: string
}

export interface ProjectListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
  type?: string
}

export interface CreateProjectParams {
  name: string
  code: string
  type: string
  budget: number
  description?: string
  managerId?: string
  startDate?: string
  endDate?: string
}

export interface UpdateProjectParams {
  name?: string
  type?: string
  budget?: number
  description?: string
  managerId?: string
  startDate?: string
  endDate?: string
  status?: number
}

export const projectApi = {
  // 获取项目列表
  getList(params: ProjectListParams) {
    return request<{ status: string; data: { list: Project[]; total: number; page: number; pageSize: number } }>({
      url: '/projects',
      method: 'GET',
      params
    })
  },

  // 获取项目详情
  getDetail(id: string) {
    return request<{ status: string; data: Project }>({
      url: `/projects/${id}`,
      method: 'GET'
    })
  },

  // 创建项目
  create(data: CreateProjectParams) {
    return request<{ status: string; data: Project; message: string }>({
      url: '/projects',
      method: 'POST',
      data
    })
  },

  // 更新项目
  update(id: string, data: UpdateProjectParams) {
    return request<{ status: string; data: Project; message: string }>({
      url: `/projects/${id}`,
      method: 'PUT',
      data
    })
  },

  // 删除项目
  delete(id: string) {
    return request<{ status: string; message: string }>({
      url: `/projects/${id}`,
      method: 'DELETE'
    })
  },

  // 获取项目时间线
  getTimeline(id: string) {
    return request<{ status: string; data: any[] }>({
      url: `/projects/${id}/timeline`,
      method: 'GET'
    })
  }
}
