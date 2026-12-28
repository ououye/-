<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">数据看板</h1>
        <p class="page-desc">
          今天是 {{ today }}，欢迎回来，{{ userStore.nickname }}。以下为图书馆实时运营数据。
        </p>
      </div>
      <div class="head-actions">
        <el-button round @click="loadData">
          <el-icon class="el-icon--left"><Refresh /></el-icon>刷新数据
        </el-button>
        <el-button type="primary" round @click="$router.push('/borrows')">
          <el-icon class="el-icon--left"><Plus /></el-icon>办理借阅
        </el-button>
      </div>
    </div>

    <!-- 指标卡 -->
    <div v-loading="loading" class="stat-grid">
      <div
        v-for="s in statCards"
        :key="s.label"
        class="stat-card"
        :style="{ '--card-accent': s.color, '--card-soft': s.bg }"
      >
        <div class="sc-top">
          <span class="sc-icon" :style="{ background: s.bg, color: s.color }">
            <el-icon><component :is="s.icon" /></el-icon>
          </span>
          <span class="sc-trend" :class="s.up ? 'up' : 'down'">
            <el-icon><component :is="s.up ? 'Top' : 'Bottom'" /></el-icon>{{ s.delta }}
          </span>
        </div>
        <p class="sc-value">{{ s.value }}<em>{{ s.unit }}</em></p>
        <p class="sc-label">{{ s.label }}</p>
      </div>
    </div>

    <!-- 图表区 -->
    <div class="chart-grid">
      <section class="panel">
        <div class="panel-head">
          <h3 class="panel-title">借阅 / 归还趋势</h3>
          <div class="legend">
            <span><i class="dot dot-blue"></i>借出</span>
            <span><i class="dot dot-teal"></i>归还</span>
          </div>
        </div>
        <div class="panel-body">
          <TrendChart :data="trend" />
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3 class="panel-title">馆藏分类分布</h3>
          <span class="muted" style="font-size: 12px">共 {{ dash.stats?.titleCount || 0 }} 种</span>
        </div>
        <div class="panel-body">
          <ul class="cate-list">
            <li v-for="c in dash.categoryStats || []" :key="c.name">
              <div class="cl-top">
                <span class="cl-name">
                  <i class="cl-dot" :style="{ background: c.color }"></i>{{ c.name }}
                </span>
                <span class="cl-num">{{ c.count }} 种 / {{ c.copies }} 册</span>
              </div>
              <div class="cl-bar">
                <span :style="{ width: barWidth(c.count), background: c.color }"></span>
              </div>
            </li>
          </ul>
        </div>
      </section>
    </div>

    <!-- 内容运营概览 -->
    <section v-if="userStore.isAdmin" class="panel ops-panel">
      <div class="panel-head">
        <h3 class="panel-title">内容运营概览</h3>
        <span class="muted" style="font-size: 12px">
          累计报名 {{ dash.contentStats?.entries || 0 }} 人次 · 点击卡片进入对应模块
        </span>
      </div>
      <div class="panel-body">
        <div class="ops-grid">
          <div
            v-for="o in opsCards"
            :key="o.label"
            class="ops-card"
            :style="{ '--ops': o.color, '--ops-soft': o.bg }"
            @click="$router.push(o.path)"
          >
            <span class="ops-icon" :style="{ background: o.bg, color: o.color }">
              <el-icon><component :is="o.icon" /></el-icon>
            </span>
            <div>
              <p class="ops-value">{{ o.value }}<em>{{ o.unit }}</em></p>
              <p class="ops-label">{{ o.label }}</p>
            </div>
            <span class="ops-arrow"><el-icon><ArrowRight /></el-icon></span>
          </div>
        </div>
      </div>
    </section>

    <!-- 榜单 + 最近借阅 -->
    <div class="bottom-grid">
      <section class="panel">
        <div class="panel-head">
          <h3 class="panel-title">热门借阅榜</h3>
          <el-button text type="primary" size="small" @click="$router.push('/books')">
            全部图书
          </el-button>
        </div>
        <div class="panel-body">
          <ol class="rank-list">
            <li v-for="(b, i) in dash.hotBooks || []" :key="b.id">
              <span class="rank" :class="`rank-${i + 1}`">{{ i + 1 }}</span>
              <div class="rank-info">
                <p class="rk-title">{{ b.title }}</p>
                <p class="rk-sub">{{ b.author }} · {{ b.category }}</p>
              </div>
              <span class="rank-num">{{ b.borrowCount }}</span>
            </li>
          </ol>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3 class="panel-title">最近借阅记录</h3>
          <el-button text type="primary" size="small" @click="$router.push('/borrows')">
            查看全部
          </el-button>
        </div>
        <div class="panel-body no-pad">
          <el-table :data="dash.recentBorrows || []" style="width: 100%">
            <el-table-column label="图书" min-width="180">
              <template #default="{ row }">
                <div class="book-cell">
                  <span class="book-cover" :style="{ background: coverColor(row.bookTitle) }">
                    {{ row.bookTitle.slice(0, 2) }}
                  </span>
                  <div>
                    <p class="t">{{ row.bookTitle }}</p>
                    <p class="s">{{ row.id }}</p>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="readerName" label="读者" width="90" />
            <el-table-column prop="borrowDate" label="借出日期" width="110" />
            <el-table-column label="状态" width="96">
              <template #default="{ row }">
                <span class="chip" :class="statusClass(row.status)">{{ row.status }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import TrendChart from '@/components/TrendChart.vue'
import { getDashboard } from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const loading = ref(true)
const dash = reactive({})

const today = new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })
const trend = computed(() => dash.trend || [])
const maxCategory = computed(() =>
  Math.max(...(dash.categoryStats || []).map((c) => c.count), 1)
)

