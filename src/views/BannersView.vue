<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">轮播图管理</h1>
        <p class="page-desc">
          共 {{ counts.all || 0 }} 张，启用 {{ counts.enabled || 0 }} 张；排序越靠前，读者端首页越先展示。
        </p>
      </div>
      <el-button v-if="userStore.isAdmin" type="primary" round @click="openCreate">
        <el-icon class="el-icon--left"><Plus /></el-icon>新增轮播图
      </el-button>
    </div>

    <div v-loading="loading" class="banner-grid">
      <article v-for="(b, i) in list" :key="b.id" class="banner-card" :class="{ off: b.status === '停用' }">
        <div class="poster" :style="posterStyle(b)">
          <span class="poster-index">0{{ i + 1 }}</span>
          <span class="poster-status">{{ b.status }}</span>
          <div class="poster-text">
            <b>{{ b.title }}</b>
            <i>{{ b.subtitle || '暂无副标题' }}</i>
          </div>
          <span class="poster-link">
            <el-icon><Link /></el-icon>{{ b.link }}
          </span>
        </div>

        <div class="banner-meta">
          <span class="chip chip-plain chip-gray">排序 {{ b.sort }}</span>
          <span class="mono muted">{{ b.id }}</span>
          <span class="spacer"></span>
          <el-switch
            :model-value="b.status === '启用'"
            size="small"
            :disabled="!userStore.isAdmin"
            @change="toggleStatus(b)"
          />
        </div>

        <div class="banner-actions">
          <el-button text size="small" :disabled="i === 0 || !userStore.isAdmin" @click="move(b, 'up')">
            <el-icon><Top /></el-icon>上移
          </el-button>
          <el-button text size="small" :disabled="i === list.length - 1 || !userStore.isAdmin" @click="move(b, 'down')">
            <el-icon><Bottom /></el-icon>下移
          </el-button>
          <span class="spacer"></span>
          <el-button text size="small" type="primary" @click="openEdit(b)">编辑</el-button>
          <el-button v-if="userStore.isAdmin" text size="small" type="danger" @click="handleDelete(b)">删除</el-button>
        </div>
      </article>

      <el-empty
        v-if="!loading && !list.length"
        class="grid-empty"
        description="还没有轮播图，先新增一张吧"
        :image-size="90"
      />
    </div>

    <!-- 新增 / 编辑 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑轮播图' : '新增轮播图'" width="720px" destroy-on-close>
      <div class="dialog-grid">
        <el-form ref="formRef" :model="form" :rules="rules" label-width="76px">
          <el-form-item label="主标题" prop="title">
            <el-input v-model="form.title" placeholder="例如：12 月新书已上架" maxlength="20" show-word-limit />
          </el-form-item>
          <el-form-item label="副标题">
            <el-input v-model="form.subtitle" placeholder="一句话补充说明" maxlength="40" show-word-limit />
          </el-form-item>
          <el-form-item label="跳转">
            <el-select v-model="form.link" style="width: 100%">
              <el-option label="图书管理 /books" value="/books" />
              <el-option label="公告列表 /articles" value="/articles" />
              <el-option label="活动列表 /activities" value="/activities" />
              <el-option label="我的借阅 /my" value="/my" />
            </el-select>
          </el-form-item>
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
          <el-form-item label="排序">
            <el-input-number v-model="form.sort" :min="1" :max="99" style="width: 120px" />
            <span class="muted" style="margin-left: 10px; font-size: 12px">数字越小越靠前</span>
          </el-form-item>
          <el-form-item label="状态">
            <el-radio-group v-model="form.status">
              <el-radio value="启用">启用</el-radio>
              <el-radio value="停用">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>

        <div class="preview-box">
          <p class="pv-title">效果预览</p>
          <div class="poster small" :style="posterStyle(form)">
            <span class="poster-index">01</span>
            <span class="poster-status">{{ form.status }}</span>
            <div class="poster-text">
              <b>{{ form.title || '主标题' }}</b>
              <i>{{ form.subtitle || '副标题会显示在这里' }}</i>
            </div>
            <span class="poster-link">
              <el-icon><Link /></el-icon>{{ form.link }}
            </span>
          </div>
          <p class="pv-tip">海报按所选主题色自动生成，无需上传图片。</p>
        </div>
      </div>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isEdit ? '保存修改' : '确认新增' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  updateBannerStatus,
  moveBanner
} from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const themes = [
  { name: '科技蓝', from: '#3b6ef6', to: '#14b8a6' },
  { name: '暖橙', from: '#f97316', to: '#f59e0b' },
  { name: '紫夜', from: '#8b5cf6', to: '#6366f1' },
  { name: '青柠', from: '#0ea5e9', to: '#22c55e' },
  { name: '粉樱', from: '#ec4899', to: '#f97316' }
]

