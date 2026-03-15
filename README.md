# 招标管理系统

一个功能完整的招标管理系统，支持招标全流程管理。

## 技术栈

### 前端
- Vue 3 + TypeScript
- Vite
- Element Plus
- Pinia
- Vue Router
- Axios

### 后端
- Node.js + Express
- TypeScript
- MySQL
- Redis
- JWT 认证

## 功能模块

### 核心业务
- **项目管理** - 项目全生命周期管理
- **招标公告** - 发布与管理招标信息
- **投标管理** - 供应商在线投标
- **评标定标** - 专家评审打分

### 扩展功能
- **供应商管理** - 资质审核与分类管理
- **合同管理** - 合同生成、审批、归档
- **审批流程** - 多级审批配置

### 辅助功能
- **数据统计** - 统计报表可视化
- **消息通知** - 实时推送与站内信
- **文档管理** - 文件版本控制
- **日志审计** - 操作记录追踪

## 用户角色

| 角色 | 权限说明 |
|------|----------|
| 超级管理员 | 系统所有权限 |
| 招标专员 | 招标业务操作 |
| 评标专家 | 评标打分 |
| 供应商 | 投标、合同查看 |
| 财务人员 | 财务相关业务 |
| 审计人员 | 审计监督 |

## 快速开始

### 环境要求
- Node.js >= 18
- MySQL >= 8.0
- Redis >= 6 (可选)

### 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 配置环境变量

```bash
# 复制后端环境变量配置
cd backend
cp .env.example .env
# 编辑 .env 文件，配置数据库连接等信息
```

### 初始化数据库

```bash
# 使用 MySQL 客户端执行
mysql -u root -p < scripts/init-db.sql
```

### 启动开发服务器

```bash
# 启动后端 (在 backend 目录)
npm run dev

# 启动前端 (在 frontend 目录，新终端)
npm run dev
```

### 访问系统

- 前端地址: http://localhost:3000
- 后端地址: http://localhost:3001
- 默认账号: admin / admin123

## Docker 部署

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f
```

## 项目结构

```
bidding-system/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── api/             # API 请求
│   │   ├── components/      # 组件
│   │   ├── layouts/         # 布局
│   │   ├── router/          # 路由
│   │   ├── stores/          # 状态管理
│   │   ├── types/           # 类型定义
│   │   └── views/           # 页面
│   └── package.json
│
├── backend/                  # 后端项目
│   ├── src/
│   │   ├── config/          # 配置
│   │   ├── controllers/     # 控制器
│   │   ├── middlewares/     # 中间件
│   │   ├── models/          # 数据模型
│   │   ├── routes/          # 路由
│   │   ├── services/        # 业务逻辑
│   │   └── app.ts           # 入口
│   └── package.json
│
├── scripts/                  # 脚本
│   └── init-db.sql          # 数据库初始化
│
├── docker-compose.yml        # Docker 编排
└── README.md
```

## API 文档

### 认证模块
```
POST   /api/auth/login           # 登录
POST   /api/auth/logout          # 登出
GET    /api/auth/profile         # 获取当前用户
PUT    /api/auth/password        # 修改密码
```

### 用户管理
```
GET    /api/users                # 用户列表
POST   /api/users                # 创建用户
GET    /api/users/:id            # 用户详情
PUT    /api/users/:id            # 更新用户
DELETE /api/users/:id            # 删除用户
```

### 项目管理
```
GET    /api/projects             # 项目列表
POST   /api/projects             # 创建项目
GET    /api/projects/:id         # 项目详情
PUT    /api/projects/:id         # 更新项目
DELETE /api/projects/:id         # 删除项目
```

更多 API 请查看源码中的 routes 目录。

## 开发计划

- [x] 基础框架搭建
- [x] 用户认证模块
- [x] 项目管理模块
- [ ] 招标公告模块完善
- [ ] 投标管理模块完善
- [ ] 评标管理模块
- [ ] 供应商管理模块
- [ ] 合同管理模块
- [ ] 审批流程模块
- [ ] 数据统计分析
- [ ] 消息通知系统

## 许可证

MIT License
