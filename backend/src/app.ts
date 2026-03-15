import express from 'express'
import cors from 'cors'
import { config } from './config'
import routes from './routes'
import { errorHandler, notFoundHandler } from './middlewares/error'
import { initDatabase } from './config/database'
import fs from 'fs'
import path from 'path'

const app = express()

// 确保 data 目录存在
const dataDir = path.resolve(__dirname, '../data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

// 初始化数据库
initDatabase()

// 中间件
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 静态文件
app.use('/uploads', express.static('uploads'))

// 路由
app.use('/api', routes)

// 错误处理
app.use(notFoundHandler)
app.use(errorHandler)

// 启动服务器
app.listen(config.port, () => {
  console.log(`🚀 服务器运行在 http://localhost:${config.port}`)
  console.log(`📝 环境: ${config.env}`)
  console.log(`💾 数据库: SQLite`)
})

export default app