const list = ref([])
const counts = ref({})
const loading = ref(true)
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const editingId = ref('')
const formRef = ref()

const emptyForm = () => ({
  title: '',
  subtitle: '',
  link: '/books',
  theme: 0,
  sort: list.value.length + 1,
  status: '启用'
})

const form = reactive(emptyForm())

const rules = {
  title: [{ required: true, message: '请输入主标题', trigger: 'blur' }]
}

function posterStyle(b) {
  const t = themes[Number(b.theme) % themes.length] || themes[0]
  return { background: `linear-gradient(120deg, ${t.from} 0%, ${t.to} 100%)` }
}

async function fetchList() {
  loading.value = true
  try {
    const res = await getBanners()
    list.value = res.list || []
    counts.value = res.counts || {}
  } finally {
    loading.value = false
  }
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
    subtitle: row.subtitle,
    link: row.link,
    theme: row.theme,
    sort: row.sort,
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
      await updateBanner(editingId.value, { ...form })
      ElMessage.success('轮播图已更新')
    } else {
      await createBanner({ ...form })
      ElMessage.success('新增轮播图成功')
    }
    dialogVisible.value = false
    fetchList()
  } finally {
    submitting.value = false
  }
}

async function toggleStatus(row) {
  const next = row.status === '启用' ? '停用' : '启用'
  await updateBannerStatus(row.id, next)
  ElMessage.success(`已${next}`)
  fetchList()
}

async function move(row, dir) {
  await moveBanner(row.id, dir)
  fetchList()
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除轮播图「${row.title}」吗？`, '删除确认', {
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  await deleteBanner(row.id)
  ElMessage.success('已删除')
  fetchList()
}

onMounted(fetchList)
</script>

<style scoped>
.banner-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  min-height: 200px;
}

.banner-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: all 0.25s ease;
}

.banner-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow);
  border-color: #dde5f5;
}

.banner-card.off {
  opacity: 0.72;
}

.poster {
  position: relative;
  height: 168px;
  padding: 20px 22px;
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 4px;
  overflow: hidden;
}

/* 海报上的柔光与斜线纹理 */
.poster::before {
  content: '';
  position: absolute;
  width: 220px;
  height: 220px;
  right: -70px;
  top: -90px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
}

.poster::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(8, 20, 44, 0) 30%, rgba(8, 20, 44, 0.22) 100%);
}

.poster-index {
  position: absolute;
  left: 22px;
  top: 18px;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: 1px;
  opacity: 0.4;
  z-index: 1;
}

.poster-status {
  position: absolute;
  right: 18px;
  top: 18px;
  z-index: 1;
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.24);
  backdrop-filter: blur(4px);
}

.poster-text {
  position: relative;
  z-index: 1;
}

.poster-text b {
  display: block;
  font-size: 19px;
  letter-spacing: -0.2px;
}

.poster-text i {
  display: block;
  font-size: 12px;
  font-style: normal;
  opacity: 0.86;
  margin-top: 3px;
}

.poster-link {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  opacity: 0.78;
  margin-top: 8px;
}

.banner-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px 4px;
  font-size: 12px;
}

.banner-meta .spacer {
  flex: 1;
}

.banner-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 14px 12px;
}

.banner-actions .spacer {
  flex: 1;
}

.grid-empty {
  grid-column: 1 / -1;
  background: #fff;
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius);
}

/* 弹窗 */
.dialog-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 22px;
  align-items: start;
}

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

.preview-box {
  padding: 14px;
  border-radius: 12px;
  background: #f8fafd;
  border: 1px solid #edf1f8;
}

.pv-title {
  font-size: 12px;
  color: var(--text-3);
  margin-bottom: 10px;
}

.poster.small {
  height: 132px;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 8px 20px rgba(22, 40, 76, 0.14);
}

.poster.small .poster-text b {
  font-size: 16px;
}

.pv-tip {
  font-size: 11.5px;
  color: var(--text-3);
  margin-top: 10px;
  line-height: 1.6;
}

@media (max-width: 1100px) {
  .banner-grid {
    grid-template-columns: 1fr;
  }
  .dialog-grid {
    grid-template-columns: 1fr;
  }
}
</style>
