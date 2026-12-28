<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">{{ pageTitle }}</h1>
        <p class="page-desc">
          {{ reader ? `${reader.name} · ${reader.studentNo} · ${reader.college}` : '当前账号未绑定读者信息' }}
        </p>
      </div>
      <el-button round @click="loadData">
        <el-icon class="el-icon--left"><Refresh /></el-icon>刷新
      </el-button>
    </div>

    <div class="tabs-row">
      <button
        v-for="t in tabs"
        :key="t.value"
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === t.value }"
        @click="activeTab = t.value"
      >
        {{ t.label }}
        <span class="tab-count">{{ t.count }}</span>
      </button>
    </div>

    <!-- 我的借阅 -->
    <template v-if="activeTab === 'borrow'">
      <div class="stat-row">
        <div class="mini-stat">
          <span class="ms-label">在借</span>
          <b class="ms-num">{{ counts.borrowing || 0 }}</b>
        </div>
        <div class="mini-stat">
          <span class="ms-label">已逾期</span>
          <b class="ms-num danger">{{ counts.overdue || 0 }}</b>
        </div>
        <div class="mini-stat">
          <span class="ms-label">已归还</span>
          <b class="ms-num">{{ counts.returned || 0 }}</b>
        </div>
        <div class="mini-stat">
          <span class="ms-label">可借上限</span>
          <b class="ms-num">5 册</b>
        </div>
      </div>

      <section v-loading="loading" class="panel">
        <div class="panel-body">
          <h3 class="panel-title">借阅记录</h3>

          <el-table v-if="list.length" :data="list" style="width: 100%" :row-class-name="rowClass">
            <el-table-column label="图书" min-width="230">
              <template #default="{ row }">
                <div class="book-cell">
                  <span class="book-cover" :style="{ background: coverColor(row.bookTitle) }">
                    {{ row.bookTitle.slice(0, 2) }}
                  </span>
                  <div>
                    <p class="t">{{ row.bookTitle }}</p>
                    <p class="s">{{ row.bookId }}</p>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column prop="borrowDate" label="借出日期" width="116" />
            <el-table-column label="应还日期" width="150">
              <template #default="{ row }">
                <span :class="{ late: row.status === '已逾期' }">{{ row.dueDate }}</span>
                <span v-if="row.status === '已逾期'" class="chip chip-danger" style="margin-left: 6px">逾期</span>
              </template>
            </el-table-column>
            <el-table-column label="剩余天数" width="110">
              <template #default="{ row }">
                <span v-if="row.status === '已归还'" class="muted">—</span>
                <span v-else :class="{ late: remainDays(row.dueDate) < 0 }">
                  {{
                    remainDays(row.dueDate) < 0
                      ? `超期 ${-remainDays(row.dueDate)} 天`
                      : `${remainDays(row.dueDate)} 天`
                  }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="96">
              <template #default="{ row }">
                <span class="chip" :class="statusClass(row.status)">{{ row.status }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="row.status !== '已归还'"
                  link
                  type="primary"
                  size="small"
                  @click="handleRenew(row)"
                >
                  续借 30 天
                </el-button>
                <span v-else class="muted" style="font-size: 12px">{{ row.returnDate }} 已还</span>
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-else-if="!loading" description="还没有借阅记录，去图书管理挑一本吧">
            <el-button type="primary" round @click="$router.push('/books')">去看书</el-button>
          </el-empty>
        </div>
      </section>

      <section class="panel">
        <div class="panel-body">
          <h3 class="panel-title">借阅须知</h3>
          <ul class="tips">
            <li>每位读者同时最多可借 5 册，单册借期 30 天。</li>
            <li>到期前可续借一次，续借后应还日期顺延 30 天。</li>
            <li>逾期未归还期间将暂停新的借阅权限，请尽快归还。</li>
            <li>图书遗失或损坏，按定价的 2 倍赔偿。</li>
          </ul>
        </div>
      </section>
    </template>

    <!-- 我的收藏 -->
    <section v-else-if="activeTab === 'collect'" v-loading="collectLoading" class="panel">
      <div class="panel-body">
        <h3 class="panel-title">
          收藏的书
          <span class="muted" style="font-weight: 400; font-size: 12px">共 {{ collects.length }} 本</span>
        </h3>

        <div v-if="collects.length" class="shelf">
          <article v-for="c in collects" :key="c.id" class="shelf-card">
            <span class="book-cover big" :style="{ background: coverColor(c.bookTitle) }">
              {{ c.bookTitle.slice(0, 2) }}
            </span>
            <div class="shelf-info">
              <p class="shelf-title">{{ c.bookTitle }}</p>
              <p class="muted small">{{ c.author }}</p>
              <div class="shelf-tags">
                <span class="chip chip-plain chip-gray">{{ c.category }}</span>
                <span class="chip chip-plain" :class="c.status === '在架' ? 'chip-green' : 'chip-gray'">
                  {{ c.status }} · 在库 {{ c.stock }}
                </span>
              </div>
              <p class="muted small">收藏于 {{ c.collectTime }}</p>
            </div>
            <div class="shelf-actions">
              <el-button size="small" round @click="$router.push({ path: '/books', query: { keyword: c.bookTitle } })">
                去借阅
              </el-button>
              <el-button size="small" text type="danger" @click="removeCollect(c)">取消收藏</el-button>
            </div>
          </article>
        </div>

        <el-empty v-else-if="!collectLoading" description="还没有收藏的书，图书详情页点个心吧">
          <el-button type="primary" round @click="$router.push('/books')">去逛逛</el-button>
        </el-empty>
      </div>
    </section>

    <!-- 我的活动 -->
    <section v-else v-loading="activityLoading" class="panel">
      <div class="panel-body">
        <h3 class="panel-title">
          我报名的活动
          <span class="muted" style="font-weight: 400; font-size: 12px">共 {{ activities.length }} 场</span>
        </h3>

        <div v-if="activities.length" class="timeline">
          <article v-for="a in activities" :key="a.id" class="tl-item">
            <span class="tl-dot" :class="a.activityStatus === '报名中' ? 'on' : ''"></span>
            <div class="tl-body">
              <p class="tl-title">
                {{ a.activityTitle }}
                <span class="chip chip-plain" :class="a.activityStatus === '报名中' ? 'chip-blue' : 'chip-gray'">
                  {{ a.activityStatus }}
                </span>
              </p>
              <p class="muted small">
                {{ a.place }} · {{ a.startTime }} ~ {{ a.endTime }}
              </p>
              <p class="muted small">
                报名时间 {{ a.joinTime }} · 签到状态
                <b :style="{ color: a.status === '已签到' ? '#0f8a7c' : '#8b95a7' }">{{ a.status }}</b>
              </p>
            </div>
          </article>
        </div>

        <el-empty v-else-if="!activityLoading" description="还没有报名任何活动，去活动管理看看近期安排">
          <el-button type="primary" round @click="$router.push('/activities')">看活动</el-button>
        </el-empty>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyBorrows, renewBorrow, getMyCollects, getMyActivities, deleteCollect } from '@/api'

const list = ref([])
const counts = ref({})
const reader = ref(null)
const loading = ref(true)

const activeTab = ref('borrow')
const collects = ref([])
const collectLoading = ref(false)
const activities = ref([])
const activityLoading = ref(false)

const tabs = computed(() => [
  { label: '我的借阅', value: 'borrow', count: list.value.length },
  { label: '我的收藏', value: 'collect', count: collects.value.length },
  { label: '我的活动', value: 'activity', count: activities.value.length }
])

const pageTitle = computed(() => {
  const map = { borrow: '我的借阅', collect: '我的收藏', activity: '我的活动' }
  return map[activeTab.value] || '我的借阅'
})

const palette = ['#3b6ef6', '#14b8a6', '#f59e0b', '#8b5cf6', '#ec4899', '#0ea5e9', '#f97316']
function coverColor(title = '') {
  let sum = 0
  for (const ch of title) sum += ch.charCodeAt(0)
  return palette[sum % palette.length]
}

function statusClass(status) {
  if (status === '借阅中') return 'chip'
  if (status === '已逾期') return 'chip-danger'
  return 'chip-gray'
}

function rowClass({ row }) {
  return row.status === '已逾期' ? 'row-overdue' : ''
}

function remainDays(due) {
  const d1 = new Date(`${due}T00:00:00`)
  const d2 = new Date()
  d2.setHours(0, 0, 0, 0)
  return Math.round((d1 - d2) / 86400000)
}

async function loadBorrows() {
  loading.value = true
  try {
    const res = await getMyBorrows()
    list.value = res.list || []
    counts.value = res.counts || {}
    reader.value = res.reader
  } finally {
    loading.value = false
  }
}

async function loadCollects() {
  collectLoading.value = true
  try {
    const res = await getMyCollects()
    collects.value = res.list || []
  } finally {
    collectLoading.value = false
  }
}

async function loadActivities() {
  activityLoading.value = true
  try {
    const res = await getMyActivities()
    activities.value = res.list || []
  } finally {
    activityLoading.value = false
  }
}

function loadData() {
  loadBorrows()
  loadCollects()
  loadActivities()
}

async function handleRenew(row) {
  try {
    await ElMessageBox.confirm(`《${row.bookTitle}》续借后应还日期顺延 30 天，是否继续？`, '续借确认', {
      type: 'info',
      confirmButtonText: '确认续借',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  const record = await renewBorrow(row.id)
  ElMessage.success(`续借成功，新的应还日期：${record.dueDate}`)
  loadBorrows()
}

async function removeCollect(c) {
  try {
    await ElMessageBox.confirm(`确定取消收藏《${c.bookTitle}》吗？`, '取消收藏', {
      type: 'info',
      confirmButtonText: '确认取消',
      cancelButtonText: '保留'
    })
  } catch {
    return
  }
  await deleteCollect(c.id)
  ElMessage.success('已取消收藏')
  loadCollects()
}

onMounted(loadData)
</script>

<style scoped>
.tabs-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: #fff;
  color: var(--text-2);
  font-size: 13.5px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.tab-btn:hover {
  border-color: #c9d8fd;
  color: var(--primary);
}

.tab-btn.active {
  background: var(--primary-soft);
  border-color: #c9d8fd;
  color: var(--primary);
  font-weight: 600;
}

.tab-count {
  font-size: 11.5px;
  padding: 0 6px;
  border-radius: 999px;
  background: #f1f4f9;
  color: var(--text-2);
}

.tab-btn.active .tab-count {
  background: #fff;
  color: var(--primary);
}

.stat-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 18px;
}

.mini-stat {
  position: relative;
  background: linear-gradient(180deg, #ffffff 0%, #fcfdff 100%);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 16px 18px;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}

.mini-stat::before {
  content: '';
  position: absolute;
  left: 0;
  top: 14px;
  bottom: 14px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: #3b6ef6;
  opacity: 0.85;
}

.mini-stat:nth-child(2)::before {
  background: #ef4444;
}

.mini-stat:nth-child(3)::before {
  background: #14b8a6;
}

.mini-stat:nth-child(4)::before {
  background: #8b5cf6;
}

.mini-stat:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow);
}

.ms-label {
  font-size: 12.5px;
  color: var(--text-3);
}

.ms-num {
  display: block;
  margin-top: 6px;
  font-size: 25px;
  font-weight: 700;
  color: #16233a;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.ms-num.danger {
  color: var(--danger);
}

.late {
  color: var(--danger);
  font-weight: 600;
}

.tips {
  margin: 12px 0 0;
  padding: 0;
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.7;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 22px;
}

.tips li {
  position: relative;
  padding: 10px 14px 10px 36px;
  background: #f8fafd;
  border: 1px solid #edf1f8;
  border-radius: 10px;
}

.tips li::before {
  content: '✓';
  position: absolute;
  left: 12px;
  top: 10px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: #0f8a7c;
  font-size: 10px;
  line-height: 16px;
  text-align: center;
  font-weight: 700;
}

/* ---------- 收藏书架 ---------- */
.shelf {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 4px;
}

.shelf-card {
  display: flex;
  gap: 14px;
  padding: 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: linear-gradient(180deg, #ffffff, #fcfdff);
  transition: all 0.22s ease;
}

.shelf-card:hover {
  border-color: #dde5f5;
  box-shadow: var(--shadow);
  transform: translateY(-2px);
}

.book-cover.big {
  width: 54px;
  height: 74px;
  font-size: 14px;
  border-radius: 8px;
}

.shelf-info {
  flex: 1;
  min-width: 0;
}

.shelf-title {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.2px;
  margin-bottom: 2px;
}

.small {
  font-size: 11.5px;
}

.shelf-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin: 7px 0 6px;
}

.shelf-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
  justify-content: center;
  flex-shrink: 0;
}

/* ---------- 活动时间线 ---------- */
.timeline {
  position: relative;
  margin-top: 6px;
  padding-left: 20px;
  border-left: 1px dashed #dce4f2;
}

.tl-item {
  position: relative;
  padding: 12px 14px;
  margin-bottom: 12px;
  background: #fbfcff;
  border: 1px solid #eef2fa;
  border-radius: 10px;
}

.tl-dot {
  position: absolute;
  left: -26px;
  top: 20px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #c9d3e4;
  box-shadow: 0 0 0 3px #fff;
}

.tl-dot.on {
  background: var(--primary);
  box-shadow: 0 0 0 3px #e8efff;
}

.tl-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
  flex-wrap: wrap;
}

:deep(.row-overdue) {
  background: #fff8f8;
}

@media (max-width: 1080px) {
  .shelf {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .stat-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .tips {
    grid-template-columns: 1fr;
  }
}
</style>
