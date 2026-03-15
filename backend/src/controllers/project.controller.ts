import { Request, Response, NextFunction } from 'express'
import { ProjectService } from '../services/project.service'
import { AuthRequest } from '../middlewares/auth'

const projectService = new ProjectService()

export const getProjects = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, pageSize = 10, keyword, status, type } = req.query

    const result = await projectService.getProjects({
      page: Number(page),
      pageSize: Number(pageSize),
      keyword: keyword as string,
      status: status ? Number(status) : undefined,
      type: type as string,
    })

    res.json({
      status: 'success',
      data: result,
    })
  } catch (error) {
    next(error)
  }
}

export const getProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const project = await projectService.getProjectById(id)

    res.json({
      status: 'success',
      data: project,
    })
  } catch (error) {
    next(error)
  }
}

export const createProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const currentUser = req.user!
    const projectData = req.body

    const project = await projectService.createProject(projectData, currentUser.userId)

    res.status(201).json({
      status: 'success',
      data: project,
      message: '项目创建成功',
    })
  } catch (error) {
    next(error)
  }
}

export const updateProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const projectData = req.body

    const project = await projectService.updateProject(id, projectData)

    res.json({
      status: 'success',
      data: project,
      message: '项目更新成功',
    })
  } catch (error) {
    next(error)
  }
}

export const deleteProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    await projectService.deleteProject(id)

    res.json({
      status: 'success',
      message: '项目删除成功',
    })
  } catch (error) {
    next(error)
  }
}

export const getProjectTimeline = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const timeline = await projectService.getProjectTimeline(id)

    res.json({
      status: 'success',
      data: timeline,
    })
  } catch (error) {
    next(error)
  }
}
