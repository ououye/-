<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">分类管理</h1>
        <p class="page-desc">共 {{ list.length }} 个分类，分类下仍有图书时不可删除。</p>
      </div>
      <el-button v-if="userStore.isAdmin" type="primary" round @click="openCreate">
        <el-icon class="el-icon--left"><Plus /></el-icon>新增分类
      </el-button>
    </div>

    <div v-loading="loading" class="cate-grid">
      <article v-for="c in list" :key="c.id" class="cate-card" :style="{ '--cc': c.color }">
        <div class="cc-head">
          <span class="cc-dot" :style="{ background: c.color }"></span>
          <div class="cc-title">
            <b>{{ c.name }}</b>
            <span class="mono">{{ c.code }} · {{ c.id }}</span>
          </div>
          <el-dropdown v-if="userStore.isAdmin" trigger="click" @command="(cmd) => handleCommand(cmd, c)">
            <button class="more-btn" type="button" :title="`管理分类 ${c.name}`">
              <el-icon :size="16"><MoreFilled /></el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="edit">编辑分类</el-dropdown-item>
                <el-dropdown-item command="delete" divided>删除分类</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>

        <p class="cc-desc">{{ c.desc || '暂无描述' }}</p>

        <div class="cc-stats">
          <div>
            <b>{{ c.bookCount }}</b>
            <span>图书种类</span>
          </div>
          <div>
            <b>{{ c.copies }}</b>
            <span>馆藏册数</span>
          </div>
          <div>
            <b>{{ c.borrowCount }}</b>
            <span>累计借阅</span>
          </div>
        </div>

        <div class="cc-bar">
          <span :style="{ width: barWidth(c.copies), background: c.color }"></span>
        </div>
      </article>
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑分类' : '新增分类'" width="480px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="76px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" placeholder="例如：哲学宗教" />
        </el-form-item>
        <el-form-item label="中图代码" prop="code">
          <el-input v-model="form.code" placeholder="例如：B" maxlength="4" />
        </el-form-item>
        <el-form-item label="标识色">
          <div class="color-row">
            <span
              v-for="c in palette"
              :key="c"
              class="color-dot"
              :class="{ active: form.color === c }"
              :style="{ background: c }"
              @click="form.color = c"
            ></span>
          </div>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.desc" type="textarea" :rows="3" maxlength="60" show-word-limit />
        </el-form-item>
      </el-form>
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
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCategories, createCategory, updateCategory, deleteCategory } from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const list = ref([])
const loading = ref(true)
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const editingId = ref('')
const formRef = ref()

const palette = ['#3b6ef6', '#14b8a6', '#f59e0b', '#8b5cf6', '#ec4899', '#0ea5e9', '#f97316', '#22c55e']

const form = reactive({ name: '', code: '', color: palette[0], desc: '' })

const rules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入中图法代码', trigger: 'blur' }]
}

const maxCopies = computed(() => Math.max(...list.value.map((c) => c.copies), 1))
const barWidth = (v) => Math.round((v / maxCopies.value) * 100) + '%'

async function fetchList() {
  loading.value = true
  try {
    list.value = await getCategories()
  } finally {
    loading.value = false
  }
}

function openCreate() {
  isEdit.value = false
  editingId.value = ''
  Object.assign(form, { name: '', code: '', color: palette[0], desc: '' })
  dialogVisible.value = true
}

function openEdit(row) {
  isEdit.value = true
  editingId.value = row.id
  Object.assign(form, { name: row.name, code: row.code, color: row.color, desc: row.desc })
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
      await updateCategory(editingId.value, { ...form })
      ElMessage.success('分类已更新')
    } else {
      await createCategory({ ...form })
      ElMessage.success('分类已新增')
    }
    dialogVisible.value = false
    fetchList()
  } finally {
    submitting.value = false
  }
}

function handleCommand(cmd, row) {
  if (cmd === 'edit') {
    openEdit(row)
    return
  }
  ElMessageBox.confirm(`确定删除分类「${row.name}」吗？`, '删除确认', {
    type: 'warning',
    confirmButtonText: '确认删除',
    cancelButtonText: '取消'
  })
    .then(async () => {
      await deleteCategory(row.id)
      ElMessage.success('已删除')
      fetchList()
    })
    .catch(() => {})
}

onMounted(fetchList)
</script>

<style scoped>
.cate-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  min-height: 200px;
}

.cate-card {
  position: relative;
  background: linear-gradient(180deg, #ffffff 0%, #fdfeff 100%);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: all 0.25s ease;
}

.cate-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--cc);
  opacity: 0.9;
}

.cate-card::after {
  content: '';
  position: absolute;
  right: -54px;
  top: -60px;
  width: 148px;
  height: 148px;
  border-radius: 50%;
  background: var(--cc);
  opacity: 0.055;
  pointer-events: none;
}

.cate-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow);
  border-color: #dbe4f5;
}

.cc-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.cc-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: 0 0 0 4px rgba(22, 40, 76, 0.05);
}

.cc-title {
  flex: 1;
  min-width: 0;
}

.cc-title b {
  display: block;
  font-size: 15px;
}

.cc-title span {
  font-size: 11.5px;
  color: var(--text-3);
}

.more-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text-3);
  cursor: pointer;
  transition: all 0.2s ease;
}

.more-btn:hover {
  color: var(--primary);
  background: var(--primary-soft);
}

.cc-desc {
  font-size: 12.5px;
  color: var(--text-2);
  line-height: 1.7;
  min-height: 42px;
  margin-bottom: 14px;
}

.cc-stats {
  display: flex;
  gap: 26px;
  padding: 12px 0 14px;
  margin-bottom: 10px;
  border-top: 1px dashed var(--border);
}

.cc-stats b {
  display: block;
  font-size: 19px;
  font-weight: 700;
  color: #16233a;
  line-height: 1.25;
  font-variant-numeric: tabular-nums;
}

.cc-stats span {
  font-size: 11.5px;
  color: var(--text-3);
}

.cc-bar {
  height: 5px;
  border-radius: 4px;
  background: #f1f4fa;
  overflow: hidden;
}

.cc-bar span {
  display: block;
  height: 100%;
  border-radius: 4px;
  transition: width 0.8s ease;
}

.color-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.color-dot {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s ease;
}

.color-dot.active {
  border-color: #16233a;
  transform: scale(1.08);
}

@media (max-width: 1200px) {
  .cate-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 700px) {
  .cate-grid {
    grid-template-columns: 1fr;
  }
}
</style>
