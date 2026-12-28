<template>
  <div class="nf">
    <div class="nf-card">
      <span class="nf-code">404</span>
      <h1>这一页被借走了</h1>
      <p>你访问的页面不存在，或者已经下架。回首页继续逛逛吧。</p>
      <div class="nf-actions">
        <el-button type="primary" round @click="$router.push('/dashboard')">
          <el-icon class="el-icon--left"><House /></el-icon>回到看板
        </el-button>
        <el-button round @click="$router.back()">返回上一页</el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nf {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: radial-gradient(1000px 500px at 50% -10%, #e8effe, #f4f7fc 60%);
  padding: 24px;
}

.nf-card {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: var(--shadow);
  padding: 48px 56px;
  text-align: center;
  max-width: 460px;
}

.nf-code {
  font-size: 60px;
  font-weight: 800;
  letter-spacing: 4px;
  background: linear-gradient(120deg, #3b6ef6, #14b8a6);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  line-height: 1.1;
}

h1 {
  font-size: 20px;
  margin: 10px 0 8px;
  color: #16233a;
}

p {
  font-size: 13.5px;
  color: var(--text-2);
  line-height: 1.8;
  margin-bottom: 24px;
}

.nf-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}
</style>
