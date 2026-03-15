import { Request, Response, NextFunction } from 'express'
import bcrypt from 'bcryptjs'
import { AuthService } from '../services/auth.service'
import { AppError } from '../middlewares/error'
import { AuthRequest } from '../middlewares/auth'

const authService = new AuthService()

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      throw new AppError('用户名和密码不能为空', 400)
    }

    const result = await authService.login(username, password)

    res.json({
      status: 'success',
      data: result,
      message: '登录成功',
    })
  } catch (error) {
    next(error)
  }
}

export const logout = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({
      status: 'success',
      message: '登出成功',
    })
  } catch (error) {
    next(error)
  }
}

export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId
    const user = await authService.getProfile(userId)

    res.json({
      status: 'success',
      data: user,
    })
  } catch (error) {
    next(error)
  }
}

export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId
    const { oldPassword, newPassword } = req.body

    if (!oldPassword || !newPassword) {
      throw new AppError('旧密码和新密码不能为空', 400)
    }

    await authService.changePassword(userId, oldPassword, newPassword)

    res.json({
      status: 'success',
      message: '密码修改成功',
    })
  } catch (error) {
    next(error)
  }
}
