import { Router } from 'express'
import { login, logout, getProfile, changePassword } from '../controllers/auth.controller'
import { authMiddleware } from '../middlewares/auth'

const router = Router()

router.post('/login', login)
router.post('/logout', authMiddleware, logout)
router.get('/profile', authMiddleware, getProfile)
router.put('/password', authMiddleware, changePassword)

export default router
