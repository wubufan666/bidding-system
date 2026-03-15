import { Router } from 'express'
import { authenticate } from '../middlewares/auth'
import {
  getTenders,
  getTender,
  createTender,
  updateTender,
  deleteTender,
  withdrawTender
} from '../controllers/tender.controller'

const router = Router()

router.get('/', authenticate, getTenders)
router.get('/:id', authenticate, getTender)
router.post('/', authenticate, createTender)
router.put('/:id', authenticate, updateTender)
router.delete('/:id', authenticate, deleteTender)
router.post('/:id/withdraw', authenticate, withdrawTender)

export default router
