import request from '../request'

export interface Evaluation {
  id: string
  tenderId: string
  supplierId: string
  supplierName: string
  announcementTitle: string
  expertId: string
  expertName: string
  score: number
  comment: string
  createdAt: string
}

export interface EvaluationListParams {
  page?: number
  pageSize?: number
  tenderId?: string
  expertId?: string
}

export interface CreateEvaluationParams {
  tenderId: string
  score: number
  comment?: string
}

export interface UpdateEvaluationParams {
  score?: number
  comment?: string
}

export const evaluationApi = {
  getList(params: EvaluationListParams) {
    return request.get<{ list: Evaluation[]; total: number; page: number; pageSize: number }>('/evaluations', { params })
  },

  getDetail(id: string) {
    return request.get<Evaluation>(`/evaluations/${id}`)
  },

  create(data: CreateEvaluationParams) {
    return request.post<Evaluation>('/evaluations', data)
  },

  update(id: string, data: UpdateEvaluationParams) {
    return request.put<Evaluation>(`/evaluations/${id}`, data)
  },

  delete(id: string) {
    return request.delete(`/evaluations/${id}`)
  },

  getTenderEvaluations(tenderId: string) {
    return request.get<{ evaluations: Evaluation[]; avgScore: number }>(`/evaluations/tender/${tenderId}`)
  }
}