const statCards = computed(() => {
  const s = dash.stats || {}
  return [
    { label: '馆藏总册数', value: s.totalCopies ?? 0, unit: ' 册', icon: 'Reading', bg: '#eef3ff', color: '#3b6ef6', delta: '3.2%', up: true },
    { label: '在借图书', value: s.borrowing ?? 0, unit: ' 本', icon: 'Tickets', bg: '#e7f8f5', color: '#0f9f8f', delta: '5.7%', up: true },
    { label: '注册读者', value: s.readerCount ?? 0, unit: ' 人', icon: 'User', bg: '#f3ecff', color: '#8b5cf6', delta: '2 人', up: true },
    { label: '逾期未还', value: s.overdue ?? 0, unit: ' 条', icon: 'Warning', bg: '#feeeee', color: '#ef4444', delta: '需跟进', up: false }
  ]
})

function barWidth(count) {
  return Math.round((count / maxCategory.value) * 100) + '%'
}

const opsCards = computed(() => {
  const c = dash.contentStats || {}
  return [
    { label: '已发布公告', value: c.articles ?? 0, unit: ' 篇', icon: 'Document', color: '#3b6ef6', bg: '#eef3ff', path: '/articles' },
    { label: '报名中活动', value: c.activities ?? 0, unit: ' 场', icon: 'Calendar', color: '#0f9f8f', bg: '#e7f8f5', path: '/activities' },
    { label: '待审核评论', value: c.pendingComments ?? 0, unit: ' 条', icon: 'ChatDotRound', color: '#f59e0b', bg: '#fff7e6', path: '/comments' },
    { label: '读者收藏', value: c.collects ?? 0, unit: ' 次', icon: 'Star', color: '#8b5cf6', bg: '#f3ecff', path: '/books' }
  ]
})

function statusClass(status) {
  if (status === '借阅中') return 'chip'
  if (status === '已逾期') return 'chip-danger'
  return 'chip-gray'
}

const palette = ['#3b6ef6', '#14b8a6', '#f59e0b', '#8b5cf6', '#ec4899', '#0ea5e9', '#f97316']
function coverColor(title) {
  let sum = 0
  for (const ch of title) sum += ch.charCodeAt(0)
  return palette[sum % palette.length]
}

async function loadData() {
  loading.value = true
  try {
    Object.assign(dash, await getDashboard())
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped>
.head-actions {
  display: flex;
  gap: 10px;
}

/* 指标卡 */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 16px;
  min-height: 110px;
}

.stat-card {
  position: relative;
  padding: 19px 20px 17px;
  background: linear-gradient(180deg, #ffffff 0%, #fcfdff 100%);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}

.stat-card::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 3px;
  background: linear-gradient(90deg, var(--card-accent), transparent 92%);
  opacity: 0.85;
}

.stat-card::after {
  content: '';
  position: absolute;
  right: -46px;
  top: -52px;
  width: 132px;
  height: 132px;
  border-radius: 50%;
  background: var(--card-soft);
  opacity: 0.55;
  pointer-events: none;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow);
  border-color: #dde5f5;
}

.sc-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  position: relative;
  z-index: 1;
}

