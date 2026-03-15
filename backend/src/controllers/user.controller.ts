import { Request, Response, NextFunction } from 'express'
import { UserService } from '../services/user.service'
import { AppError } from '../middlewares/error'
import { AuthRequest } from '../middlewares/auth'

const userService = new UserService()

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, pageSize = 10, keyword, status, roleId } = req.query

    const result = await userService.getUsers({
      page: Number(page),
      pageSize: Number(pageSize),
      keyword: keyword as string,
      status: status ? Number(status) : undefined,
      roleId: roleId as string,
    })

    res.json({
      status: 'success',
      data: result,
    })
  } catch (error) {
    next(error)
  }
}

export const getUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const user = await userService.getUserById(id)

    res.json({
      status: 'success',
      data: user,
    })
  } catch (error) {
    next(error)
  }
}

export const createUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const currentUser = req.user!
    const userData = req.body

    const user = await userService.createUser(userData, currentUser.userId)

    res.status(201).json({
      status: 'success',
      data: user,
      message: '用户创建成功',
    })
  } catch (error) {
    next(error)
  }
}

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const userData = req.body

    const user = await userService.updateUser(id, userData)

    res.json({
      status: 'success',
      data: user,
      message: '用户更新成功',
    })
  } catch (error) {
    next(error)
  }
}

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    await userService.deleteUser(id)

    res.json({
      status: 'success',
      message: '用户删除成功',
    })
  } catch (error) {
    next(error)
  }
}
