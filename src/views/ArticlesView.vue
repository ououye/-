<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">公告管理</h1>
        <p class="page-desc">
          共 {{ counts.all || 0 }} 篇，已发布 {{ counts.published || 0 }} 篇、草稿 {{ counts.draft || 0 }} 篇，置顶
          {{ counts.top || 0 }} 篇。
        </p>
      </div>
      <el-button v-if="userStore.isAdmin" type="primary" round @click="openCreate">
        <el-icon class="el-icon--left"><Plus /></el-icon>写公告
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
    </div>

    <section class="panel">
      <div class="panel-body">
        <div class="toolbar">
          <el-input
            v-model="query.keyword"
            placeholder="搜索标题 / 正文关键词"
            clearable
            style="width: 240px"
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>

          <el-select v-model="query.category" style="width: 140px" @change="handleSearch">
            <el-option label="全部分类" value="全部" />
            <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
          </el-select>

          <el-button type="primary" @click="handleSearch">查询</el-button>
          <span class="spacer"></span>
          <span class="muted" style="font-size: 12.5px">置顶公告会固定排在最前，草稿仅管理员可见</span>
        </div>

        <el-table v-loading="loading" :data="list" style="width: 100%">
          <el-table-column label="标题" min-width="280">
            <template #default="{ row }">
              <div class="art-cell">
                <span v-if="row.top" class="top-flag">置顶</span>
                <div>
                  <p class="t">{{ row.title }}</p>
                  <p class="s">{{ row.content }}</p>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="category" label="分类" width="112">
            <template #default="{ row }">
              <span class="chip chip-plain" :class="cateClass(row.category)">{{ row.category }}</span>
            </template>
          </el-table-column>

          <el-table-column prop="author" label="发布人" width="96" />

          <el-table-column prop="publishDate" label="发布日期" width="118" class-name="mono" />

          <el-table-column label="浏览" width="88" align="center">
            <template #default="{ row }">
              <span class="views">{{ row.views }}</span>
            </template>
          </el-table-column>

          <el-table-column label="状态" width="96">
            <template #default="{ row }">
              <span class="chip" :class="row.status === '已发布' ? 'chip-green' : 'chip-gray'">{{ row.status }}</span>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="236" fixed="right">
            <template #default="{ row }">
              <template v-if="userStore.isAdmin">
                <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
                <el-button link type="primary" size="small" @click="toggleTop(row)">
                  {{ row.top ? '取消置顶' : '置顶' }}
                </el-button>
                <el-button link type="primary" size="small" @click="toggleStatus(row)">
                  {{ row.status === '已发布' ? '转草稿' : '发布' }}
                </el-button>
                <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
              </template>
              <span v-else class="muted" style="font-size: 12px">只读</span>
            </template>
          </el-table-column>

          <template #empty>
            <el-empty description="没有符合条件的公告" :image-size="86" />
          </template>
        </el-table>

        <div class="pager">
          <span class="muted">共 {{ total }} 篇</span>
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

    <!-- 新增 / 编辑 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑公告' : '写公告'" width="720px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="76px">
        <el-row :gutter="16">
          <el-col :span="16">
            <el-form-item label="标题" prop="title">
              <el-input v-model="form.title" placeholder="例如：寒假开放时间调整通知" maxlength="40" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="分类" prop="category">
              <el-select v-model="form.category" style="width: 100%">
                <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="正文" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="8"
            maxlength="300"
            show-word-limit
            placeholder="写清楚时间、地点、影响范围，方便读者快速理解"
          />
        </el-form-item>

        <el-form-item label="发布设置">
          <div class="setting-row">
            <el-checkbox v-model="form.top">置顶到列表最前</el-checkbox>
            <el-radio-group v-model="form.status">
              <el-radio value="已发布">立即发布</el-radio>
              <el-radio value="草稿">存为草稿</el-radio>
            </el-radio-group>
          </div>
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
  getArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  toggleArticleTop,
  updateArticleStatus
} from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const categories = ['通知公告', '活动资讯', '新书推荐']

const tabs = [
  { label: '全部', value: '全部', key: 'all' },
  { label: '已发布', value: '已发布', key: 'published' },
  { label: '草稿', value: '草稿', key: 'draft' }
]

const list = ref([])
const total = ref(0)
const counts = ref({})
const loading = ref(true)
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const editingId = ref('')
const formRef = ref()

const query = reactive({
  keyword: '',
  category: '全部',
  status: '全部',
  page: 1,
  pageSize: 6
})

const emptyForm = () => ({
  title: '',
  category: '通知公告',
  content: '',
  top: false,
  status: '已发布'
})

const form = reactive(emptyForm())

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入正文内容', trigger: 'blur' }]
}

function cateClass(cate) {
  if (cate === '通知公告') return 'chip-blue'
  if (cate === '活动资讯') return 'chip-warn'
  return 'chip-purple'
}

async function fetchList() {
  loading.value = true
  try {
    const res = await getArticles({
      keyword: query.keyword,
      category: query.category,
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

function openCreate() {
  isEdit.value = false
  editingId.value = ''
  Object.assign(form, emptyForm())
  dialogVisible.value = true
}

function openEdit(row) {
  isEdit.value = true
  editingId.value = row.id
  Object.assign(form, {
    title: row.title,
    category: row.category,
    content: row.content,
    top: row.top,
    status: row.status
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
  submitting.value = true
  try {
    if (isEdit.value) {
      await updateArticle(editingId.value, { ...form })
      ElMessage.success('公告已更新')
    } else {
      await createArticle({ ...form })
      ElMessage.success(form.status === '草稿' ? '已存为草稿' : '公告已发布')
    }
    dialogVisible.value = false
    fetchList()
  } finally {
    submitting.value = false
  }
}

async function toggleTop(row) {
  await toggleArticleTop(row.id, !row.top)
  ElMessage.success(row.top ? '已取消置顶' : '已置顶')
  fetchList()
}

async function toggleStatus(row) {
  const next = row.status === '已发布' ? '草稿' : '已发布'
  await updateArticleStatus(row.id, next)
  ElMessage.success(next === '草稿' ? '已转为草稿' : '已发布')
  fetchList()
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除公告「${row.title}」吗？`, '删除确认', {
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  await deleteArticle(row.id)
  ElMessage.success('已删除')
  if (list.value.length === 1 && query.page > 1) query.page -= 1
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

.art-cell {
  display: flex;
  align-items: flex-start;
  gap: 9px;
}

.art-cell .t {
  font-weight: 500;
  color: var(--text);
}

.art-cell .s {
  font-size: 12px;
  color: var(--text-3);
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}

.top-flag {
  flex-shrink: 0;
  margin-top: 2px;
  font-size: 10.5px;
  line-height: 1.6;
  padding: 0 6px;
  border-radius: 5px;
  color: #b4740b;
  background: var(--warn-soft);
}

.views {
  font-variant-numeric: tabular-nums;
  color: var(--text-2);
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

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  width: 100%;
  flex-wrap: wrap;
}

@media (max-width: 700px) {
  .setting-row {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
