import { Router } from 'express'
import { authenticate } from '../middlewares/auth'
import {
  getSuppliers,
  getSupplier,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  auditSupplier
} from '../controllers/supplier.controller'

const router = Router()

router.get('/', authenticate, getSuppliers)
router.get('/:id', authenticate, getSupplier)
router.post('/', authenticate, createSupplier)
router.put('/:id', authenticate, updateSupplier)
router.delete('/:id', authenticate, deleteSupplier)
router.post('/:id/audit', authenticate, auditSupplier)

export default router
