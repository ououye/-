<template>
  <div class="admin">
    <!-- 侧边栏 -->
    <aside class="sidebar" :class="{ collapsed }">
      <div class="brand">
        <span class="brand-mark">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <defs>
              <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#3b6ef6" />
                <stop offset="100%" stop-color="#14b8a6" />
              </linearGradient>
            </defs>
            <rect x="1.5" y="1.5" width="61" height="61" rx="17" fill="url(#bg1)" opacity="0.12" />
            <path d="M16 10h24a6 6 0 0 1 6 6v32H22a6 6 0 0 1-6-6V10Z" fill="none" stroke="url(#bg1)" stroke-width="3.2" />
            <path d="M16 18h28M16 25h28M16 32h18" stroke="url(#bg1)" stroke-width="2.6" stroke-linecap="round" />
          </svg>
        </span>
        <span v-show="!collapsed" class="brand-text">
          <b>翊本书</b>
          <i>LIBRARY SYSTEM</i>
        </span>
      </div>

      <el-menu
        :default-active="activeMenu"
        class="side-menu"
        :collapse="collapsed"
        :collapse-transition="false"
        router
      >
        <el-menu-item-group v-for="group in menus" :key="group.title" :title="group.title">
          <el-menu-item v-for="item in group.items" :key="item.path" :index="item.path">
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.title }}</template>
          </el-menu-item>
        </el-menu-item-group>
      </el-menu>

      <div v-show="!collapsed" class="side-tip">
        <p class="st-title">
          <el-icon><Bell /></el-icon>今日提示
        </p>
        <p class="st-text">有 <b>2</b> 本图书库存不足，建议尽快采购补充。</p>
        <div class="st-bar"><span style="width: 11%"></span></div>
        <div class="st-foot">
          <span class="muted">库存紧张 2 / 18 种</span>
          <el-button size="small" text type="primary" @click="$router.push('/books')">
            去处理 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>

      <div v-show="!collapsed" class="side-foot">
        <span class="sf-line"></span>
        <p>v1.1 · 翊本书图书管理系统</p>
      </div>

      <button class="collapse-btn" type="button" @click="collapsed = !collapsed">
        <el-icon><component :is="collapsed ? 'DArrowRight' : 'DArrowLeft'" /></el-icon>
      </button>
    </aside>

    <!-- 主体 -->
    <div class="main" :class="{ wide: collapsed }">
      <header class="topbar">
        <div class="topbar-left">
          <button class="icon-btn mobile-menu" type="button" @click="drawer = true">
            <el-icon><Menu /></el-icon>
          </button>
          <div class="crumb">
            <span class="crumb-root">翊本书</span>
            <el-icon class="sep"><ArrowRight /></el-icon>
            <span class="crumb-cur">{{ currentTitle }}</span>
          </div>
        </div>

        <div class="topbar-right">
          <el-input
            v-model="keyword"
            class="top-search"
            placeholder="搜索书名 / 作者 / ISBN"
            clearable
            @keyup.enter="goSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
            <template #suffix><kbd class="kbd">⏎</kbd></template>
          </el-input>

          <el-popover placement="bottom-end" :width="300" trigger="click">
            <template #reference>
              <button class="icon-btn" type="button">
                <el-badge :value="3" :max="9" class="badge">
                  <el-icon><Bell /></el-icon>
                </el-badge>
              </button>
            </template>
            <div class="notice-box">
              <p class="nt-title">系统通知</p>
              <ul>
                <li v-for="n in notices" :key="n.id">
                  <span class="dot" :class="`dot-${n.type}`"></span>
                  <span>{{ n.text }}</span>
                </li>
              </ul>
            </div>
          </el-popover>

          <el-dropdown trigger="click" @command="handleCommand">
            <span class="user-chip">
              <span class="avatar">{{ userStore.userInfo?.avatar || '读' }}</span>
              <span class="user-meta">
                <b>{{ userStore.nickname }}</b>
                <i class="role-pill" :class="userStore.isAdmin ? 'is-admin' : 'is-reader'">{{ userStore.role }}</i>
              </span>
              <el-icon class="arrow"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="my">我的借阅</el-dropdown-item>
                <el-dropdown-item command="books">图书管理</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <div class="content">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </div>

    <!-- 移动端菜单 -->
    <el-drawer v-model="drawer" direction="ltr" size="72%" :with-header="false" class="mobile-drawer">
      <div class="drawer-brand">
        <b>翊本书</b>
        <i>LIBRARY SYSTEM</i>
      </div>
      <el-menu :default-active="activeMenu" router @select="drawer = false">
        <el-menu-item-group v-for="group in menus" :key="group.title" :title="group.title">
          <el-menu-item v-for="item in group.items" :key="item.path" :index="item.path">
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.title }}</template>
          </el-menu-item>
        </el-menu-item-group>
      </el-menu>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const collapsed = ref(false)
const drawer = ref(false)
const keyword = ref('')

