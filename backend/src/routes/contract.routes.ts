import { Router } from 'express'
import { authenticate } from '../middlewares/auth'
import {
  getContracts,
  getContract,
  createContract,
  updateContract,
  deleteContract,
  approveContract,
  rejectContract
} from '../controllers/contract.controller'

const router = Router()

router.get('/', authenticate, getContracts)
router.get('/:id', authenticate, getContract)
router.post('/', authenticate, createContract)
router.put('/:id', authenticate, updateContract)
router.delete('/:id', authenticate, deleteContract)
router.post('/:id/approve', authenticate, approveContract)
router.post('/:id/reject', authenticate, rejectContract)

export default router
