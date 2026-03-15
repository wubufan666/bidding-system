import { v4 as uuidv4 } from 'uuid'
import { query } from '../config/database'
import { AppError } from '../middlewares/error'

interface Announcement {
  id: string
  projectId: string
  title: string
  content: string
  requirements: string
  publishDate: string
  deadline: string
  openDate: string
  status: number
  viewCount: number
  createdBy: string
  createdAt: string
  updatedAt: string
}

interface CreateAnnouncementDTO {
  projectId: string
  title: string
  content?: string
  requirements?: string
  deadline: string
  openDate?: string
}

interface UpdateAnnouncementDTO {
  title?: string
  content?: string
  requirements?: string
  deadline?: string
  openDate?: string
  status?: number
}

export class AnnouncementService {
  async getAnnouncements(params: {
    page: number
    pageSize: number
    keyword?: string
    status?: number
    projectId?: string
  }) {
    const { page, pageSize, keyword, status, projectId } = params
    const offset = (page - 1) * pageSize

    let sql = `SELECT a.*, p.name as project_name
               FROM bidding_announcements a
               LEFT JOIN projects p ON a.project_id = p.id
               WHERE 1=1`
    const conditions: string[] = []
    const values: any[] = []

    if (keyword) {
      conditions.push('a.title LIKE ?')
      values.push(`%${keyword}%`)
    }

    if (status !== undefined) {
      conditions.push('a.status = ?')
      values.push(status)
    }

    if (projectId) {
      conditions.push('a.project_id = ?')
      values.push(projectId)
    }

    if (conditions.length > 0) {
      sql += ' AND ' + conditions.join(' AND ')
    }

    // 获取总数
    const countSql = sql.replace(/SELECT a\.\*, p\.name as project_name/, 'SELECT COUNT(*) as total')
    const countResult = await query<{ total: number }[]>(countSql, values)
    const total = countResult[0]?.total || 0

    // 分页查询
    sql += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?'
    values.push(pageSize, offset)

    const announcements = await query<Announcement[]>(sql, values)

    return {
      list: announcements.map(a => ({
        id: a.id,
        projectId: a.project_id,
        projectName: (a as any).project_name,
        title: a.title,
        content: a.content,
        requirements: a.requirements,
        publishDate: a.publish_date,
        deadline: a.deadline,
        openDate: a.open_date,
        status: a.status,
        viewCount: a.view_count,
        createdAt: a.created_at
      })),
      total,
      page,
      pageSize
    }
  }

  async getAnnouncementById(id: string) {
    const announcements = await query<Announcement[]>(
      `SELECT a.*, p.name as project_name
       FROM bidding_announcements a
       LEFT JOIN projects p ON a.project_id = p.id
       WHERE a.id = ?`,
      [id]
    )

    if (announcements.length === 0) {
      throw new AppError('招标公告不存在', 404)
    }

    const a = announcements[0]
    return {
      id: a.id,
      projectId: a.project_id,
      projectName: (a as any).project_name,
      title: a.title,
      content: a.content,
      requirements: a.requirements,
      publishDate: a.publish_date,
      deadline: a.deadline,
      openDate: a.open_date,
      status: a.status,
      viewCount: a.view_count,
      createdAt: a.created_at
    }
  }

  async createAnnouncement(data: CreateAnnouncementDTO, createdBy: string) {
    const id = uuidv4()

    await query(
      `INSERT INTO bidding_announcements (id, project_id, title, content, requirements, deadline, open_date, status, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, datetime('now'), datetime('now'))`,
      [id, data.projectId, data.title, data.content || '', data.requirements || '', data.deadline, data.openDate, createdBy]
    )

    return this.getAnnouncementById(id)
  }

  async updateAnnouncement(id: string, data: UpdateAnnouncementDTO) {
    await this.getAnnouncementById(id) // 检查是否存在

    const updates: string[] = []
    const values: any[] = []

    if (data.title !== undefined) {
      updates.push('title = ?')
      values.push(data.title)
    }

    if (data.content !== undefined) {
      updates.push('content = ?')
      values.push(data.content)
    }

    if (data.requirements !== undefined) {
      updates.push('requirements = ?')
      values.push(data.requirements)
    }

    if (data.deadline !== undefined) {
      updates.push('deadline = ?')
      values.push(data.deadline)
    }

    if (data.openDate !== undefined) {
      updates.push('open_date = ?')
      values.push(data.openDate)
    }

    if (data.status !== undefined) {
      updates.push('status = ?')
      values.push(data.status)
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')")
      values.push(id)
      await query(`UPDATE bidding_announcements SET ${updates.join(', ')} WHERE id = ?`, values)
    }

    return this.getAnnouncementById(id)
  }

  async deleteAnnouncement(id: string) {
    await this.getAnnouncementById(id) // 检查是否存在
    await query('DELETE FROM bidding_announcements WHERE id = ?', [id])
  }

  async publishAnnouncement(id: string) {
    const announcement = await this.getAnnouncementById(id)

    if (announcement.status !== 0) {
      throw new AppError('只能发布草稿状态的公告', 400)
    }

    await query(
      "UPDATE bidding_announcements SET status = 1, publish_date = datetime('now'), updated_at = datetime('now') WHERE id = ?",
      [id]
    )

    return this.getAnnouncementById(id)
  }
}
