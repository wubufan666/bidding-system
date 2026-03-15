import { Request, Response, NextFunction } from 'express'
import { EvaluationService } from '../services/evaluation.service'
import { AuthRequest } from '../middlewares/auth'

const evaluationService = new EvaluationService()

export const getEvaluations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, pageSize = 10, tenderId, expertId } = req.query

    const result = await evaluationService.getEvaluations({
      page: Number(page),
      pageSize: Number(pageSize),
      tenderId: tenderId as string,
      expertId: expertId as string
    })

    res.json({
      status: 'success',
      data: result
    })
  } catch (error) {
    next(error)
  }
}

export const getEvaluation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const evaluation = await evaluationService.getEvaluationById(id)

    res.json({
      status: 'success',
      data: evaluation
    })
  } catch (error) {
    next(error)
  }
}

export const createEvaluation = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const currentUser = req.user!
    const data = req.body

    const evaluation = await evaluationService.createEvaluation(data, currentUser.userId)

    res.status(201).json({
      status: 'success',
      data: evaluation,
      message: '评标提交成功'
    })
  } catch (error) {
    next(error)
  }
}

export const updateEvaluation = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const data = req.body

    const evaluation = await evaluationService.updateEvaluation(id, data)

    res.json({
      status: 'success',
      data: evaluation,
      message: '评标更新成功'
    })
  } catch (error) {
    next(error)
  }
}

export const deleteEvaluation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    await evaluationService.deleteEvaluation(id)

    res.json({
      status: 'success',
      message: '评标删除成功'
    })
  } catch (error) {
    next(error)
  }
}

export const getTenderEvaluations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenderId } = req.params
    const evaluations = await evaluationService.getTenderEvaluations(tenderId)
    const avgScore = await evaluationService.getTenderAverageScore(tenderId)

    res.json({
      status: 'success',
      data: {
        evaluations,
        avgScore
      }
    })
  } catch (error) {
    next(error)
  }
}
