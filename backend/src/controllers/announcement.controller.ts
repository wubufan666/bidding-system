import { Request, Response, NextFunction } from 'express'
import { AnnouncementService } from '../services/announcement.service'
import { AppError } from '../middlewares/error'
import { AuthRequest } from '../middlewares/auth'

const announcementService = new AnnouncementService()

export const getAnnouncements = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, pageSize = 10, keyword, status, projectId } = req.query

    const result = await announcementService.getAnnouncements({
      page: Number(page),
      pageSize: Number(pageSize),
      keyword: keyword as string,
      status: status ? Number(status) : undefined,
      projectId: projectId as string
    })

    res.json({
      status: 'success',
      data: result
    })
  } catch (error) {
    next(error)
  }
}

export const getAnnouncement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const announcement = await announcementService.getAnnouncementById(id)

    res.json({
      status: 'success',
      data: announcement
    })
  } catch (error) {
    next(error)
  }
}

export const createAnnouncement = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const currentUser = req.user!
    const data = req.body

    const announcement = await announcementService.createAnnouncement(data, currentUser.userId)

    res.status(201).json({
      status: 'success',
      data: announcement,
      message: '招标公告创建成功'
    })
  } catch (error) {
    next(error)
  }
}

export const updateAnnouncement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const data = req.body

    const announcement = await announcementService.updateAnnouncement(id, data)

    res.json({
      status: 'success',
      data: announcement,
      message: '招标公告更新成功'
    })
  } catch (error) {
    next(error)
  }
}

export const deleteAnnouncement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    await announcementService.deleteAnnouncement(id)

    res.json({
      status: 'success',
      message: '招标公告删除成功'
    })
  } catch (error) {
    next(error)
  }
}

export const publishAnnouncement = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    await announcementService.publishAnnouncement(id)

    res.json({
      status: 'success',
      message: '招标公告发布成功'
    })
  } catch (error) {
    next(error)
  }
}
