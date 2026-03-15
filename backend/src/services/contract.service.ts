import { v4 as uuidv4 } from 'uuid'
import { query } from '../config/database'
import { AppError } from '../middlewares/error'

interface Contract {
  id: string
  projectId: string
  supplierId: string
  contractNo: string
  name: string
  amount: number
  startDate: string
  endDate: string
  status: number
  files: string
  remark: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

interface CreateContractDTO {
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

interface UpdateContractDTO {
  name?: string
  amount?: number
  startDate?: string
  endDate?: string
  status?: number
  files?: string
  remark?: string
}

export class ContractService {
  async getContracts(params: {
    page: number
    pageSize: number
    keyword?: string
    status?: number
    projectId?: string
    supplierId?: string
  }) {
    const { page, pageSize, keyword, status, projectId, supplierId } = params
    const offset = (page - 1) * pageSize

    let sql = `SELECT c.*, p.name as project_name, s.name as supplier_name
               FROM contracts c
               LEFT JOIN projects p ON c.project_id = p.id
               LEFT JOIN suppliers s ON c.supplier_id = s.id
               WHERE 1=1`
    const conditions: string[] = []
    const values: any[] = []

    if (keyword) {
      conditions.push('(c.name LIKE ? OR c.contract_no LIKE ?)')
      values.push(`%${keyword}%`, `%${keyword}%`)
    }

    if (status !== undefined) {
      conditions.push('c.status = ?')
      values.push(status)
    }

    if (projectId) {
      conditions.push('c.project_id = ?')
      values.push(projectId)
    }

    if (supplierId) {
      conditions.push('c.supplier_id = ?')
      values.push(supplierId)
    }

    if (conditions.length > 0) {
      sql += ' AND ' + conditions.join(' AND ')
    }

    // 获取总数
    const countSql = sql.replace(/SELECT c\.\*, p\.name as project_name, s\.name as supplier_name/, 'SELECT COUNT(*) as total')
    const countResult = await query<{ total: number }[]>(countSql, values)
    const total = countResult[0]?.total || 0

    // 分页查询
    sql += ' ORDER BY c.created_at DESC LIMIT ? OFFSET ?'
    values.push(pageSize, offset)

    const contracts = await query<Contract[]>(sql, values)

    return {
      list: contracts.map(c => ({
        id: c.id,
        projectId: c.project_id,
        projectName: (c as any).project_name,
        supplierId: c.supplier_id,
        supplierName: (c as any).supplier_name,
        contractNo: c.contract_no,
        name: c.name,
        amount: c.amount,
        startDate: c.start_date,
        endDate: c.end_date,
        status: c.status,
        files: c.files,
        remark: c.remark,
        createdAt: c.created_at
      })),
      total,
      page,
      pageSize
    }
  }

  async getContractById(id: string) {
    const contracts = await query<Contract[]>(
      `SELECT c.*, p.name as project_name, s.name as supplier_name
       FROM contracts c
       LEFT JOIN projects p ON c.project_id = p.id
       LEFT JOIN suppliers s ON c.supplier_id = s.id
       WHERE c.id = ?`,
      [id]
    )

    if (contracts.length === 0) {
      throw new AppError('合同不存在', 404)
    }

    const c = contracts[0]
    return {
      id: c.id,
      projectId: c.project_id,
      projectName: (c as any).project_name,
      supplierId: c.supplier_id,
      supplierName: (c as any).supplier_name,
      contractNo: c.contract_no,
      name: c.name,
      amount: c.amount,
      startDate: c.start_date,
      endDate: c.end_date,
      status: c.status,
      files: c.files,
      remark: c.remark,
      createdAt: c.created_at
    }
  }

  async createContract(data: CreateContractDTO, createdBy: string) {
    const id = uuidv4()

    await query(
      `INSERT INTO contracts (id, project_id, supplier_id, contract_no, name, amount, start_date, end_date, status, files, remark, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, datetime('now'), datetime('now'))`,
      [id, data.projectId, data.supplierId, data.contractNo, data.name, data.amount, data.startDate || '', data.endDate || '', data.files || '', data.remark || '', createdBy]
    )

    return this.getContractById(id)
  }

  async updateContract(id: string, data: UpdateContractDTO) {
    await this.getContractById(id) // 检查是否存在

    const updates: string[] = []
    const values: any[] = []

    if (data.name !== undefined) {
      updates.push('name = ?')
      values.push(data.name)
    }

    if (data.amount !== undefined) {
      updates.push('amount = ?')
      values.push(data.amount)
    }

    if (data.startDate !== undefined) {
      updates.push('start_date = ?')
      values.push(data.startDate)
    }

    if (data.endDate !== undefined) {
      updates.push('end_date = ?')
      values.push(data.endDate)
    }

    if (data.status !== undefined) {
      updates.push('status = ?')
      values.push(data.status)
    }

    if (data.files !== undefined) {
      updates.push('files = ?')
      values.push(data.files)
    }

    if (data.remark !== undefined) {
      updates.push('remark = ?')
      values.push(data.remark)
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')")
      values.push(id)
      await query(`UPDATE contracts SET ${updates.join(', ')} WHERE id = ?`, values)
    }

    return this.getContractById(id)
  }

  async deleteContract(id: string) {
    await this.getContractById(id) // 检查是否存在
    await query('DELETE FROM contracts WHERE id = ?', [id])
  }

  async approveContract(id: string) {
    const contract = await this.getContractById(id)

    if (contract.status !== 1) {
      throw new AppError('只能审批待审批状态的合同', 400)
    }

    await query(
      "UPDATE contracts SET status = 3, updated_at = datetime('now') WHERE id = ?",
      [id]
    )

    return this.getContractById(id)
  }

  async rejectContract(id: string) {
    const contract = await this.getContractById(id)

    if (contract.status !== 1) {
      throw new AppError('只能拒绝待审批状态的合同', 400)
    }

    await query(
      "UPDATE contracts SET status = 5, updated_at = datetime('now') WHERE id = ?",
      [id]
    )

    return this.getContractById(id)
  }
}