.sc-icon {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.7);
}

.sc-trend {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11.5px;
  padding: 2px 7px;
  border-radius: 999px;
}

.sc-trend.up {
  color: #0f9f8f;
  background: var(--accent-soft);
}

.sc-trend.down {
  color: #c53030;
  background: var(--danger-soft);
}

.sc-value {
  position: relative;
  z-index: 1;
  margin-top: 15px;
  font-size: 27px;
  font-weight: 700;
  letter-spacing: -0.7px;
  color: #16233a;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.sc-value em {
  font-style: normal;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--text-3);
  margin-left: 3px;
}

.sc-label {
  position: relative;
  z-index: 1;
  font-size: 12.5px;
  color: var(--text-3);
  margin-top: 3px;
}

/* 图表 */
.chart-grid {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.legend {
  display: flex;
  gap: 14px;
  font-size: 12px;
  color: var(--text-3);
}

.legend span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.dot-blue {
  background: #3b6ef6;
}
.dot-teal {
  background: #14b8a6;
}

.cate-list li {
  margin-bottom: 14px;
}

.cate-list li:last-child {
  margin-bottom: 0;
}

.cl-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  margin-bottom: 6px;
}

.cl-name {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-2);
}

.cl-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.cl-num {
  color: var(--text-3);
  font-size: 11.5px;
}

.cl-bar {
  height: 6px;
  border-radius: 4px;
  background: #f1f4fa;
  overflow: hidden;
}

.cl-bar span {
  display: block;
  height: 100%;
  border-radius: 4px;
  transition: width 0.8s cubic-bezier(0.22, 0.68, 0.32, 1);
}

/* 底部 */
.bottom-grid {
  display: grid;
  grid-template-columns: 1fr 1.4fr;
  gap: 16px;
}

.no-pad {
  padding: 6px 10px 10px;
}

.rank-list li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px dashed var(--border);
}

.rank-list li:last-child {
  border-bottom: none;
}

.rank {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: #f1f4f9;
  color: var(--text-2);
  font-size: 11.5px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rank-1 {
  background: linear-gradient(140deg, #ffe6b0, #ffd27a);
  color: #8a5a00;
  box-shadow: 0 3px 8px rgba(245, 158, 11, 0.25);
}
.rank-2 {
  background: linear-gradient(140deg, #e8eef8, #d5deec);
  color: #5b6b85;
}
.rank-3 {
  background: linear-gradient(140deg, #fbe4d8, #f6cdb8);
  color: #a85a35;
}

.rank-info {
  flex: 1;
  min-width: 0;
}

.rk-title {
  font-size: 13px;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rk-sub {
  font-size: 11.5px;
  color: var(--text-3);
}

.rank-num {
  font-size: 13px;
  font-weight: 600;
  color: var(--primary);
}

/* ---------- 内容运营概览 ---------- */
.ops-panel {
  margin-top: 18px;
}

.ops-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.ops-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 11px;
  border: 1px solid var(--border);
  background: linear-gradient(180deg, #fff, #fcfdff);
  cursor: pointer;
  transition: all 0.22s ease;
  overflow: hidden;
}

.ops-card::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  height: 2px;
  width: 0;
  background: var(--ops);
  transition: width 0.28s ease;
}

.ops-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
  border-color: #dde5f5;
}

.ops-card:hover::after {
  width: 100%;
}

.ops-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  flex-shrink: 0;
}

.ops-value {
  font-size: 21px;
  font-weight: 700;
  color: #16233a;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.ops-value em {
  font-style: normal;
  font-size: 11.5px;
  font-weight: 500;
  color: var(--text-3);
  margin-left: 2px;
}

.ops-label {
  font-size: 12px;
  color: var(--text-3);
  margin-top: 2px;
}

.ops-arrow {
  margin-left: auto;
  color: #c3ccdd;
  font-size: 14px;
  transition: all 0.22s ease;
}

.ops-card:hover .ops-arrow {
  color: var(--ops);
  transform: translateX(3px);
}

@media (max-width: 1200px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .chart-grid,
  .bottom-grid {
    grid-template-columns: 1fr;
  }
  .ops-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .stat-grid {
    grid-template-columns: 1fr;
  }
  .head-actions {
    width: 100%;
  }
  .ops-grid {
    grid-template-columns: 1fr;
  }
}
</style>
