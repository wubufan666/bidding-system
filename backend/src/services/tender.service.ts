import { v4 as uuidv4 } from 'uuid'
import { query } from '../config/database'
import { AppError } from '../middlewares/error'

interface Tender {
  id: string
  announcement_id: string
  supplier_id: string
  total_price: number
  submit_time: string
  status: number
  files: string
  remark: string
  created_by: string
  created_at: string
  updated_at: string
}

interface CreateTenderDTO {
  announcementId: string
  supplierId: string
  totalPrice: number
  files?: string
  remark?: string
}

interface UpdateTenderDTO {
  totalPrice?: number
  files?: string
  remark?: string
  status?: number
}

export class TenderService {
  async getTenders(params: {
    page: number
    pageSize: number
    keyword?: string
    status?: number
    announcementId?: string
    supplierId?: string
  }) {
    const { page, pageSize, keyword, status, announcementId, supplierId } = params
    const offset = (page - 1) * pageSize

    let sql = `SELECT t.*, s.name as supplier_name, a.title as announcement_title
               FROM tenders t
               LEFT JOIN suppliers s ON t.supplier_id = s.id
               LEFT JOIN bidding_announcements a ON t.announcement_id = a.id
               WHERE 1=1`
    const conditions: string[] = []
    const values: any[] = []

    if (keyword) {
      conditions.push('(s.name LIKE ? OR a.title LIKE ?)')
      values.push(`%${keyword}%`, `%${keyword}%`)
    }

    if (status !== undefined) {
      conditions.push('t.status = ?')
      values.push(status)
    }

    if (announcementId) {
      conditions.push('t.announcement_id = ?')
      values.push(announcementId)
    }

    if (supplierId) {
      conditions.push('t.supplier_id = ?')
      values.push(supplierId)
    }

    if (conditions.length > 0) {
      sql += ' AND ' + conditions.join(' AND ')
    }

    // 获取总数
    const countSql = sql.replace(/SELECT t\.\*, s\.name as supplier_name, a\.title as announcement_title/, 'SELECT COUNT(*) as total')
    const countResult = await query<{ total: number }[]>(countSql, values)
    const total = countResult[0]?.total || 0

    // 分页查询
    sql += ' ORDER BY t.created_at DESC LIMIT ? OFFSET ?'
    values.push(pageSize, offset)

    const tenders = await query<Tender[]>(sql, values)

    return {
      list: tenders.map(t => ({
        id: t.id,
        announcementId: t.announcement_id,
        announcementTitle: (t as any).announcement_title,
        supplierId: t.supplier_id,
        supplierName: (t as any).supplier_name,
        totalPrice: t.total_price,
        submitTime: t.submit_time,
        status: t.status,
        files: t.files,
        remark: t.remark,
        createdAt: t.created_at
      })),
      total,
      page,
      pageSize
    }
  }

  async getTenderById(id: string) {
    const tenders = await query<Tender[]>(
      `SELECT t.*, s.name as supplier_name, a.title as announcement_title
       FROM tenders t
       LEFT JOIN suppliers s ON t.supplier_id = s.id
       LEFT JOIN bidding_announcements a ON t.announcement_id = a.id
       WHERE t.id = ?`,
      [id]
    )

    if (tenders.length === 0) {
      throw new AppError('投标记录不存在', 404)
    }

    const t = tenders[0]
    return {
      id: t.id,
      announcementId: t.announcement_id,
      announcementTitle: (t as any).announcement_title,
      supplierId: t.supplier_id,
      supplierName: (t as any).supplier_name,
      totalPrice: t.total_price,
      submitTime: t.submit_time,
      status: t.status,
      files: t.files,
      remark: t.remark,
      createdAt: t.created_at
    }
  }

  async createTender(data: CreateTenderDTO, createdBy: string) {
    const id = uuidv4()

    await query(
      `INSERT INTO tenders (id, announcement_id, supplier_id, total_price, submit_time, status, files, remark, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, datetime('now'), 1, ?, ?, ?, datetime('now'), datetime('now'))`,
      [id, data.announcementId, data.supplierId, data.totalPrice, data.files || '', data.remark || '', createdBy]
    )

    return this.getTenderById(id)
  }

  async updateTender(id: string, data: UpdateTenderDTO) {
    await this.getTenderById(id) // 检查是否存在

    const updates: string[] = []
    const values: any[] = []

    if (data.totalPrice !== undefined) {
      updates.push('total_price = ?')
      values.push(data.totalPrice)
    }

    if (data.files !== undefined) {
      updates.push('files = ?')
      values.push(data.files)
    }

    if (data.remark !== undefined) {
      updates.push('remark = ?')
      values.push(data.remark)
    }

    if (data.status !== undefined) {
      updates.push('status = ?')
      values.push(data.status)
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')")
      values.push(id)
      await query(`UPDATE tenders SET ${updates.join(', ')} WHERE id = ?`, values)
    }

    return this.getTenderById(id)
  }

  async deleteTender(id: string) {
    await this.getTenderById(id) // 检查是否存在
    await query('DELETE FROM tenders WHERE id = ?', [id])
  }

  async withdrawTender(id: string) {
    const tender = await this.getTenderById(id)

    if (tender.status !== 1) {
      throw new AppError('只能撤回已提交的投标', 400)
    }

    await query(
      "UPDATE tenders SET status = 2, updated_at = datetime('now') WHERE id = ?",
      [id]
    )

    return this.getTenderById(id)
  }
}
