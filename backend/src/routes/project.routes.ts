import { Router } from 'express'
import {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  getProjectTimeline
} from '../controllers/project.controller'
import { authMiddleware } from '../middlewares/auth'

const router = Router()

router.get('/', authMiddleware, getProjects)
router.get('/:id', authMiddleware, getProject)
router.post('/', authMiddleware, createProject)
router.put('/:id', authMiddleware, updateProject)
router.delete('/:id', authMiddleware, deleteProject)
router.get('/:id/timeline', authMiddleware, getProjectTimeline)

export default router
