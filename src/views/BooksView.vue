<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">图书管理</h1>
        <p class="page-desc">
          共 {{ total }} 种图书，库存合计 {{ stats.totalStock }} 册，其中 {{ stats.lowStock }} 种库存紧张。
        </p>
      </div>
      <el-button v-if="userStore.isAdmin" type="primary" round @click="openCreate">
        <el-icon class="el-icon--left"><Plus /></el-icon>新增图书
      </el-button>
    </div>

    <section class="panel">
      <div class="panel-body">
        <!-- 筛选栏 -->
        <div class="toolbar">
          <el-input
            v-model="query.keyword"
            placeholder="搜索书名 / 作者 / ISBN"
            clearable
            style="width: 240px"
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>

          <el-select v-model="query.category" style="width: 150px" @change="handleSearch">
            <el-option label="全部分类" value="全部" />
            <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
          </el-select>

          <el-select v-model="query.status" style="width: 130px" @change="handleSearch">
            <el-option label="全部状态" value="全部" />
            <el-option label="在架" value="在架" />
            <el-option label="下架" value="下架" />
          </el-select>

          <el-checkbox v-model="query.lowStock" @change="handleSearch">只看库存紧张</el-checkbox>

          <span class="spacer"></span>

          <el-button @click="resetQuery">
            <el-icon class="el-icon--left"><RefreshLeft /></el-icon>重置
          </el-button>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </div>

        <!-- 表格 -->
        <el-table v-loading="loading" :data="list" style="width: 100%" row-key="id">
          <el-table-column label="图书信息" min-width="230">
            <template #default="{ row }">
              <div class="book-cell">
                <span class="book-cover" :style="{ background: coverColor(row) }">
                  {{ row.title.slice(0, 2) }}
                </span>
                <div>
                  <p class="t">{{ row.title }}</p>
                  <p class="s">{{ row.author }} · {{ row.publisher }}</p>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="isbn" label="ISBN" width="150" class-name="mono" />

          <el-table-column prop="category" label="分类" width="118">
            <template #default="{ row }">
              <span class="chip chip-gray">{{ row.category }}</span>
            </template>
          </el-table-column>

          <el-table-column label="库存" width="150">
            <template #default="{ row }">
              <div class="stock-cell">
                <span :class="['stock-num', { low: row.stock <= 2 }]">{{ row.stock }}</span>
                <span class="stock-total">/ {{ row.total }}</span>
              </div>
              <div class="stock-bar">
                <span
                  :class="{ low: row.stock <= 2 }"
                  :style="{ width: Math.max(4, (row.stock / row.total) * 100) + '%' }"
                ></span>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="borrowCount" label="借阅次数" width="96" align="center" sortable />

          <el-table-column label="状态" width="96">
            <template #default="{ row }">
              <span class="chip" :class="row.status === '在架' ? 'chip-green' : 'chip-gray'">
                {{ row.status }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="208" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
              <template v-if="userStore.isAdmin">
                <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
                <el-button link type="primary" size="small" @click="toggleStatus(row)">
                  {{ row.status === '在架' ? '下架' : '上架' }}
                </el-button>
                <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
              </template>
              <span v-else class="muted" style="font-size: 12px">只读</span>
            </template>
          </el-table-column>

          <template #empty>
            <el-empty description="没有符合条件的图书，换个关键词或清空筛选试试" :image-size="86" />
          </template>
        </el-table>

        <!-- 分页 -->
        <div class="pager">
          <span class="muted">共 {{ total }} 条</span>
          <el-pagination
            v-model:current-page="query.page"
            v-model:page-size="query.pageSize"
            :total="total"
            :page-sizes="[8, 12, 20]"
            layout="sizes, prev, pager, next, jumper"
            background
            @current-change="fetchList"
            @size-change="handleSearch"
          />
        </div>
      </div>
    </section>

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑图书' : '新增图书'" width="640px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="86px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="书名" prop="title">
              <el-input v-model="form.title" placeholder="请输入书名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="作者" prop="author">
              <el-input v-model="form.author" placeholder="请输入作者" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="ISBN" prop="isbn">
              <el-input v-model="form.isbn" placeholder="13 位 ISBN" maxlength="13" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出版社" prop="publisher">
              <el-input v-model="form.publisher" placeholder="请输入出版社" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="分类" prop="category">
              <el-select v-model="form.category" style="width: 100%" placeholder="请选择分类">
                <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="定价" prop="price">
              <el-input-number v-model="form.price" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="总册数" prop="total">
              <el-input-number v-model="form.total" :min="1" :max="999" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="在库数" prop="stock">
              <el-input-number v-model="form.stock" :min="0" :max="form.total || 999" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="出版日期" prop="publishDate">
              <el-date-picker
                v-model="form.publishDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio value="在架">在架</el-radio>
                <el-radio value="下架">下架</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="简介">
          <el-input v-model="form.desc" type="textarea" :rows="3" maxlength="120" show-word-limit placeholder="一句话介绍这本书" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isEdit ? '保存修改' : '确认新增' }}
        </el-button>
      </template>
    </el-dialog>
    <!-- 图书详情：收藏 + 评论 -->
    <el-drawer v-model="drawerVisible" size="540px" :with-header="false">
      <button class="dt-close" type="button" @click="drawerVisible = false">
        <el-icon><Close /></el-icon>
      </button>

      <div v-if="detail" v-loading="detailLoading" class="detail">
        <div class="dt-hero">
          <span class="dt-cover" :style="{ background: coverColor(detail.book) }">
            {{ detail.book.title.slice(0, 2) }}
          </span>
          <div class="dt-info">
            <h2>{{ detail.book.title }}</h2>
            <p class="muted">{{ detail.book.author }} · {{ detail.book.publisher }}</p>
            <div class="dt-tags">
              <span class="chip chip-plain chip-gray">{{ detail.book.category }}</span>
              <span class="chip chip-plain" :class="detail.book.status === '在架' ? 'chip-green' : 'chip-gray'">
                {{ detail.book.status }}
              </span>
              <span class="chip chip-plain chip-blue">在库 {{ detail.book.stock }} / {{ detail.book.total }}</span>
            </div>
            <p class="dt-rating">
              <el-rate :model-value="detail.avgRating" disabled size="small" />
              <span class="muted">
                {{ detail.avgRating || '暂无' }} 分 · {{ detail.commentCount }} 条评论 · {{ detail.collectCount }} 人收藏
              </span>
            </p>
          </div>
        </div>

        <p class="dt-desc">{{ detail.book.desc || '暂无简介' }}</p>

        <div class="dt-meta">
          <span>ISBN</span><b class="mono">{{ detail.book.isbn }}</b>
          <span>定价</span><b>¥{{ detail.book.price }}</b>
          <span>出版日期</span><b>{{ detail.book.publishDate }}</b>
          <span>累计借阅</span><b>{{ detail.book.borrowCount }} 次</b>
        </div>

        <div class="dt-actions">
          <el-button :type="detail.collected ? 'default' : 'primary'" round @click="handleCollect">
            <el-icon class="el-icon--left">
              <StarFilled v-if="detail.collected" />
              <Star v-else />
            </el-icon>
            {{ detail.collected ? '已收藏' : '收藏这本书' }}
          </el-button>
        </div>

        <div class="dt-comment">
          <div class="dc-head">
            <h3>读者评论</h3>
            <span class="muted">仅展示审核通过的评论</span>
          </div>

          <ul v-if="detail.comments.length" class="dc-list">
            <li v-for="c in detail.comments" :key="c.id">
              <span class="avatar-mini">{{ c.readerName.slice(0, 1) }}</span>
              <div class="dc-main">
                <p class="dc-top">
                  <b>{{ c.readerName }}</b>
                  <el-rate :model-value="c.rating" disabled size="small" />
                  <span class="muted">{{ c.createTime }}</span>
                </p>
                <p class="dc-text">{{ c.content }}</p>
              </div>
            </li>
          </ul>
          <el-empty v-else description="还没有评论，来写第一条" :image-size="72" />

          <div class="dc-form">
            <p class="dc-form-title">写评论</p>
            <el-rate v-model="commentForm.rating" />
            <el-input
              v-model="commentForm.content"
              type="textarea"
              :rows="3"
              maxlength="120"
              show-word-limit
              placeholder="说说你的阅读感受，提交后需管理员审核"
            />
            <div class="dc-form-foot">
              <span class="muted">以「{{ userStore.nickname }}」的身份发表</span>
              <el-button type="primary" size="small" :loading="commentLoading" @click="submitComment">
                提交评论
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getBooks,
  createBook,
  updateBook,
  deleteBook,
  updateBookStatus,
  getBookDetail,
  toggleCollect,
  createComment
} from '@/api'
import { useUserStore } from '@/store/user'

