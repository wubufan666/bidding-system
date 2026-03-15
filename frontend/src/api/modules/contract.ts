import request from '../request'

export interface Contract {
  id: string
  projectId: string
  projectName: string
  supplierId: string
  supplierName: string
  contractNo: string
  name: string
  amount: number
  startDate: string
  endDate: string
  status: number
  files: string
  remark: string
  createdAt: string
}

export interface ContractListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
  projectId?: string
  supplierId?: string
}

export interface CreateContractParams {
  projectId: string
  supplierId: string
  contractNo: string
  name: string
  amount: number
  startDate?: string
  endDate?: string
  files?: string
  remark?: string
}

export interface UpdateContractParams {
  name?: string
  amount?: number
  startDate?: string
  endDate?: string
  files?: string
  remark?: string
}

export const contractApi = {
  getList(params: ContractListParams) {
    return request.get<{ list: Contract[]; total: number; page: number; pageSize: number }>('/contracts', { params })
  },

  getDetail(id: string) {
    return request.get<Contract>(`/contracts/${id}`)
  },

  create(data: CreateContractParams) {
    return request.post<Contract>('/contracts', data)
  },

  update(id: string, data: UpdateContractParams) {
    return request.put<Contract>(`/contracts/${id}`, data)
  },

  delete(id: string) {
    return request.delete(`/contracts/${id}`)
  },

  approve(id: string) {
    return request.post<Contract>(`/contracts/${id}/approve`)
  },

  reject(id: string) {
    return request.post<Contract>(`/contracts/${id}/reject`)
  }
}
