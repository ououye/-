<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">活动管理</h1>
        <p class="page-desc">
          共 {{ counts.all || 0 }} 场活动，报名中 {{ counts.ongoing || 0 }} 场、已结束 {{ counts.ended || 0 }} 场，累计报名
          {{ counts.joined || 0 }} 人次。
        </p>
      </div>
      <el-button v-if="userStore.isAdmin" type="primary" round @click="openCreate">
        <el-icon class="el-icon--left"><Plus /></el-icon>发布活动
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
        placeholder="搜索活动名称 / 地点"
        clearable
        style="width: 220px"
        @keyup.enter="handleSearch"
        @clear="handleSearch"
      >
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
    </div>

    <div v-loading="loading" class="act-grid">
      <article v-for="a in list" :key="a.id" class="act-card">
        <div class="act-cover" :style="coverStyle(a)">
          <span class="act-status">{{ a.status }}</span>
          <div class="cover-date">
            <b>{{ dayOf(a.startTime) }}</b>
            <i>{{ monthOf(a.startTime) }}</i>
          </div>
        </div>

        <div class="act-body">
          <h3 class="act-title">{{ a.title }}</h3>
          <p class="act-meta">
            <el-icon><Location /></el-icon>{{ a.place }}
          </p>
          <p class="act-meta">
            <el-icon><Clock /></el-icon>{{ a.startTime }} ~ {{ a.endTime }}
          </p>

          <div class="act-progress">
            <div class="ap-top">
              <span>报名进度</span>
              <b>{{ a.joined }} / {{ a.capacity }}</b>
            </div>
            <div class="ap-bar">
              <span :style="{ width: Math.min(100, (a.joined / a.capacity) * 100) + '%' }"></span>
            </div>
          </div>

          <div class="act-actions">
            <el-button size="small" @click="openDrawer(a)">
              <el-icon class="el-icon--left"><User /></el-icon>报名名单
            </el-button>
            <el-button v-if="userStore.isAdmin" size="small" text type="primary" @click="openEdit(a)">编辑</el-button>
            <el-button v-if="userStore.isAdmin" size="small" text type="danger" @click="handleDelete(a)">删除</el-button>
          </div>
        </div>
      </article>

      <el-empty
        v-if="!loading && !list.length"
        class="grid-empty"
        description="当前筛选下没有活动"
        :image-size="90"
      />
    </div>

    <div class="pager" v-if="total > query.pageSize">
      <span class="muted">共 {{ total }} 场活动</span>
      <el-pagination
        v-model:current-page="query.page"
        :page-size="query.pageSize"
        :total="total"
        layout="prev, pager, next"
        background
        @current-change="fetchList"
      />
    </div>

    <!-- 报名名单 -->
    <el-drawer v-model="drawerVisible" size="560px" :title="current?.title || '报名名单'">
      <div v-if="current" class="drawer-head">
        <p class="dh-meta">
          <el-icon><Location /></el-icon>{{ current.place }}
        </p>
        <p class="dh-meta">
          <el-icon><Clock /></el-icon>{{ current.startTime }} ~ {{ current.endTime }}
        </p>
        <div class="dh-stats">
          <span class="chip chip-plain chip-blue">名额 {{ current.capacity }}</span>
          <span class="chip chip-plain chip-green">已报名 {{ entries.length }}</span>
          <span class="chip chip-plain chip-gray">{{ current.status }}</span>
        </div>
      </div>

      <el-table v-loading="entryLoading" :data="entries" style="width: 100%">
        <el-table-column label="读者" min-width="150">
          <template #default="{ row }">
            <div class="book-cell">
              <span class="avatar-mini">{{ row.readerName.slice(0, 1) }}</span>
              <div>
                <p class="t">{{ row.readerName }}</p>
                <p class="s">{{ row.readerId }}</p>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="126" class-name="mono" />
        <el-table-column prop="joinTime" label="报名时间" width="146" />
        <el-table-column label="状态" width="92">
          <template #default="{ row }">
            <span class="chip" :class="row.status === '已签到' ? 'chip-green' : 'chip-blue'">{{ row.status }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="128" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="toggleCheckIn(row)">
              {{ row.status === '已签到' ? '取消签到' : '签到' }}
            </el-button>
            <el-button link type="danger" size="small" @click="removeEntry(row)">移除</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="还没有人报名这场活动" :image-size="80" />
        </template>
      </el-table>
    </el-drawer>

    <!-- 新增 / 编辑 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑活动' : '发布活动'" width="700px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="84px">
        <el-form-item label="活动名称" prop="title">
          <el-input v-model="form.title" placeholder="例如：考研数学答疑专场" maxlength="26" show-word-limit />
        </el-form-item>

        <el-form-item label="活动地点" prop="place">
          <el-input v-model="form.place" placeholder="例如：图书馆三楼研讨室" maxlength="26" />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="开始时间" prop="startTime">
              <el-date-picker
                v-model="form.startTime"
                type="datetime"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm"
                placeholder="选择开始时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间" prop="endTime">
              <el-date-picker
                v-model="form.endTime"
                type="datetime"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm"
                placeholder="选择结束时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="名额上限" prop="capacity">
              <el-input-number v-model="form.capacity" :min="1" :max="500" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="主题色">
              <div class="theme-row">
                <button
                  v-for="(t, idx) in themes"
                  :key="t.name"
                  type="button"
                  class="theme-dot"
                  :class="{ active: form.theme === idx }"
                  :style="{ background: `linear-gradient(135deg, ${t.from}, ${t.to})` }"
                  :title="t.name"
                  @click="form.theme = idx"
                ></button>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="活动简介">
          <el-input
            v-model="form.desc"
            type="textarea"
            :rows="3"
            maxlength="120"
            show-word-limit
            placeholder="写清楚活动内容、适合谁参加、需要带什么"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isEdit ? '保存修改' : '确认发布' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  getActivityEntries,
  updateEntryStatus,
  deleteEntry
} from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const themes = [
  { name: '科技蓝', from: '#3b6ef6', to: '#14b8a6' },
  { name: '暖橙', from: '#f97316', to: '#f59e0b' },
  { name: '紫夜', from: '#8b5cf6', to: '#6366f1' },
  { name: '青柠', from: '#0ea5e9', to: '#22c55e' }
]