const route = useRoute()
const userStore = useUserStore()

const list = ref([])
const total = ref(0)
const categories = ref([])
const loading = ref(true)

const query = reactive({
  keyword: route.query.keyword || '',
  category: '全部',
  status: '全部',
  lowStock: false,
  page: 1,
  pageSize: 8
})

const stats = reactive({ totalStock: 0, totalCopies: 0, lowStock: 0 })
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref()
const editingId = ref('')

const emptyForm = () => ({
  title: '',
  author: '',
  publisher: '',
  isbn: '',
  category: categories.value[0] || '',
  price: 0,
  total: 1,
  stock: 1,
  status: '在架',
  publishDate: '',
  desc: ''
})

const form = reactive(emptyForm())

const rules = {
  title: [{ required: true, message: '请输入书名', trigger: 'blur' }],
  author: [{ required: true, message: '请输入作者', trigger: 'blur' }],
  isbn: [
    { required: true, message: '请输入 ISBN', trigger: 'blur' },
    { pattern: /^\d{13}$/, message: 'ISBN 应为 13 位数字', trigger: 'blur' }
  ],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  total: [{ required: true, message: '请填写总册数', trigger: 'change' }]
}

const palette = ['#3b6ef6', '#14b8a6', '#f59e0b', '#8b5cf6', '#ec4899', '#0ea5e9', '#f97316']
function coverColor(row) {
  const cate = categories.value.indexOf(row.category)
  return palette[(cate >= 0 ? cate : row.title.length) % palette.length]
}