const allMenus = [
  {
    title: '业务管理',
    items: [
      { path: '/dashboard', title: '数据看板', icon: 'Odometer' },
      { path: '/books', title: '图书管理', icon: 'Reading' },
      { path: '/categories', title: '分类管理', icon: 'Collection' },
      { path: '/borrows', title: '借阅管理', icon: 'Tickets' },
      { path: '/readers', title: '读者管理', icon: 'User' }
    ]
  },
  {
    title: '内容运营',
    admin: true,
    items: [
      { path: '/banners', title: '轮播图管理', icon: 'Picture' },
      { path: '/articles', title: '公告管理', icon: 'Document' },
      { path: '/activities', title: '活动管理', icon: 'Calendar' },
      { path: '/comments', title: '评论审核', icon: 'ChatDotRound' }
    ]
  },
  {
    title: '读者服务',
    items: [{ path: '/my', title: '我的借阅', icon: 'Notebook' }]
  }
]

const menus = computed(() => allMenus.filter((g) => !g.admin || userStore.isAdmin))

const notices = [
  { id: 1, text: '《算法导论》库存仅剩 2 本，建议补货', type: 'warn' },
  { id: 2, text: '2 条借阅记录已逾期，请及时跟进', type: 'danger' },
  { id: 3, text: '12 月新书入库 24 种，已完成上架', type: 'info' }
]

const activeMenu = computed(() => route.path)
const currentTitle = computed(() => route.meta?.title || '数据看板')

function goSearch() {
  router.push({ path: '/books', query: { keyword: keyword.value } })
}

function handleCommand(cmd) {
  if (cmd === 'logout') {
    userStore.logout()
    ElMessage.success('已退出登录')
    router.push('/login')
    return
  }
  router.push('/' + cmd)
}
</script>

<style scoped>
.admin {
  min-height: 100vh;
  background: transparent;
}

/* ---------------- 侧边栏 ---------------- */
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: var(--sidebar-w);
  background: linear-gradient(180deg, #ffffff 0%, #fdfdff 62%, #f7faff 100%);
  border-right: 1px solid var(--border);
  box-shadow: 2px 0 18px rgba(22, 40, 76, 0.03);
  display: flex;
  flex-direction: column;
  z-index: 50;
  transition: width 0.22s ease;
}

.sidebar.collapsed {
  width: 68px;
}

.brand {
  height: var(--header-h);
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 0 18px;
  border-bottom: 1px solid var(--border);
  overflow: hidden;
  background: linear-gradient(180deg, #ffffff, #fbfdff);
}

.brand-mark {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 11px;
  background: #fff;
  box-shadow: 0 4px 12px rgba(59, 110, 246, 0.14);
  padding: 3px;
}

.brand-mark svg {
  width: 100%;
  height: 100%;
  display: block;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
  white-space: nowrap;
}

.brand-text b {
  font-size: 17.5px;
  letter-spacing: 1.2px;
  color: #16233a;
}

.brand-text i {
  font-size: 8.5px;
  letter-spacing: 1.8px;
  color: var(--text-3);
  font-style: normal;
  margin-top: 2px;
}

.side-menu {
  border-right: none;
  padding: 10px 10px 14px;
  flex: 1;
  overflow-y: auto;
}

.side-menu :deep(.el-menu-item-group__title) {
  padding: 12px 12px 6px;
  font-size: 10.5px;
  letter-spacing: 1.2px;
  color: #a8b3c6;
  line-height: 1.4;
}

.side-menu.el-menu--collapse :deep(.el-menu-item-group__title) {
  display: none;
  padding: 0;
}

.side-menu.el-menu--collapse :deep(.el-menu-item-group) {
  margin-bottom: 6px;
}

.side-menu :deep(.el-menu-item) {
  height: 44px;
  line-height: 44px;
  border-radius: 10px;
  margin-bottom: 5px;
  font-size: 14px;
  color: var(--text-2);
  transition: all 0.2s ease;
}

.side-menu :deep(.el-menu-item .el-icon) {
  font-size: 16px;
  transition: transform 0.2s ease;
}

.side-menu :deep(.el-menu-item:hover) {
  background: #f4f8ff;
  color: var(--primary);
}

.side-menu :deep(.el-menu-item:hover .el-icon) {
  transform: translateX(1px);
}

.side-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(100deg, #eef3ff 0%, #f6faff 100%);
  color: var(--primary);
  font-weight: 600;
  box-shadow: inset 0 0 0 1px #e2ebfd;
}

.side-menu :deep(.el-menu-item.is-active)::before {
  content: '';
  position: absolute;
  left: 0;
  top: 12px;
  bottom: 12px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--grad-brand);
}

.side-tip {
  margin: 10px 14px 16px;
  padding: 14px 15px 12px;
  border-radius: 12px;
  background: linear-gradient(150deg, #eff4ff 0%, #eafaf6 100%);
  border: 1px solid #e0eafc;
  box-shadow: 0 6px 16px rgba(59, 110, 246, 0.06);
}

.st-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 5px;
}

.st-text {
  font-size: 12px;
  color: var(--text-2);
  line-height: 1.65;
}