const tabs = [
  { label: '全部', value: '全部', key: 'all' },
  { label: '报名中', value: '报名中', key: 'ongoing' },
  { label: '已结束', value: '已结束', key: 'ended' }
]

const list = ref([])
const total = ref(0)
const counts = ref({})
const loading = ref(true)

const drawerVisible = ref(false)
const current = ref(null)
const entries = ref([])
const entryLoading = ref(false)

const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const editingId = ref('')
const formRef = ref()

const query = reactive({ keyword: '', status: '全部', page: 1, pageSize: 6 })

const emptyForm = () => ({
  title: '',
  place: '',
  startTime: '',
  endTime: '',
  capacity: 30,
  theme: 0,
  desc: ''
})

const form = reactive(emptyForm())

const rules = {
  title: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
  place: [{ required: true, message: '请输入活动地点', trigger: 'blur' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

function coverStyle(a) {
  const t = themes[Number(a.theme) % themes.length] || themes[0]
  return { background: `linear-gradient(135deg, ${t.from} 0%, ${t.to} 100%)` }
}

function dayOf(str) {
  return (str || '').slice(8, 10) || '--'
}

function monthOf(str) {
  return (str || '').slice(5, 7) ? `${str.slice(5, 7)} 月` : ''
}

async function fetchList() {
  loading.value = true
  try {
    const res = await getActivities({
      keyword: query.keyword,
      status: query.status,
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

function handleSearch() {
  query.page = 1
  fetchList()
}

function switchTab(value) {
  query.status = value
  query.page = 1
  fetchList()
}

async function openDrawer(a) {
  current.value = a
  drawerVisible.value = true
  await fetchEntries(a.id)
}

async function fetchEntries(id) {
  entryLoading.value = true
  try {
    const res = await getActivityEntries(id)
    entries.value = res.list || []
    current.value = res.activity || current.value
  } finally {
    entryLoading.value = false
  }
}

async function toggleCheckIn(row) {
  const next = row.status === '已签到' ? '已报名' : '已签到'
  await updateEntryStatus(row.id, next)
  ElMessage.success(`已标记为${next}`)
  fetchEntries(current.value.id)
}

async function removeEntry(row) {
  try {
    await ElMessageBox.confirm(`确定移除「${row.readerName}」的报名吗？`, '移除报名', {
      type: 'warning',
      confirmButtonText: '确认移除',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  await deleteEntry(row.id)
  ElMessage.success('已移除')
  fetchEntries(current.value.id)
  fetchList()
}

function openCreate() {
  isEdit.value = false
  editingId.value = ''
  Object.assign(form, emptyForm())
  dialogVisible.value = true
}

function openEdit(a) {
  isEdit.value = true
  editingId.value = a.id
  Object.assign(form, {
    title: a.title,
    place: a.place,
    startTime: a.startTime,
    endTime: a.endTime,
    capacity: a.capacity,
    theme: a.theme,
    desc: a.desc
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  if (form.endTime <= form.startTime) {
    ElMessage.warning('结束时间必须晚于开始时间')
    return
  }
  submitting.value = true
  try {
    if (isEdit.value) {
      await updateActivity(editingId.value, { ...form })
      ElMessage.success('活动已更新')
    } else {
      await createActivity({ ...form })
      ElMessage.success('活动已发布')
    }
    dialogVisible.value = false
    fetchList()
  } finally {
    submitting.value = false
  }
}

async function handleDelete(a) {
  try {
    await ElMessageBox.confirm(`确定删除活动「${a.title}」吗？`, '删除确认', {
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  await deleteActivity(a.id)
  ElMessage.success('已删除')
  fetchList()
}

onMounted(fetchList)
</script>

<style scoped>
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

.act-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  min-height: 200px;
}

.act-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: all 0.25s ease;
}

.act-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow);
  border-color: #dde5f5;
}

.act-cover {
  position: relative;
  height: 96px;
  padding: 14px 16px;
  color: #fff;
  overflow: hidden;
}

.act-cover::after {
  content: '';
  position: absolute;
  width: 160px;
  height: 160px;
  right: -50px;
  top: -70px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
}

.act-status {
  position: absolute;
  right: 12px;
  top: 12px;
  z-index: 1;
  font-size: 10.5px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.24);
  backdrop-filter: blur(4px);
}

.cover-date {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.cover-date b {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.cover-date i {
  font-style: normal;
  font-size: 11px;
  opacity: 0.9;
  margin-top: 2px;
}

.act-body {
  padding: 15px 17px 14px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.act-title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.2px;
  margin-bottom: 8px;
}

.act-meta {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--text-3);
  margin-bottom: 4px;
}

.act-meta .el-icon {
  font-size: 13px;
}

.act-progress {
  margin: 12px 0 12px;
}

.ap-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--text-3);
  margin-bottom: 5px;
}

.ap-top b {
  color: var(--primary);
  font-variant-numeric: tabular-nums;
}

.ap-bar {
  height: 5px;
  border-radius: 4px;
  background: #f1f4fa;
  overflow: hidden;
}

.ap-bar span {
  display: block;
  height: 100%;
  border-radius: 4px;
  background: linear-gradient(90deg, #4b7bfb, #14b8a6);
  transition: width 0.7s ease;
}

.act-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px dashed var(--border);
}

.grid-empty {
  grid-column: 1 / -1;
  background: #fff;
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius);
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

/* 抽屉 */
.drawer-head {
  padding: 14px 16px;
  border-radius: 12px;
  background: #f8fafd;
  border: 1px solid #edf1f8;
  margin-bottom: 16px;
}

.dh-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--text-2);
  margin-bottom: 4px;
}

.dh-stats {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 10px;
}

.avatar-mini {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  background: linear-gradient(140deg, #4b7bfb, #14b8a6);
}

/* 弹窗主题色 */
.theme-row {
  display: flex;
  gap: 10px;
}

.theme-dot {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  border: 2px solid transparent;
  cursor: pointer;
  box-shadow: 0 3px 8px rgba(22, 40, 76, 0.16);
  transition: all 0.2s ease;
}

.theme-dot.active {
  border-color: #16233a;
  transform: scale(1.08);
}

@media (max-width: 1280px) {
  .act-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .act-grid {
    grid-template-columns: 1fr;
  }
}
</style>