async function fetchList() {
  loading.value = true
  try {
    const res = await getBooks({
      keyword: query.keyword,
      category: query.category,
      status: query.status,
      stock: query.lowStock ? 'low' : '',
      page: query.page,
      pageSize: query.pageSize
    })
    list.value = res.list || []
    total.value = res.total || 0
    if (res.stats) Object.assign(stats, res.stats)
    if (res.categories?.length) categories.value = res.categories
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  fetchList()
}

function resetQuery() {
  query.keyword = ''
  query.category = '全部'
  query.status = '全部'
  query.lowStock = false
  handleSearch()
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
  Object.assign(form, { ...row })
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }

  if (Number(form.stock) > Number(form.total)) {
    ElMessage.warning('在库数不能大于总册数')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      await updateBook(editingId.value, { ...form })
      ElMessage.success('图书信息已更新')
    } else {
      await createBook({ ...form })
      ElMessage.success('新增图书成功')
    }
    dialogVisible.value = false
    fetchList()
  } finally {
    submitting.value = false
  }
}

async function toggleStatus(row) {
  const next = row.status === '在架' ? '下架' : '在架'
  await updateBookStatus(row.id, next)
  ElMessage.success(`《${row.title}》已${next}`)
  fetchList()
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(
      `确定删除《${row.title}》吗？删除后不可恢复。`,
      '删除确认',
      { type: 'warning', confirmButtonText: '确认删除', cancelButtonText: '取消' }
    )
  } catch {
    return
  }
  await deleteBook(row.id)
  ElMessage.success('已删除')
  if (list.value.length === 1 && query.page > 1) query.page -= 1
  fetchList()
}

/* ---------- 图书详情抽屉 ---------- */
const drawerVisible = ref(false)
const detail = ref(null)
const detailLoading = ref(false)
const commentLoading = ref(false)
const commentForm = reactive({ rating: 5, content: '' })

async function openDetail(row) {
  drawerVisible.value = true
  detail.value = null
  await loadDetail(row.id)
}

async function loadDetail(id) {
  detailLoading.value = true
  try {
    const res = await getBookDetail(id)
    detail.value = res
  } finally {
    detailLoading.value = false
  }
}

async function handleCollect() {
  const res = await toggleCollect(detail.value.book.id)
  ElMessage.success(res.collected ? '已加入收藏' : '已取消收藏')
  await loadDetail(detail.value.book.id)
}

