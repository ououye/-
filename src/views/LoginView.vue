<template>
  <div class="login-page">
    <span class="glow glow-a"></span>
    <span class="glow glow-b"></span>

    <div class="login-card">
      <!-- 左侧：品牌与插画 -->
      <div class="brand-side">
        <div class="brand-row">
          <span class="brand-mark">
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <defs>
                <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#3b6ef6" />
                  <stop offset="100%" stop-color="#14b8a6" />
                </linearGradient>
              </defs>
              <path d="M14 10h26a6 6 0 0 1 6 6v34H20a6 6 0 0 1-6-6V10Z" fill="url(#lg1)" opacity="0.18" />
              <path d="M16 10h24a6 6 0 0 1 6 6v32H22a6 6 0 0 1-6-6V10Z" fill="none" stroke="url(#lg1)" stroke-width="3.2" />
              <path d="M16 18h28M16 25h28M16 32h18" stroke="url(#lg1)" stroke-width="2.6" stroke-linecap="round" />
            </svg>
          </span>
          <div class="brand-name">
            <b>翊本书</b>
            <i>LIBRARY MANAGEMENT SYSTEM</i>
          </div>
          <span class="live-pill"><i></i>系统运行中</span>
        </div>

        <h1>让每一本书<br />都找到它的<em>读者</em></h1>
        <p class="brand-desc">
          图书入库、借阅归还、读者管理、数据统计，一个后台全部搞定。
          浅色界面，长时间使用也不累眼。
        </p>

        <!-- CSS 插画：在架图书小列表 -->
        <div class="demo-list">
          <div class="demo-row">
            <span class="spine" style="background: linear-gradient(180deg, #ffb066, #f97316)"></span>
            <div class="dr-main">
              <b>活着</b>
              <i>余华 · 文学小说</i>
            </div>
            <span class="dr-tag">在库 11</span>
          </div>
          <div class="demo-row">
            <span class="spine" style="background: linear-gradient(180deg, #5ee0cf, #14b8a6)"></span>
            <div class="dr-main">
              <b>人类简史</b>
              <i>尤瓦尔·赫拉利 · 历史人文</i>
            </div>
            <span class="dr-tag">在库 8</span>
          </div>
          <div class="demo-row">
            <span class="spine" style="background: linear-gradient(180deg, #7ea4ff, #3b6ef6)"></span>
            <div class="dr-main">
              <b>算法导论</b>
              <i>Thomas H. Cormen · 计算机</i>
            </div>
            <span class="dr-tag warn">仅剩 2</span>
          </div>
        </div>

        <ul class="brand-points">
          <li><el-icon><Check /></el-icon>馆藏 18 种 / 185 册，借阅数据实时同步</li>
          <li><el-icon><Check /></el-icon>逾期自动提醒，库存不足自动预警</li>
        </ul>
      </div>

      <!-- 右侧：表单 -->
      <div class="form-side">
        <h2>登录后台</h2>
        <p class="sub">请使用管理员或读者账号登录</p>

        <el-form ref="formRef" :model="form" :rules="rules" size="large" @submit.prevent="handleLogin">
          <el-form-item prop="username">
            <el-input v-model="form.username" placeholder="账号" clearable>
              <template #prefix><el-icon><User /></el-icon></template>
            </el-input>
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="密码"
              show-password
              @keyup.enter="handleLogin"
            >
              <template #prefix><el-icon><Lock /></el-icon></template>
            </el-input>
          </el-form-item>

          <div class="form-extra">
            <el-checkbox v-model="remember">记住账号</el-checkbox>
            <span class="link">忘记密码？</span>
          </div>

          <el-button
            type="primary"
            size="large"
            class="submit-btn"
            :loading="userStore.loading"
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form>

        <div class="demo-box">
          <p>演示账号（点击填充）</p>
          <div class="demo-btns">
            <button type="button" @click="fill('admin')">
              <el-icon><Avatar /></el-icon>管理员 admin / 123456
            </button>
            <button type="button" @click="fill('reader')">
              <el-icon><Avatar /></el-icon>读者 reader / 123456
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const formRef = ref()
const remember = ref(true)
const form = reactive({ username: '', password: '' })

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码不少于 6 位', trigger: 'blur' }
  ]
}

function fill(type) {
  form.username = type
  form.password = '123456'
}

async function handleLogin() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  try {
    const data = await userStore.login({ ...form })
    if (remember.value) localStorage.setItem('YB_LAST_USER', form.username)
    else localStorage.removeItem('YB_LAST_USER')
    ElMessage.success(`欢迎回来，${data.user.nickname}`)
    router.replace(route.query.redirect || '/dashboard')
  } catch {
    /* 错误提示由响应拦截器处理 */
  }
}

onMounted(() => {
  const cached = localStorage.getItem('YB_LAST_USER')
  if (cached) form.username = cached
})
</script>

