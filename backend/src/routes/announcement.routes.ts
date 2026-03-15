import { Router } from 'express'
import {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  publishAnnouncement
} from '../controllers/announcement.controller'
import { authMiddleware } from '../middlewares/auth'

const router = Router()

router.get('/', authMiddleware, getAnnouncements)
router.get('/:id', authMiddleware, getAnnouncement)
router.post('/', authMiddleware, createAnnouncement)
router.put('/:id', authMiddleware, updateAnnouncement)
router.delete('/:id', authMiddleware, deleteAnnouncement)
router.post('/:id/publish', authMiddleware, publishAnnouncement)

export default router