async function submitComment() {
  if (!commentForm.content.trim()) {
    ElMessage.warning('先写点内容再提交吧')
    return
  }
  commentLoading.value = true
  try {
    await createComment({
      bookId: detail.value.book.id,
      rating: commentForm.rating,
      content: commentForm.content.trim()
    })
    ElMessage.success('评论已提交，等待管理员审核')
    commentForm.content = ''
    commentForm.rating = 5
    await loadDetail(detail.value.book.id)
  } finally {
    commentLoading.value = false
  }
}

onMounted(fetchList)
</script>

<style scoped>
.pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 18px;
  flex-wrap: wrap;
  font-size: 12.5px;
}

.stock-cell {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.stock-num {
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
}

.stock-num.low {
  color: var(--danger);
}

.stock-total {
  font-size: 12px;
  color: var(--text-3);
}

.stock-bar {
  height: 4px;
  border-radius: 3px;
  background: #f1f4fa;
  margin-top: 4px;
  overflow: hidden;
}

.stock-bar span {
  display: block;
  height: 100%;
  border-radius: 3px;
  background: var(--accent);
}

.stock-bar span.low {
  background: var(--danger);
}

/* ---------- 图书详情抽屉 ---------- */
.dt-close {
  position: absolute;
  right: 14px;
  top: 14px;
  z-index: 3;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: rgba(15, 28, 51, 0.06);
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s ease;
}

.dt-close:hover {
  background: rgba(15, 28, 51, 0.12);
}

.detail {
  padding: 6px 4px 20px;
}

.dt-hero {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  /* 页面有 el-drawer 时头部无 padding，这里给标题留出关闭按钮位置 */
  padding-right: 26px;
}

.dt-cover {
  width: 78px;
  height: 104px;
  border-radius: 10px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 1px;
  box-shadow: var(--shadow-md);
  text-align: center;
  padding: 6px;
}

.dt-info h2 {
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.3px;
  line-height: 1.35;
  margin-bottom: 3px;
}

.dt-info p.muted {
  font-size: 12.5px;
  margin-bottom: 8px;
}

.dt-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.dt-rating {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 9px;
  font-size: 12px;
  flex-wrap: wrap;
}

.dt-desc {
  margin-top: 16px;
  font-size: 13.5px;
  color: var(--text-2);
  line-height: 1.8;
  padding: 12px 14px;
  background: #f8fafd;
  border-radius: 10px;
  border: 1px solid #edf1f8;
}

.dt-meta {
  display: grid;
  grid-template-columns: 78px 1fr;
  gap: 8px 10px;
  margin-top: 14px;
  font-size: 12.5px;
}

.dt-meta span {
  color: var(--text-3);
}

.dt-meta b {
  font-weight: 500;
  color: var(--text);
}

.dt-actions {
  margin: 16px 0 4px;
}

.dt-comment {
  margin-top: 20px;
  border-top: 1px solid var(--border);
  padding-top: 16px;
}

.dc-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 12px;
}

.dc-head h3 {
  font-size: 14px;
  font-weight: 600;
}

.dc-head .muted {
  font-size: 11.5px;
}

.dc-list li {
  display: flex;
  gap: 10px;
  padding: 11px 10px;
  border-radius: 10px;
  transition: background 0.2s ease;
}

.dc-list li:hover {
  background: #f8fafd;
}

.avatar-mini {
  width: 30px;
  height: 30px;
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

.dc-main {
  flex: 1;
  min-width: 0;
}

.dc-top {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dc-top b {
  font-size: 12.5px;
  font-weight: 600;
}

.dc-top .muted {
  font-size: 11px;
}

.dc-text {
  font-size: 12.8px;
  color: var(--text-2);
  line-height: 1.7;
  margin-top: 3px;
}

.dc-form {
  margin-top: 16px;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid #e6edfb;
  background: linear-gradient(180deg, #f8fbff, #fff);
}

.dc-form-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
}

.dc-form .el-textarea {
  margin-top: 8px;
}

.dc-form-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
  flex-wrap: wrap;
}

.dc-form-foot .muted {
  font-size: 11.5px;
}

:deep(.el-drawer__body) {
  padding: 18px 20px;
}

:deep(.el-rate) {
  height: 18px;
}

:deep(.el-rate__icon) {
  font-size: 15px;
  margin-right: 1px;
}
</style>
