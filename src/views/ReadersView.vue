<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">读者管理</h1>
        <p class="page-desc">共 {{ counts.all || 0 }} 位读者，含 {{ counts.student || 0 }} 名学生、{{ counts.teacher || 0 }} 名教师。</p>
      </div>
      <el-button v-if="userStore.isAdmin" type="primary" round @click="openCreate">
        <el-icon class="el-icon--left"><Plus /></el-icon>新增读者
      </el-button>
    </div>

    <section class="panel">
      <div class="panel-body">
        <div class="toolbar">
          <el-input
            v-model="query.keyword"
            placeholder="搜索姓名 / 学号 / 手机号"
            clearable
            style="width: 240px"
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>

          <el-select v-model="query.type" style="width: 130px" @change="handleSearch">
            <el-option label="全部身份" value="全部" />
            <el-option label="学生" value="学生" />
            <el-option label="教师" value="教师" />
          </el-select>

          <el-button type="primary" @click="handleSearch">查询</el-button>

          <span class="spacer"></span>

          <span class="chip chip-gray">冻结 {{ counts.frozen || 0 }} 人</span>
        </div>

        <el-table v-loading="loading" :data="list" style="width: 100%" row-key="id">
          <el-table-column label="读者" min-width="200">
            <template #default="{ row }">
              <div class="book-cell">
                <span class="avatar-circle" :style="{ background: avatarColor(row.id) }">
                  {{ row.name.slice(0, 1) }}
                </span>
                <div>
                  <p class="t">{{ row.name }}</p>
                  <p class="s">{{ row.id }} · {{ row.studentNo }}</p>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="type" label="身份" width="90">
            <template #default="{ row }">
              <span class="chip" :class="row.type === '教师' ? 'chip-purple' : 'chip-blue'">{{ row.type }}</span>
            </template>
          </el-table-column>

          <el-table-column prop="college" label="院系 / 专业" min-width="150" show-overflow-tooltip />

          <el-table-column prop="phone" label="手机号" width="130" class-name="mono" />

          <el-table-column prop="borrowCount" label="累计借阅" width="96" align="center" sortable />

          <el-table-column prop="joinDate" label="注册日期" width="112" />

          <el-table-column label="状态" width="96">
            <template #default="{ row }">
              <span class="chip" :class="row.status === '正常' ? 'chip-green' : 'chip-gray'">
                {{ row.status }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <template v-if="userStore.isAdmin">
                <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
                <el-button link type="primary" size="small" @click="toggleStatus(row)">
                  {{ row.status === '正常' ? '冻结' : '解冻' }}
                </el-button>
                <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
              </template>
              <span v-else class="muted" style="font-size: 12px">只读</span>
            </template>
          </el-table-column>

          <template #empty>
            <el-empty description="没有找到匹配的读者" :image-size="86" />
          </template>
        </el-table>

        <div class="pager">
          <span class="muted">共 {{ total }} 位读者</span>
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑读者' : '新增读者'" width="560px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="92px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学号/工号" prop="studentNo">
              <el-input v-model="form.studentNo" placeholder="唯一编号" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="身份" prop="type">
              <el-radio-group v-model="form.type">
                <el-radio value="学生">学生</el-radio>
                <el-radio value="教师">教师</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio value="正常">正常</el-radio>
                <el-radio value="冻结">冻结</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="院系 / 专业" prop="college">
          <el-input v-model="form.college" placeholder="例如：信息与计算科学" />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" maxlength="11" placeholder="11 位手机号" />
        </el-form-item>

        <el-alert
          type="info"
          :closable="false"
          show-icon
          title="提示"
          description="读者存在未归还图书时不可删除；账号冻结后将无法办理新的借阅。"
        />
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getReaders, createReader, updateReader, deleteReader } from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const list = ref([])
const total = ref(0)
const counts = ref({})
const loading = ref(true)

const query = reactive({ keyword: '', type: '全部', page: 1, pageSize: 8 })

const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const editingId = ref('')
const formRef = ref()

const emptyForm = () => ({
  name: '',
  studentNo: '',
  type: '学生',
  college: '',
  phone: '',
  status: '正常'
})

const form = reactive(emptyForm())

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  studentNo: [{ required: true, message: '请输入学号 / 工号', trigger: 'blur' }],
  phone: [{ pattern: /^1\d{10}$/, message: '手机号格式不正确', trigger: 'blur' }]
}

const palette = ['#3b6ef6', '#14b8a6', '#f59e0b', '#8b5cf6', '#ec4899', '#0ea5e9']
function avatarColor(id) {
  const n = Number(String(id).replace(/\D/g, '')) || 1
  return palette[n % palette.length]
}

async function fetchList() {
  loading.value = true
  try {
    const res = await getReaders({
      keyword: query.keyword,
      type: query.type,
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
    name: row.name,
    studentNo: row.studentNo,
    type: row.type,
    college: row.college,
    phone: row.phone,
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
      await updateReader(editingId.value, { ...form })
      ElMessage.success('读者信息已更新')
    } else {
      await createReader({ ...form })
      ElMessage.success('新增读者成功')
    }
    dialogVisible.value = false
    fetchList()
  } finally {
    submitting.value = false
  }
}

async function toggleStatus(row) {
  const next = row.status === '正常' ? '冻结' : '正常'
  await updateReader(row.id, { ...row, status: next })
  ElMessage.success(`读者「${row.name}」已${next === '冻结' ? '冻结' : '解冻'}`)
  fetchList()
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定删除读者「${row.name}」吗？`, '删除确认', {
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  await deleteReader(row.id)
  ElMessage.success('已删除')
  if (list.value.length === 1 && query.page > 1) query.page -= 1
  fetchList()
}

onMounted(fetchList)
</script>

<style scoped>
.pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 18px;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12.5px;
}

.avatar-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
  box-shadow: 0 4px 10px rgba(22, 40, 76, 0.16), inset 0 0 0 2px rgba(255, 255, 255, 0.35);
}
</style>
