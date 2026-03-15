import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from '../config/database'
import { config } from '../config'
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
}

interface Role {
  id: string
  name: string
  code: string
}

export class AuthService {
  async login(username: string, password: string) {
    // 查询用户
    const users = await query<User[]>(
      'SELECT * FROM users WHERE username = ? AND status = 1',
      [username]
    )

    if (users.length === 0) {
      throw new AppError('用户名或密码错误', 401)
    }

    const user = users[0]

    // 验证密码
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      throw new AppError('用户名或密码错误', 401)
    }

    // 查询角色
    const roles = await query<Role[]>('SELECT * FROM roles WHERE id = ?', [user.role_id])
    const role = roles[0]

    // 生成token
    const token = jwt.sign(
      { userId: user.id, roleId: user.role_id },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    )

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        realName: user.real_name,
        role: role ? { id: role.id, name: role.name, code: role.code } : null,
      },
    }
  }

  async getProfile(userId: string) {
    const users = await query<User[]>(
      'SELECT id, username, email, phone, real_name, role_id, created_at FROM users WHERE id = ?',
      [userId]
    )

    if (users.length === 0) {
      throw new AppError('用户不存在', 404)
    }

    const user = users[0]
    const roles = await query<Role[]>('SELECT * FROM roles WHERE id = ?', [user.role_id])
    const role = roles[0]

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      realName: user.real_name,
      role: role ? { id: role.id, name: role.name, code: role.code } : null,
      createdAt: user.created_at,
    }
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    const users = await query<User[]>('SELECT * FROM users WHERE id = ?', [userId])

    if (users.length === 0) {
      throw new AppError('用户不存在', 404)
    }

    const user = users[0]

    // 验证旧密码
    const isMatch = await bcrypt.compare(oldPassword, user.password)
    if (!isMatch) {
      throw new AppError('旧密码错误', 400)
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10)

    // 更新密码
    await query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId])
  }
}
