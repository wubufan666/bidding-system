import request from '../request'

export interface Announcement {
  id: string
  projectId: string
  projectName?: string
  title: string
  content?: string
  requirements?: string
  publishDate?: string
  deadline: string
  openDate?: string
  status: number
  viewCount?: number
  createdAt?: string
  updatedAt?: string
}

export interface AnnouncementListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
  projectId?: string
}

export interface CreateAnnouncementParams {
  projectId: string
  title: string
  content?: string
  requirements?: string
  deadline: string
  openDate?: string
}

export interface UpdateAnnouncementParams {
  title?: string
  content?: string
  requirements?: string
  deadline?: string
  openDate?: string
  status?: number
}

export const announcementApi = {
  // 获取公告列表
  getList(params: AnnouncementListParams) {
    return request<{ status: string; data: { list: Announcement[]; total: number; page: number; pageSize: number } }>({
      url: '/announcements',
      method: 'GET',
      params
    })
  },

  // 获取公告详情
  getDetail(id: string) {
    return request<{ status: string; data: Announcement }>({
      url: `/announcements/${id}`,
      method: 'GET'
    })
  },

  // 创建公告
  create(data: CreateAnnouncementParams) {
    return request<{ status: string; data: Announcement; message: string }>({
      url: '/announcements',
      method: 'POST',
      data
    })
  },

  // 更新公告
  update(id: string, data: UpdateAnnouncementParams) {
    return request<{ status: string; data: Announcement; message: string }>({
      url: `/announcements/${id}`,
      method: 'PUT',
      data
    })
  },

  // 删除公告
  delete(id: string) {
    return request<{ status: string; message: string }>({
      url: `/announcements/${id}`,
      method: 'DELETE'
    })
  },

  // 发布公告
  publish(id: string) {
    return request<{ status: string; message: string }>({
      url: `/announcements/${id}/publish`,
      method: 'POST'
    })
  }
}
