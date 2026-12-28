<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">借阅管理</h1>
        <p class="page-desc">借出自动扣减库存，归还原位回补；逾期记录每天自动标记。</p>
      </div>
      <el-button type="primary" round @click="openBorrow">
        <el-icon class="el-icon--left"><Plus /></el-icon>办理借阅
      </el-button>
    </div>

    <!-- 状态切换 -->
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
    </div>

    <section class="panel">
      <div class="panel-body">
        <div class="toolbar">
          <el-input
            v-model="query.keyword"
            placeholder="搜索书名 / 读者 / 记录号"
            clearable
            style="width: 260px"
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <span class="spacer"></span>
          <span class="muted" style="font-size: 12.5px">
            应还日期早于今天即视为逾期，可在操作列办理归还或续借 30 天
          </span>
        </div>

        <el-table
          v-loading="loading"
          :data="list"
          style="width: 100%"
          :row-class-name="rowClass"
        >
          <el-table-column prop="id" label="记录号" width="140" class-name="mono" />

          <el-table-column label="图书" min-width="200">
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

          <el-table-column label="读者" width="130">
            <template #default="{ row }">
              <p>{{ row.readerName }}</p>
              <p class="muted" style="font-size: 11.5px">{{ row.readerId }}</p>
            </template>
          </el-table-column>

          <el-table-column prop="borrowDate" label="借出日期" width="112" />
          <el-table-column label="应还日期" width="132">
            <template #default="{ row }">
              <span :class="{ 'overdue-text': row.status === '已逾期' }">{{ row.dueDate }}</span>
            </template>
          </el-table-column>
          <el-table-column label="归还日期" width="112">
            <template #default="{ row }">
              {{ row.returnDate || '—' }}
            </template>
          </el-table-column>

          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <span class="chip" :class="statusClass(row.status)">{{ row.status }}</span>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="140" fixed="right">
            <template #default="{ row }">
              <template v-if="row.status !== '已归还'">
                <el-button link type="primary" size="small" @click="handleReturn(row)">归还</el-button>
                <el-button link type="primary" size="small" @click="handleRenew(row)">续借</el-button>
              </template>
              <span v-else class="muted" style="font-size: 12px">已完成</span>
            </template>
          </el-table-column>

          <template #empty>
            <el-empty description="当前筛选下没有借阅记录" :image-size="86" />
          </template>
        </el-table>

        <div class="pager">
          <span class="muted">共 {{ total }} 条记录</span>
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
    </section>

    <!-- 借阅弹窗 -->
    <el-dialog v-model="dialogVisible" title="办理借阅" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="选择图书" prop="bookId">
          <el-select
            v-model="form.bookId"
            filterable
            placeholder="输入书名或作者搜索"
            style="width: 100%"
          >
            <el-option
              v-for="b in bookOptions"
              :key="b.id"
              :label="`${b.title}（库存 ${b.stock}）`"
              :value="b.id"
              :disabled="b.stock <= 0 || b.status === '下架'"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="选择读者" prop="readerId">
          <el-select v-model="form.readerId" filterable placeholder="输入姓名或学号搜索" style="width: 100%">
            <el-option
              v-for="r in readerOptions"
              :key="r.id"
              :label="`${r.name}（${r.studentNo}）`"
              :value="r.id"
              :disabled="r.status === '冻结'"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="借阅期限">
          <el-input value="30 天（到期可续借一次）" disabled />
        </el-form-item>

        <el-alert
          type="info"
          :closable="false"
          show-icon
          title="借阅规则"
          description="库存为 0 或已下架的图书不可借出；读者账号冻结时无法办理借阅。"
        />
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleBorrowSubmit">确认借出</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getBorrows, createBorrow, returnBook, renewBorrow, getBooks, getReaders } from '@/api'

const list = ref([])
const total = ref(0)
const loading = ref(true)
const counts = ref({})

const tabs = [
  { label: '全部', value: '全部', key: 'all' },
  { label: '借阅中', value: '借阅中', key: 'borrowing' },
  { label: '已逾期', value: '已逾期', key: 'overdue' },
  { label: '已归还', value: '已归还', key: 'returned' }
]

const query = reactive({ status: '全部', keyword: '', page: 1, pageSize: 8 })

const dialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref()
const bookOptions = ref([])
const readerOptions = ref([])
const form = reactive({ bookId: '', readerId: '' })

const rules = {
  bookId: [{ required: true, message: '请选择图书', trigger: 'change' }],
  readerId: [{ required: true, message: '请选择读者', trigger: 'change' }]
}

const palette = ['#3b6ef6', '#14b8a6', '#f59e0b', '#8b5cf6', '#ec4899', '#0ea5e9', '#f97316']
function coverColor(title) {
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

async function fetchList() {
  loading.value = true
  try {
    const res = await getBorrows({
      status: query.status,
      keyword: query.keyword,
      page: query.page,
      pageSize: query.pageSize
    })
    list.value = res.list || []
    total.value = res.total || 0
    counts.value = res.counts || {}
  } finally {
    loading.value = false
  }
}

function switchTab(value) {
  query.status = value
  query.page = 1
  fetchList()
}

function handleSearch() {
  query.page = 1
  fetchList()
}

async function openBorrow() {
  dialogVisible.value = true
  form.bookId = ''
  form.readerId = ''
  const [bookRes, readerRes] = await Promise.all([
    getBooks({ page: 1, pageSize: 100 }),
    getReaders({ page: 1, pageSize: 100 })
  ])
  bookOptions.value = bookRes.list || []
  readerOptions.value = readerRes.list || []
}

async function handleBorrowSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  submitting.value = true
  try {
    const record = await createBorrow({ ...form })
    ElMessage.success(`借出成功，应还日期 ${record.dueDate}`)
    dialogVisible.value = false
    switchTab('借阅中')
  } finally {
    submitting.value = false
  }
}

async function handleReturn(row) {
  try {
    await ElMessageBox.confirm(
      `确认办理《${row.bookTitle}》的归还吗？库存将自动 +1。`,
      '归还确认',
      { type: 'info', confirmButtonText: '确认归还', cancelButtonText: '取消' }
    )
  } catch {
    return
  }
  await returnBook(row.id)
  ElMessage.success('归还成功，库存已回补')
  fetchList()
}

async function handleRenew(row) {
  try {
    await ElMessageBox.confirm(`续借后应还日期将顺延 30 天，是否继续？`, '续借确认', {
      type: 'info',
      confirmButtonText: '确认续借',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  const record = await renewBorrow(row.id)
  ElMessage.success(`续借成功，新应还日期 ${record.dueDate}`)
  fetchList()
}

onMounted(fetchList)
</script>

<style scoped>
.tabs-row {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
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

.overdue-text {
  color: var(--danger);
  font-weight: 600;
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

:deep(.row-overdue) {
  background: #fff8f8;
}

:deep(.row-overdue:hover > td) {
  background: #fff1f1 !important;
}
</style>
