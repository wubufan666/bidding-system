import { Router } from 'express'
import { authenticate } from '../middlewares/auth'
import {
  getEvaluations,
  getEvaluation,
  createEvaluation,
  updateEvaluation,
  deleteEvaluation,
  getTenderEvaluations
} from '../controllers/evaluation.controller'

const router = Router()

router.get('/', authenticate, getEvaluations)
router.get('/:id', authenticate, getEvaluation)
router.post('/', authenticate, createEvaluation)
router.put('/:id', authenticate, updateEvaluation)
router.delete('/:id', authenticate, deleteEvaluation)
router.get('/tender/:tenderId', authenticate, getTenderEvaluations)

export default router
