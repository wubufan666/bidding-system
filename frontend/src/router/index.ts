import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/test',
    name: 'Test',
    component: () => import('@/views/test/index.vue'),
    meta: { title: '功能测试', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '首页' }
      },
      {
        path: 'system/users',
        name: 'SystemUsers',
        component: () => import('@/views/system/users/index.vue'),
        meta: { title: '用户管理' }
      },
      {
        path: 'system/roles',
        name: 'SystemRoles',
        component: () => import('@/views/system/roles/index.vue'),
        meta: { title: '角色管理' }
      },
      {
        path: 'bidding/projects',
        name: 'BiddingProjects',
        component: () => import('@/views/bidding/projects/index.vue'),
        meta: { title: '项目管理' }
      },
      {
        path: 'bidding/announcements',
        name: 'BiddingAnnouncements',
        component: () => import('@/views/bidding/announcements/index.vue'),
        meta: { title: '招标公告' }
      },
      {
        path: 'bidding/tenders',
        name: 'BiddingTenders',
        component: () => import('@/views/bidding/tenders/index.vue'),
        meta: { title: '投标管理' }
      },
      {
        path: 'bidding/evaluations',
        name: 'BiddingEvaluations',
        component: () => import('@/views/bidding/evaluations/index.vue'),
        meta: { title: '评标管理' }
      },
      {
        path: 'supplier/list',
        name: 'SupplierList',
        component: () => import('@/views/supplier/list/index.vue'),
        meta: { title: '供应商列表' }
      },
      {
        path: 'contract/list',
        name: 'ContractList',
        component: () => import('@/views/contract/list/index.vue'),
        meta: { title: '合同列表' }
      },
      {
        path: 'approval/todo',
        name: 'ApprovalTodo',
        component: () => import('@/views/approval/todo/index.vue'),
        meta: { title: '待审批' }
      },
      {
        path: 'statistics/overview',
        name: 'StatisticsOverview',
        component: () => import('@/views/statistics/overview/index.vue'),
        meta: { title: '数据概览' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || '招标管理系统'} - 招标管理系统`

  const requiresAuth = to.meta.requiresAuth !== false

  if (requiresAuth) {
    const token = localStorage.getItem('bidding-token')
    if (!token) {
      next('/login')
      return
    }
  }
  next()
})

export default router
