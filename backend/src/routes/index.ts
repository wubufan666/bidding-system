import { Router } from 'express'
import authRoutes from './auth.routes'
import userRoutes from './user.routes'
import projectRoutes from './project.routes'
import announcementRoutes from './announcement.routes'
import supplierRoutes from './supplier.routes'
import tenderRoutes from './tender.routes'
import evaluationRoutes from './evaluation.routes'
import contractRoutes from './contract.routes'

const router = Router()

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

router.use('/auth', authRoutes)
router.use('/users', userRoutes)
router.use('/projects', projectRoutes)
router.use('/announcements', announcementRoutes)
router.use('/suppliers', supplierRoutes)
router.use('/tenders', tenderRoutes)
router.use('/evaluations', evaluationRoutes)
router.use('/contracts', contractRoutes)

export default router
