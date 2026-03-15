import { v4 as uuidv4 } from 'uuid'
import { query } from '../config/database'
import { AppError } from '../middlewares/error'

interface Project {
  id: string
  name: string
  code: string
  type: string
  budget: number
  status: number
  manager_id: string
  description: string
  start_date: Date
  end_date: Date
  created_at: Date
  updated_at: Date
}

interface CreateProjectDTO {
  name: string
  code: string
  type: string
  budget: number
  description?: string
  managerId: string
  startDate: string
  endDate: string
}

interface UpdateProjectDTO {
  name?: string
  type?: string
  budget?: number
  status?: number
  description?: string
  managerId?: string
  startDate?: string
  endDate?: string
}

export class ProjectService {
  async getProjects(params: {
    page: number
    pageSize: number
    keyword?: string
    status?: number
    type?: string
  }) {
    const { page, pageSize, keyword, status, type } = params
    const offset = (page - 1) * pageSize

    let sql = `SELECT p.*, u.real_name as manager_name
               FROM projects p
               LEFT JOIN users u ON p.manager_id = u.id
               WHERE 1=1`
    const conditions: string[] = []
    const values: any[] = []

    if (keyword) {
      conditions.push('(p.name LIKE ? OR p.code LIKE ?)')
      values.push(`%${keyword}%`, `%${keyword}%`)
    }

    if (status !== undefined) {
      conditions.push('p.status = ?')
      values.push(status)
    }

    if (type) {
      conditions.push('p.type = ?')
      values.push(type)
    }

    if (conditions.length > 0) {
      sql += ' AND ' + conditions.join(' AND ')
    }

    // 获取总数
    const countSql = sql.replace(/SELECT p\.\*, u\.real_name as manager_name/, 'SELECT COUNT(*) as total')
    const countResult = await query<{ total: number }[]>(countSql, values)
    const total = countResult[0]?.total || 0

    // 分页查询
    sql += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?'
    values.push(pageSize, offset)

    const projects = await query<Project[]>(sql, values)

    return {
      list: projects.map(p => ({
        id: p.id,
        name: p.name,
        code: p.code,
        type: p.type,
        budget: p.budget,
        status: p.status,
        managerId: p.manager_id,
        managerName: (p as any).manager_name,
        description: p.description,
        startDate: p.start_date,
        endDate: p.end_date,
        createdAt: p.created_at,
      })),
      total,
      page,
      pageSize,
    }
  }

  async getProjectById(id: string) {
    const projects = await query<Project[]>(
      `SELECT p.*, u.real_name as manager_name
       FROM projects p
       LEFT JOIN users u ON p.manager_id = u.id
       WHERE p.id = ?`,
      [id]
    )

    if (projects.length === 0) {
      throw new AppError('项目不存在', 404)
    }

    const p = projects[0]
    return {
      id: p.id,
      name: p.name,
      code: p.code,
      type: p.type,
      budget: p.budget,
      status: p.status,
      managerId: p.manager_id,
      managerName: (p as any).manager_name,
      description: p.description,
      startDate: p.start_date,
      endDate: p.end_date,
      createdAt: p.created_at,
      updatedAt: p.updated_at,
    }
  }

  async createProject(data: CreateProjectDTO, createdBy: string) {
    // 检查项目编码是否存在
    const existingProjects = await query<Project[]>(
      'SELECT id FROM projects WHERE code = ?',
      [data.code]
    )

    if (existingProjects.length > 0) {
      throw new AppError('项目编码已存在', 400)
    }

    const id = uuidv4()

    await query(
      `INSERT INTO projects (id, name, code, type, budget, description, manager_id, start_date, end_date, status, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, datetime('now'), datetime('now'))`,
      [id, data.name, data.code, data.type, data.budget, data.description || '', data.managerId, data.startDate, data.endDate, createdBy]
    )

    return this.getProjectById(id)
  }

  async updateProject(id: string, data: UpdateProjectDTO) {
    await this.getProjectById(id) // 检查项目是否存在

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

    if (data.budget !== undefined) {
      updates.push('budget = ?')
      values.push(data.budget)
    }

    if (data.status !== undefined) {
      updates.push('status = ?')
      values.push(data.status)
    }

    if (data.description !== undefined) {
      updates.push('description = ?')
      values.push(data.description)
    }

    if (data.managerId !== undefined) {
      updates.push('manager_id = ?')
      values.push(data.managerId)
    }

    if (data.startDate !== undefined) {
      updates.push('start_date = ?')
      values.push(data.startDate)
    }

    if (data.endDate !== undefined) {
      updates.push('end_date = ?')
      values.push(data.endDate)
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')")
      values.push(id)
      await query(`UPDATE projects SET ${updates.join(', ')} WHERE id = ?`, values)
    }

    return this.getProjectById(id)
  }

  async deleteProject(id: string) {
    await this.getProjectById(id) // 检查项目是否存在
    await query('DELETE FROM projects WHERE id = ?', [id])
  }

  async getProjectTimeline(id: string) {
    await this.getProjectById(id) // 检查项目是否存在

    // 获取项目相关的时间线事件
    const timeline = await query<any[]>(
      `SELECT 'project' as type, '项目创建' as action, created_at as time, created_by as user_id
       FROM projects WHERE id = ?
       UNION ALL
       SELECT 'announcement' as type, CONCAT('发布招标公告: ', title) as action, publish_date as time, created_by as user_id
       FROM bidding_announcements WHERE project_id = ?
       UNION ALL
       SELECT 'evaluation' as type, '评标完成' as action, approved_at as time, NULL as user_id
       FROM evaluation_results WHERE project_id = ?
       ORDER BY time DESC`,
      [id, id, id]
    )

    return timeline
  }
}
