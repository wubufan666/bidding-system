import request from '../request'

export interface Tender {
  id: string
  announcementId: string
  announcementTitle: string
  supplierId: string
  supplierName: string
  totalPrice: number
  submitTime: string
  status: number
  files: string
  remark: string
  createdAt: string
}

export interface TenderListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
  announcementId?: string
  supplierId?: string
}

export interface CreateTenderParams {
  announcementId: string
  supplierId: string
  totalPrice: number
  files?: string
  remark?: string
}

export interface UpdateTenderParams {
  totalPrice?: number
  files?: string
  remark?: string
}

export const tenderApi = {
  getList(params: TenderListParams) {
    return request.get<{ list: Tender[]; total: number; page: number; pageSize: number }>('/tenders', { params })
  },

  getDetail(id: string) {
    return request.get<Tender>(`/tenders/${id}`)
  },

  create(data: CreateTenderParams) {
    return request.post<Tender>('/tenders', data)
  },

  update(id: string, data: UpdateTenderParams) {
    return request.put<Tender>(`/tenders/${id}`, data)
  },

  delete(id: string) {
    return request.delete(`/tenders/${id}`)
  },

  withdraw(id: string) {
    return request.post<Tender>(`/tenders/${id}/withdraw`)
  }
}
