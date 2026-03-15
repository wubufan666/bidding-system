import { Request, Response, NextFunction } from 'express'
import { TenderService } from '../services/tender.service'
import { AuthRequest } from '../middlewares/auth'

const tenderService = new TenderService()

export const getTenders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, pageSize = 10, keyword, status, announcementId, supplierId } = req.query

    const result = await tenderService.getTenders({
      page: Number(page),
      pageSize: Number(pageSize),
      keyword: keyword as string,
      status: status ? Number(status) : undefined,
      announcementId: announcementId as string,
      supplierId: supplierId as string
    })

    res.json({
      status: 'success',
      data: result
    })
  } catch (error) {
    next(error)
  }
}

export const getTender = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const tender = await tenderService.getTenderById(id)

    res.json({
      status: 'success',
      data: tender
    })
  } catch (error) {
    next(error)
  }
}

export const createTender = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const currentUser = req.user!
    const data = req.body

    const tender = await tenderService.createTender(data, currentUser.userId)

    res.status(201).json({
      status: 'success',
      data: tender,
      message: '投标提交成功'
    })
  } catch (error) {
    next(error)
  }
}

export const updateTender = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const data = req.body

    const tender = await tenderService.updateTender(id, data)

    res.json({
      status: 'success',
      data: tender,
      message: '投标更新成功'
    })
  } catch (error) {
    next(error)
  }
}

export const deleteTender = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    await tenderService.deleteTender(id)

    res.json({
      status: 'success',
      message: '投标删除成功'
    })
  } catch (error) {
    next(error)
  }
}

export const withdrawTender = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const tender = await tenderService.withdrawTender(id)

    res.json({
      status: 'success',
      data: tender,
      message: '投标撤回成功'
    })
  } catch (error) {
    next(error)
  }
}
