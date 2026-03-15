import { v4 as uuidv4 } from 'uuid'
import { query } from '../config/database'
import { AppError } from '../middlewares/error'

interface Supplier {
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
  createdBy: string
  createdAt: string
  updatedAt: string
}

interface CreateSupplierDTO {
  code: string
  name: string
  type: string
  contactPerson: string
  phone: string
  email?: string
  address?: string
  qualification?: string
}

interface UpdateSupplierDTO {
  name?: string
  type?: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  qualification?: string
  status?: number
}

export class SupplierService {
  async getSuppliers(params: {
    page: number
    pageSize: number
    keyword?: string
    status?: number
  }) {
    const { page, pageSize, keyword, status } = params
    const offset = (page - 1) * pageSize

    let sql = 'SELECT * FROM suppliers WHERE 1=1'
    const conditions: string[] = []
    const values: any[] = []

    if (keyword) {
      conditions.push('(name LIKE ? OR code LIKE ?)')
      values.push(`%${keyword}%`, `%${keyword}%`)
    }

    if (status !== undefined) {
      conditions.push('status = ?')
      values.push(status)
    }

    if (conditions.length > 0) {
      sql += ' AND ' + conditions.join(' AND ')
    }

    // 获取总数
    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total')
    const countResult = await query<{ total: number }[]>(countSql, values)
    const total = countResult[0]?.total || 0

    // 分页查询
    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
    values.push(pageSize, offset)

    const suppliers = await query<Supplier[]>(sql, values)

    return {
      list: suppliers.map(s => ({
        id: s.id,
        code: s.code,
        name: s.name,
        type: s.type,
        contactPerson: s.contact_person,
        phone: s.phone,
        email: s.email,
        address: s.address,
        qualification: s.qualification,
        status: s.status,
        createdAt: s.created_at
      })),
      total,
      page,
      pageSize
    }
  }

  async getSupplierById(id: string) {
    const suppliers = await query<Supplier[]>(
      'SELECT * FROM suppliers WHERE id = ?',
      [id]
    )

    if (suppliers.length === 0) {
      throw new AppError('供应商不存在', 404)
    }

    const s = suppliers[0]
    return {
      id: s.id,
      code: s.code,
      name: s.name,
      type: s.type,
      contactPerson: s.contact_person,
      phone: s.phone,
      email: s.email,
      address: s.address,
      qualification: s.qualification,
      status: s.status,
      createdAt: s.created_at
    }
  }

  async createSupplier(data: CreateSupplierDTO, createdBy: string) {
    const id = uuidv4()

    await query(
      `INSERT INTO suppliers (id, code, name, type, contact_person, phone, email, address, qualification, status, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, datetime('now'), datetime('now'))`,
      [id, data.code, data.name, data.type, data.contactPerson, data.phone, data.email || '', data.address || '', data.qualification || '', createdBy]
    )

    return this.getSupplierById(id)
  }

  async updateSupplier(id: string, data: UpdateSupplierDTO) {
    await this.getSupplierById(id) // 检查是否存在

    const updates: string[] = []
    const values: any[] = []

    if (data.name !== undefined) {
      updates.push('name = ?')
      values.push(data.name)
    }

    if (data.type !== undefined) {
      updates.push('type = ?')
      values.push(data.type)
    }

    if (data.contactPerson !== undefined) {
      updates.push('contact_person = ?')
      values.push(data.contactPerson)
    }

    if (data.phone !== undefined) {
      updates.push('phone = ?')
      values.push(data.phone)
    }

    if (data.email !== undefined) {
      updates.push('email = ?')
      values.push(data.email)
    }

    if (data.address !== undefined) {
      updates.push('address = ?')
      values.push(data.address)
    }

    if (data.qualification !== undefined) {
      updates.push('qualification = ?')
      values.push(data.qualification)
    }

    if (data.status !== undefined) {
      updates.push('status = ?')
      values.push(data.status)
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')")
      values.push(id)
      await query(`UPDATE suppliers SET ${updates.join(', ')} WHERE id = ?`, values)
    }

    return this.getSupplierById(id)
  }

  async deleteSupplier(id: string) {
    await this.getSupplierById(id) // 检查是否存在
    await query('DELETE FROM suppliers WHERE id = ?', [id])
  }

  async auditSupplier(id: string, approved: boolean) {
    const supplier = await this.getSupplierById(id)

    if (supplier.status !== 0) {
      throw new AppError('只能审核待审核状态的供应商', 400)
    }

    const newStatus = approved ? 1 : 2
    await query(
      "UPDATE suppliers SET status = ?, updated_at = datetime('now') WHERE id = ?",
      [newStatus, id]
    )

    return this.getSupplierById(id)
  }
}
