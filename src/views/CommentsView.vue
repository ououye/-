<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">评论审核</h1>
        <p class="page-desc">
          共 {{ counts.all || 0 }} 条评论，待审核 {{ counts.pending || 0 }} 条；已通过评论平均
          <b class="score">{{ avgRating || '—' }}</b> 分。
        </p>
      </div>
      <el-button round @click="fetchList">
        <el-icon class="el-icon--left"><Refresh /></el-icon>刷新
      </el-button>
    </div>

    <div class="tabs-row">
      <button
        v-for="t in tabs"
        :key="t.value"
        type="button"
        class="tab-btn"
        :class="{ active: query.status === t.value }"
        @click="switchTab(t.value)"
      >
        {{ t.label }}
        <span class="tab-count">{{ counts[t.key] ?? 0 }}</span>
      </button>
      <span class="spacer"></span>
      <el-input
        v-model="query.keyword"
        placeholder="搜索书名 / 读者 / 评论内容"
        clearable
        style="width: 250px"
        @keyup.enter="handleSearch"
        @clear="handleSearch"
      >
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="query.rating" style="width: 118px" @change="handleSearch">
        <el-option label="全部评分" value="全部" />
        <el-option v-for="n in 5" :key="n" :label="`${n} 星`" :value="n" />
      </el-select>
    </div>

    <div v-loading="loading" class="cmt-list">
      <article v-for="c in list" :key="c.id" class="cmt-card" :class="`is-${statusKey(c.status)}`">
        <header class="cmt-head">
          <span class="avatar-mini">{{ c.readerName.slice(0, 1) }}</span>
          <div class="cmt-who">
            <p class="who-row">
              <b>{{ c.readerName }}</b>
              <span class="muted">评《{{ c.bookTitle }}》</span>
            </p>
            <p class="cmt-time">{{ c.createTime }} · {{ c.readerId }}</p>
          </div>
          <span class="chip chip-plain" :class="statusClass(c.status)">{{ c.status }}</span>
        </header>

        <div class="cmt-body">
          <el-rate :model-value="c.rating" disabled size="small" />
          <p class="cmt-text">{{ c.content }}</p>
        </div>

        <footer class="cmt-foot">
          <span class="mono muted">{{ c.id }}</span>
          <span class="spacer"></span>
          <el-button
            v-if="c.status !== '已通过'"
            size="small"
            type="primary"
            plain
            @click="audit(c, '已通过')"
          >
            <el-icon class="el-icon--left"><Select /></el-icon>通过
          </el-button>
          <el-button
            v-if="c.status !== '已驳回'"
            size="small"
            plain
            @click="audit(c, '已驳回')"
          >
            <el-icon class="el-icon--left"><CloseBold /></el-icon>驳回
          </el-button>
          <el-button size="small" text type="danger" @click="handleDelete(c)">删除</el-button>
        </footer>
      </article>

      <el-empty v-if="!loading && !list.length" class="grid-empty" :description="'当前筛选下没有评论'" :image-size="90" />
    </div>

    <div class="pager" v-if="total > query.pageSize">
      <span class="muted">共 {{ total }} 条</span>
      <el-pagination
        v-model:current-page="query.page"
        :page-size="query.pageSize"
        :total="total"
        layout="prev, pager, next"
        background
        @current-change="fetchList"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getComments, auditComment, deleteComment } from '@/api'

const tabs = [
  { label: '全部', value: '全部', key: 'all' },
  { label: '待审核', value: '待审核', key: 'pending' },
  { label: '已通过', value: '已通过', key: 'approved' },
  { label: '已驳回', value: '已驳回', key: 'rejected' }
]

const list = ref([])
const total = ref(0)
const counts = ref({})
const avgRating = ref(0)
const loading = ref(true)

const query = reactive({ keyword: '', status: '全部', rating: '全部', page: 1, pageSize: 6 })

function statusKey(s) {
  if (s === '待审核') return 'pending'
  if (s === '已驳回') return 'rejected'
  return 'approved'
}

function statusClass(s) {
  if (s === '待审核') return 'chip-warn'
  if (s === '已驳回') return 'chip-danger'
  return 'chip-green'
}

async function fetchList() {
  loading.value = true
  try {
    const res = await getComments({
      keyword: query.keyword,
      status: query.status,
      rating: query.rating,
      page: query.page,
      pageSize: query.pageSize
    })
    list.value = res.list || []
    total.value = res.total || 0
    counts.value = res.counts || {}
    avgRating.value = res.avgRating || 0
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  fetchList()
}

function switchTab(value) {
  query.status = value
  query.page = 1
  fetchList()
}

async function audit(row, status) {
  await auditComment(row.id, status)
  ElMessage.success(status === '已通过' ? '已通过，读者端可见' : '已驳回，读者端不再展示')
  if (list.value.length === 1 && query.page > 1 && query.status !== '全部') query.page -= 1
  fetchList()
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除「${row.readerName}」对《${row.bookTitle}》的评论吗？`, '删除确认', {
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  await deleteComment(row.id)
  ElMessage.success('已删除')
  if (list.value.length === 1 && query.page > 1) query.page -= 1
  fetchList()
}

onMounted(fetchList)
</script>

<style scoped>
.score {
  color: var(--primary);
  font-variant-numeric: tabular-nums;
}

.tabs-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

.tabs-row .spacer {
  flex: 1;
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

.cmt-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 160px;
}

.cmt-card {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  padding: 16px 18px 14px;
  transition: all 0.22s ease;
}

.cmt-card:hover {
  box-shadow: var(--shadow);
  border-color: #dde5f5;
}

.cmt-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 16px;
  bottom: 16px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: #f59e0b;
}

.cmt-card.is-approved::before {
  background: #14b8a6;
}

.cmt-card.is-rejected::before {
  background: #ef4444;
}

.cmt-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar-mini {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  background: linear-gradient(140deg, #4b7bfb, #14b8a6);
  box-shadow: 0 3px 9px rgba(59, 110, 246, 0.24);
}

.cmt-who {
  flex: 1;
  min-width: 0;
}

.who-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}

.who-row b {
  font-size: 13.5px;
  font-weight: 600;
}

.who-row span {
  font-size: 12.5px;
}

.cmt-time {
  font-size: 11.5px;
  color: var(--text-3);
  margin-top: 1px;
}

.cmt-body {
  padding: 10px 0 6px 42px;
}

.cmt-text {
  font-size: 13.5px;
  color: var(--text-2);
  line-height: 1.75;
  margin-top: 6px;
}

.cmt-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 42px;
  border-top: 1px dashed var(--border);
  padding-top: 10px;
  margin-top: 4px;
}

.cmt-foot .spacer {
  flex: 1;
}

:deep(.el-rate) {
  --el-rate-icon-margin: 2px;
  height: 18px;
}

:deep(.el-rate__icon) {
  font-size: 15px;
}

.pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 18px;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12.5px;
}

.grid-empty {
  background: #fff;
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius);
}

@media (max-width: 700px) {
  .cmt-body,
  .cmt-foot {
    padding-left: 0;
  }
}
</style>
