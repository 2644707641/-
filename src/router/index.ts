import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/Login/index.vue'),
      meta: { requiresAuth: false, title: '用户登录' }
    },
    {
      path: '/',
      component: () => import('@/layout/index.vue'),
      redirect: '/dashboard',
      meta: { requiresAuth: true },
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('@/views/Dashboard/index.vue'),
          meta: { title: '仪表盘', icon: 'dashboard' }
        },
        {
          path: 'pigs',
          name: 'pig-management',
          component: () => import('@/views/PigManagement/index.vue'),
          meta: { title: '猪只管理', icon: 'pig' },
          children: [
            {
              path: 'list',
              name: 'pig-list',
              component: () => import('@/views/PigManagement/List.vue'),
              meta: { title: '猪只列表' }
            },
            {
              path: 'detail/:id',
              name: 'pig-detail',
              component: () => import('@/views/PigManagement/Detail.vue'),
              meta: { title: '猪只详情' }
            },
            {
              path: 'breeding',
              name: 'pig-breeding',
              component: () => import('@/views/PigManagement/Breeding.vue'),
              meta: { title: '繁殖管理' }
            }
          ]
        },
        {
          path: 'feed',
          name: 'feed-management',
          component: () => import('@/views/FeedManagement/index.vue'),
          meta: { title: '饲料管理', icon: 'feed' }
        },
        {
          path: 'health',
          name: 'health-management',
          component: () => import('@/views/HealthManagement/index.vue'),
          meta: { title: '健康管理', icon: 'health' }
        },
        {
          path: 'finance',
          name: 'finance-management',
          component: () => import('@/views/FinanceManagement/index.vue'),
          meta: { title: '财务管理', icon: 'finance' }
        },
        {
          path: 'reports',
          name: 'report-center',
          component: () => import('@/views/ReportCenter/index.vue'),
          meta: { title: '报表中心', icon: 'report' }
        }
      ]
    },
    {
      path: '/403',
      name: 'forbidden',
      component: () => import('@/views/Error/403.vue'),
      meta: { title: '无权限访问' }
    },
    {
      path: '/404',
      name: 'not-found',
      component: () => import('@/views/Error/404.vue'),
      meta: { title: '页面不存在' }
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/404'
    }
  ],
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()
  
  // 如果是登录页面，直接放行
  if (to.name === 'login') {
    // 如果已经登录，重定向到首页
    if (userStore.isAuthenticated) {
      next('/')
    } else {
      next()
    }
    return
  }
  
  // 需要认证的路由
  if (to.meta.requiresAuth !== false) {
    if (!userStore.isAuthenticated) {
      next('/login')
      return
    }
    
    // 检查权限
    if (to.meta.roles && !hasPermission(to.meta.roles as string[])) {
      next('/403')
      return
    }
  }
  
  next()
})

// 检查用户权限
function hasPermission(roles: string[]): boolean {
  const userStore = useUserStore()
  if (!userStore.user) return false
  
  // 管理员拥有所有权限
  if (userStore.user.role === 'admin') return true
  
  // 检查角色权限
  return roles.includes(userStore.user.role)
}

export default router