.st-text b {
  color: #e2703a;
}

.st-bar {
  height: 4px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.85);
  margin: 9px 0 8px;
  overflow: hidden;
}

.st-bar span {
  display: block;
  height: 100%;
  border-radius: 3px;
  background: linear-gradient(90deg, #f59e0b, #ef4444);
}

.st-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 11px;
}

.st-foot :deep(.el-button) {
  padding: 0;
  height: 22px;
  font-size: 11.5px;
  gap: 2px;
}

.side-foot {
  padding: 0 20px 12px;
}

.sf-line {
  display: block;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--border-strong), transparent);
  margin-bottom: 9px;
}

.side-foot p {
  font-size: 10.5px;
  letter-spacing: 0.3px;
  color: #aab5c8;
  text-align: center;
}

.collapse-btn {
  height: 40px;
  border: none;
  border-top: 1px solid var(--border);
  background: #fff;
  color: var(--text-3);
  cursor: pointer;
  font-size: 15px;
}

.collapse-btn:hover {
  color: var(--primary);
  background: #f8faff;
}

/* ---------------- 主区域 ---------------- */
.main {
  margin-left: var(--sidebar-w);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  transition: margin-left 0.22s ease;
}

.main.wide {
  margin-left: 68px;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  height: var(--header-h);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 26px;
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: saturate(180%) blur(14px);
  border-bottom: 1px solid rgba(230, 236, 246, 0.9);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.6), 0 6px 18px rgba(22, 40, 76, 0.03);
}

.topbar-left,
.topbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.crumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
}

.crumb-root {
  color: var(--text-3);
}

.crumb .sep {
  font-size: 11px;
  color: var(--text-3);
}

.crumb-cur {
  color: var(--text);
  font-weight: 500;
}

.top-search {
  width: 252px;
}

.kbd {
  font-family: inherit;
  font-size: 10.5px;
  line-height: 1;
  padding: 3px 5px;
  border-radius: 5px;
  border: 1px solid var(--border);
  background: #f6f8fd;
  color: var(--text-3);
}

.icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: #fff;
  color: var(--text-2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.2s ease;
}

.icon-btn:hover {
  color: var(--primary);
  border-color: #c9d8fd;
  background: #f7faff;
  box-shadow: 0 4px 12px rgba(59, 110, 246, 0.1);
}

.badge :deep(.el-badge__content) {
  font-size: 10px;
  height: 15px;
  line-height: 15px;
  padding: 0 4px;
  top: 2px;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 4px 10px 4px 4px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: #fff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.user-chip:hover {
  border-color: #c9d8fd;
  background: #f9fbff;
  box-shadow: 0 4px 12px rgba(59, 110, 246, 0.1);
}

.avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--grad-brand);
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 9px rgba(59, 110, 246, 0.28);
}

.user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
  gap: 3px;
}

.user-meta b {
  font-size: 13px;
  font-weight: 500;
}

.role-pill {
  align-self: flex-start;
  font-size: 9.5px;
  font-style: normal;
  line-height: 1.5;
  padding: 0 6px;
  border-radius: 999px;
  letter-spacing: 0.2px;
}

.role-pill.is-admin {
  color: #2f5ce0;
  background: #eaf1ff;
}

.role-pill.is-reader {
  color: #0f8a7c;
  background: var(--accent-soft);
}

.arrow {
  font-size: 12px;
  color: var(--text-3);
}

.content {
  flex: 1;
}

.mobile-menu {
  display: none;
}

/* 通知 */
.notice-box .nt-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.notice-box li {
  display: flex;
  gap: 8px;
  font-size: 12.5px;
  color: var(--text-2);
  padding: 8px 8px;
  margin: 0 -8px;
  border-radius: 8px;
  line-height: 1.6;
  transition: background 0.18s ease;
}

.notice-box li:hover {
  background: #f7faff;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-top: 7px;
  flex-shrink: 0;
  background: var(--primary);
  box-shadow: 0 0 0 3px rgba(59, 110, 246, 0.1);
}

.dot-warn {
  background: var(--warn);
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.14);
}
.dot-danger {
  background: var(--danger);
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.12);
}
.dot-info {
  background: var(--primary);
}

.dot-gray {
  background: var(--text-3);
  box-shadow: 0 0 0 3px rgba(143, 157, 180, 0.14);
}

.drawer-brand {
  padding: 8px 4px 18px;
  display: flex;
  flex-direction: column;
}

.drawer-brand b {
  font-size: 18px;
  letter-spacing: 1px;
}

.drawer-brand i {
  font-size: 9px;
  letter-spacing: 2px;
  color: var(--text-3);
  font-style: normal;
}

@media (max-width: 900px) {
  .sidebar {
    display: none;
  }
  .main,
  .main.wide {
    margin-left: 0;
  }
  .mobile-menu {
    display: flex;
  }
  .top-search {
    display: none;
  }
  .user-meta,
  .arrow {
    display: none;
  }
  .topbar {
    padding: 0 14px;
  }
}
</style>
