import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import { query } from '../config/database'
import { AppError } from '../middlewares/error'

interface User {
  id: string
  username: string
  password: string
  email: string
  phone: string
  real_name: string
  role_id: string
  status: number
  created_at: Date
  updated_at: Date
}

interface CreateUserDTO {
  username: string
  password: string
  email: string
  phone: string
  realName: string
  roleId: string
}

interface UpdateUserDTO {
  email?: string
  phone?: string
  realName?: string
  roleId?: string
  status?: number
}

export class UserService {
  async getUsers(params: {
    page: number
    pageSize: number
    keyword?: string
    status?: number
    roleId?: string
  }) {
    const { page, pageSize, keyword, status, roleId } = params
    const offset = (page - 1) * pageSize

    let sql = 'SELECT id, username, email, phone, real_name, role_id, status, created_at FROM users WHERE 1=1'
    const conditions: string[] = []
    const values: any[] = []

    if (keyword) {
      conditions.push('(username LIKE ? OR real_name LIKE ? OR email LIKE ?)')
      values.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`)
    }

    if (status !== undefined) {
      conditions.push('status = ?')
      values.push(status)
    }

    if (roleId) {
      conditions.push('role_id = ?')
      values.push(roleId)
    }

    if (conditions.length > 0) {
      sql += ' AND ' + conditions.join(' AND ')
    }

    // 获取总数
    const countSql = sql.replace('SELECT id, username, email, phone, real_name, role_id, status, created_at', 'SELECT COUNT(*) as total')
    const countResult = await query<{ total: number }[]>(countSql, values)
    const total = countResult[0]?.total || 0

    // 分页查询
    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
    values.push(pageSize, offset)

    const users = await query<User[]>(sql, values)

    return {
      list: users.map(u => ({
        id: u.id,
        username: u.username,
        email: u.email,
        phone: u.phone,
        realName: u.real_name,
        roleId: u.role_id,
        status: u.status,
        createdAt: u.created_at,
      })),
      total,
      page,
      pageSize,
    }
  }

  async getUserById(id: string) {
    const users = await query<User[]>(
      'SELECT id, username, email, phone, real_name, role_id, status, created_at FROM users WHERE id = ?',
      [id]
    )

    if (users.length === 0) {
      throw new AppError('用户不存在', 404)
    }

    const user = users[0]
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      realName: user.real_name,
      roleId: user.role_id,
      status: user.status,
      createdAt: user.created_at,
    }
  }

  async createUser(data: CreateUserDTO, createdBy: string) {
    // 检查用户名是否存在
    const existingUsers = await query<User[]>(
      'SELECT id FROM users WHERE username = ?',
      [data.username]
    )

    if (existingUsers.length > 0) {
      throw new AppError('用户名已存在', 400)
    }

    const hashedPassword = await bcrypt.hash(data.password, 10)
    const id = uuidv4()

    await query(
      `INSERT INTO users (id, username, password, email, phone, real_name, role_id, status, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, NOW(), NOW())`,
      [id, data.username, hashedPassword, data.email, data.phone, data.realName, data.roleId, createdBy]
    )

    return this.getUserById(id)
  }

  async updateUser(id: string, data: UpdateUserDTO) {
    const user = await this.getUserById(id)

    const updates: string[] = []
    const values: any[] = []

    if (data.email !== undefined) {
      updates.push('email = ?')
      values.push(data.email)
    }

    if (data.phone !== undefined) {
      updates.push('phone = ?')
      values.push(data.phone)
    }

    if (data.realName !== undefined) {
      updates.push('real_name = ?')
      values.push(data.realName)
    }

    if (data.roleId !== undefined) {
      updates.push('role_id = ?')
      values.push(data.roleId)
    }

    if (data.status !== undefined) {
      updates.push('status = ?')
      values.push(data.status)
    }

    if (updates.length > 0) {
      updates.push('updated_at = NOW()')
      values.push(id)
      await query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values)
    }

    return this.getUserById(id)
  }

  async deleteUser(id: string) {
    await this.getUserById(id) // 检查用户是否存在
    await query('DELETE FROM users WHERE id = ?', [id])
  }
}