<style scoped>
.login-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 20px;
  overflow: hidden;
  background:
    radial-gradient(900px 500px at 12% 0%, #e7efff 0%, transparent 60%),
    radial-gradient(760px 460px at 92% 100%, #e2f7f2 0%, transparent 62%),
    #f3f6fc;
}

.glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(70px);
  opacity: 0.55;
  pointer-events: none;
}

.glow-a {
  width: 420px;
  height: 420px;
  left: -120px;
  top: -80px;
  background: radial-gradient(circle, #bcd0ff 0%, transparent 70%);
}

.glow-b {
  width: 460px;
  height: 460px;
  right: -140px;
  bottom: -140px;
  background: radial-gradient(circle, #a9efdf 0%, transparent 70%);
}

.login-card {
  position: relative;
  width: 100%;
  max-width: 960px;
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  background: #fff;
  border-radius: 24px;
  border: 1px solid rgba(230, 236, 246, 0.9);
  box-shadow:
    0 30px 70px rgba(22, 40, 76, 0.13),
    0 2px 6px rgba(22, 40, 76, 0.04);
  overflow: hidden;
}

/* 左侧 */
.brand-side {
  position: relative;
  padding: 44px 42px;
  background:
    radial-gradient(320px 220px at 100% 0%, rgba(255, 255, 255, 0.9) 0%, transparent 70%),
    linear-gradient(160deg, #f8fbff 0%, #edf3ff 55%, #e9faf6 100%);
  border-right: 1px solid var(--border);
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 36px;
}

.brand-mark {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 6px 16px rgba(59, 110, 246, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
}

.brand-mark svg {
  width: 28px;
  height: 28px;
  display: block;
}

.brand-name {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
  flex: 1;
}

.brand-name b {
  font-size: 17px;
  letter-spacing: 1px;
}

.brand-name i {
  font-size: 8px;
  letter-spacing: 1.5px;
  color: var(--text-3);
  font-style: normal;
}

.live-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid #d9f0ea;
  font-size: 10.5px;
  color: #0f8a7c;
  white-space: nowrap;
}

.live-pill i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #14b8a6;
  box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.16);
}

.brand-side h1 {
  font-size: 31px;
  line-height: 1.42;
  letter-spacing: -0.6px;
  color: #16233a;
  margin-bottom: 14px;
}

.brand-side h1 em {
  font-style: normal;
  background: linear-gradient(120deg, #3b6ef6, #14b8a6);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  position: relative;
}

.brand-desc {
  font-size: 13.5px;
  color: var(--text-2);
  line-height: 1.9;
  max-width: 360px;
}

/* 在架图书小列表插画 */
.demo-list {
  margin: 28px 0 24px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  max-width: 372px;
}

.demo-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px 10px 0;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid #e6edf9;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(22, 40, 76, 0.05);
  overflow: hidden;
  transition: all 0.22s ease;
}

.demo-row:hover {
  transform: translateX(3px);
  border-color: #cddcfb;
  box-shadow: 0 10px 22px rgba(59, 110, 246, 0.12);
}

.spine {
  width: 5px;
  align-self: stretch;
  border-radius: 0 3px 3px 0;
  flex-shrink: 0;
}

.dr-main {
  flex: 1;
  min-width: 0;
  padding-left: 2px;
}

.dr-main b {
  display: block;
  font-size: 13.5px;
  color: #16233a;
  line-height: 1.5;
}

.dr-main i {
  display: block;
  font-size: 11px;
  color: var(--text-3);
  font-style: normal;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dr-tag {
  flex-shrink: 0;
  font-size: 11px;
  color: #0f9f8f;
  background: #e8fbf7;
  border-radius: 999px;
  padding: 3px 9px;
}

.dr-tag.warn {
  color: #d97706;
  background: #fff5e6;
}

.brand-points li {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  color: var(--text-2);
  margin-bottom: 9px;
}

.brand-points .el-icon {
  color: var(--accent);
}

/* 右侧 */
.form-side {
  padding: 54px 46px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: #fff;
}

.form-side h2 {
  font-size: 23px;
  letter-spacing: -0.3px;
  margin-bottom: 6px;
}

.sub {
  font-size: 13px;
  color: var(--text-3);
  margin-bottom: 26px;
}

.form-extra {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.link {
  font-size: 13px;
  color: var(--primary);
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.link:hover {
  opacity: 0.75;
}

.submit-btn {
  width: 100%;
  height: 46px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 3px;
  border-radius: 12px;
}

.demo-box {
  margin-top: 26px;
  padding-top: 20px;
  border-top: 1px dashed var(--border);
}

.demo-box p {
  font-size: 12px;
  color: var(--text-3);
  margin-bottom: 10px;
}

.demo-btns {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.demo-btns button {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 12px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text-2);
  font-size: 12.5px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;
  font-family: inherit;
}

.demo-btns button:hover {
  border-color: #c9d8fd;
  background: var(--primary-soft);
  color: var(--primary);
}

@media (max-width: 860px) {
  .login-card {
    grid-template-columns: 1fr;
    max-width: 460px;
  }
  .brand-side {
    display: none;
  }
  .form-side {
    padding: 36px 26px;
  }
}
</style>
