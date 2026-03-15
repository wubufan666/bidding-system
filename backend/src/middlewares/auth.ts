import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config'
import { AppError } from './error'

export interface JwtPayload {
  userId: string
  roleId: string
  iat: number
  exp: number
}

export interface AuthRequest extends Request {
  user?: {
    userId: string
    roleId: string
  }
}

export const authMiddleware = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('请先登录', 401)
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, config.jwt.secret) as JwtPayload

    req.user = {
      userId: decoded.userId,
      roleId: decoded.roleId,
    }

    next()
  } catch (error) {
    next(new AppError('无效的token，请重新登录', 401))
  }
}

export const roleMiddleware = (...allowedRoles: string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('请先登录', 401))
    }

    if (!allowedRoles.includes(req.user.roleId)) {
      return next(new AppError('您没有权限执行此操作', 403))
    }

    next()
  }
}

// Alias for convenience
export const authenticate = authMiddleware
