import { v4 as uuidv4 } from 'uuid'
import { query } from '../config/database'
import { AppError } from '../middlewares/error'

interface Evaluation {
  id: string
  tenderId: string
  expertId: string
  score: number
  comment: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

interface CreateEvaluationDTO {
  tenderId: string
  score: number
  comment?: string
}

interface UpdateEvaluationDTO {
  score?: number
  comment?: string
}

export class EvaluationService {
  async getEvaluations(params: {
    page: number
    pageSize: number
    tenderId?: string
    expertId?: string
  }) {
    const { page, pageSize, tenderId, expertId } = params
    const offset = (page - 1) * pageSize

    let sql = `SELECT e.*, t.supplier_id, s.name as supplier_name,
               t.announcement_id, a.title as announcement_title, u.real_name as expert_name
               FROM evaluations e
               LEFT JOIN tenders t ON e.tender_id = t.id
               LEFT JOIN suppliers s ON t.supplier_id = s.id
               LEFT JOIN bidding_announcements a ON t.announcement_id = a.id
               LEFT JOIN users u ON e.expert_id = u.id
               WHERE 1=1`
    const conditions: string[] = []
    const values: any[] = []

    if (tenderId) {
      conditions.push('e.tender_id = ?')
      values.push(tenderId)
    }

    if (expertId) {
      conditions.push('e.expert_id = ?')
      values.push(expertId)
    }

    if (conditions.length > 0) {
      sql += ' AND ' + conditions.join(' AND ')
    }

    // 获取总数
    const countSql = sql.replace(/SELECT e\.\*, t\.supplier_id.*?FROM/, 'SELECT COUNT(*) as total FROM')
    const countResult = await query<{ total: number }[]>(countSql, values)
    const total = countResult[0]?.total || 0

    // 分页查询
    sql += ' ORDER BY e.created_at DESC LIMIT ? OFFSET ?'
    values.push(pageSize, offset)

    const evaluations = await query<Evaluation[]>(sql, values)

    return {
      list: evaluations.map(e => ({
        id: e.id,
        tenderId: e.tender_id,
        supplierId: (e as any).supplier_id,
        supplierName: (e as any).supplier_name,
        announcementTitle: (e as any).announcement_title,
        expertId: e.expert_id,
        expertName: (e as any).expert_name,
        score: e.score,
        comment: e.comment,
        createdAt: e.created_at
      })),
      total,
      page,
      pageSize
    }
  }

  async getEvaluationById(id: string) {
    const evaluations = await query<Evaluation[]>(
      `SELECT e.*, t.supplier_id, s.name as supplier_name,
       t.announcement_id, a.title as announcement_title, u.real_name as expert_name
       FROM evaluations e
       LEFT JOIN tenders t ON e.tender_id = t.id
       LEFT JOIN suppliers s ON t.supplier_id = s.id
       LEFT JOIN bidding_announcements a ON t.announcement_id = a.id
       LEFT JOIN users u ON e.expert_id = u.id
       WHERE e.id = ?`,
      [id]
    )

    if (evaluations.length === 0) {
      throw new AppError('评标记录不存在', 404)
    }

    const e = evaluations[0]
    return {
      id: e.id,
      tenderId: e.tender_id,
      supplierId: (e as any).supplier_id,
      supplierName: (e as any).supplier_name,
      announcementTitle: (e as any).announcement_title,
      expertId: e.expert_id,
      expertName: (e as any).expert_name,
      score: e.score,
      comment: e.comment,
      createdAt: e.created_at
    }
  }

  async createEvaluation(data: CreateEvaluationDTO, expertId: string) {
    // 检查是否已评标
    const existing = await query<Evaluation[]>(
      'SELECT * FROM evaluations WHERE tender_id = ? AND expert_id = ?',
      [data.tenderId, expertId]
    )

    if (existing.length > 0) {
      throw new AppError('您已对该投标进行过评标', 400)
    }

    const id = uuidv4()

    await query(
      `INSERT INTO evaluations (id, tender_id, expert_id, score, total_score, comment, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [id, data.tenderId, expertId, data.score, data.score, data.comment || '', expertId]
    )

    return this.getEvaluationById(id)
  }

  async updateEvaluation(id: string, data: UpdateEvaluationDTO) {
    await this.getEvaluationById(id) // 检查是否存在

    const updates: string[] = []
    const values: any[] = []

    if (data.score !== undefined) {
      updates.push('score = ?')
      values.push(data.score)
    }

    if (data.comment !== undefined) {
      updates.push('comment = ?')
      values.push(data.comment)
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')")
      values.push(id)
      await query(`UPDATE evaluations SET ${updates.join(', ')} WHERE id = ?`, values)
    }

    return this.getEvaluationById(id)
  }

  async deleteEvaluation(id: string) {
    await this.getEvaluationById(id) // 检查是否存在
    await query('DELETE FROM evaluations WHERE id = ?', [id])
  }

  // 获取某投标的所有评标结果
  async getTenderEvaluations(tenderId: string) {
    const evaluations = await query<Evaluation[]>(
      `SELECT e.*, u.real_name as expert_name
       FROM evaluations e
       LEFT JOIN users u ON e.expert_id = u.id
       WHERE e.tender_id = ?
       ORDER BY e.created_at DESC`,
      [tenderId]
    )

    return evaluations.map(e => ({
      id: e.id,
      tenderId: e.tender_id,
      expertId: e.expert_id,
      expertName: (e as any).expert_name,
      score: e.score,
      comment: e.comment,
      createdAt: e.created_at
    }))
  }

  // 获取某投标的平均分
  async getTenderAverageScore(tenderId: string) {
    const result = await query<{ avg_score: number }[]>(
      'SELECT AVG(score) as avg_score FROM evaluations WHERE tender_id = ?',
      [tenderId]
    )
    return result[0]?.avg_score || 0
  }
}
