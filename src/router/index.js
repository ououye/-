import { createRouter, createWebHistory } from 'vue-router'

const AdminLayout = () => import('@/layouts/AdminLayout.vue')

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: '登录', public: true }
  },
  {
    path: '/',
    component: AdminLayout,
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'dashboard', component: () => import('@/views/DashboardView.vue'), meta: { title: '数据看板', icon: 'Odometer' } },
      { path: 'books', name: 'books', component: () => import('@/views/BooksView.vue'), meta: { title: '图书管理', icon: 'Reading' } },
      { path: 'categories', name: 'categories', component: () => import('@/views/CategoriesView.vue'), meta: { title: '分类管理', icon: 'Collection' } },
      { path: 'borrows', name: 'borrows', component: () => import('@/views/BorrowsView.vue'), meta: { title: '借阅管理', icon: 'Tickets' } },
      { path: 'readers', name: 'readers', component: () => import('@/views/ReadersView.vue'), meta: { title: '读者管理', icon: 'User' } },
      { path: 'banners', name: 'banners', component: () => import('@/views/BannersView.vue'), meta: { title: '轮播图管理', icon: 'Picture', admin: true } },
      { path: 'articles', name: 'articles', component: () => import('@/views/ArticlesView.vue'), meta: { title: '公告管理', icon: 'Document', admin: true } },
      { path: 'activities', name: 'activities', component: () => import('@/views/ActivitiesView.vue'), meta: { title: '活动管理', icon: 'Calendar', admin: true } },
      { path: 'comments', name: 'comments', component: () => import('@/views/CommentsView.vue'), meta: { title: '评论审核', icon: 'ChatDotRound', admin: true } },
      { path: 'my', name: 'my', component: () => import('@/views/MyBorrowsView.vue'), meta: { title: '我的借阅', icon: 'Notebook' } }
    ]
  },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue'), meta: { title: '页面不存在', public: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

// 全局前置守卫：未登录跳转登录页；管理类页面仅管理员可进
router.beforeEach((to) => {
  const token = localStorage.getItem('YB_TOKEN')
  if (!to.meta.public && !token) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && token) {
    return { name: 'dashboard' }
  }
  if (to.meta.admin) {
    let role = ''
    try {
      role = JSON.parse(localStorage.getItem('YB_USER') || 'null')?.role || ''
    } catch {
      role = ''
    }
    if (role !== '管理员') return { name: 'dashboard' }
  }
  return true
})

router.afterEach((to) => {
  document.title = to.meta?.title ? `${to.meta.title} · 翊本书` : '翊本书 · 图书管理系统'
})

export default router
