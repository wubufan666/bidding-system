import request from '../request'

export interface Supplier {
  id: string
  code: string
  name: string
  type: string
  contactPerson: string
  phone: string
  email: string
  address: string
  qualification: string
  status: number
  createdAt: string
}

export interface SupplierListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
}

export interface CreateSupplierParams {
  code: string
  name: string
  type: string
  contactPerson: string
  phone: string
  email?: string
  address?: string
  qualification?: string
}

export interface UpdateSupplierParams {
  name?: string
  type?: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  qualification?: string
}

export const supplierApi = {
  getList(params: SupplierListParams) {
    return request.get<{ list: Supplier[]; total: number; page: number; pageSize: number }>('/suppliers', { params })
  },

  getDetail(id: string) {
    return request.get<Supplier>(`/suppliers/${id}`)
  },

  create(data: CreateSupplierParams) {
    return request.post<Supplier>('/suppliers', data)
  },

  update(id: string, data: UpdateSupplierParams) {
    return request.put<Supplier>(`/suppliers/${id}`, data)
  },

  delete(id: string) {
    return request.delete(`/suppliers/${id}`)
  },

  audit(id: string, approved: boolean) {
    return request.post<Supplier>(`/suppliers/${id}/audit`, { approved })
  }
}
