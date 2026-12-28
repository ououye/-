import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginApi } from '@/api'

const TOKEN_KEY = 'YB_TOKEN'
const USER_KEY = 'YB_USER'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')
  const userInfo = ref(JSON.parse(localStorage.getItem(USER_KEY) || 'null'))
  const loading = ref(false)

  const isLogin = computed(() => !!token.value)
  const nickname = computed(() => userInfo.value?.nickname || '未登录')
  const role = computed(() => userInfo.value?.role || '')
  const isAdmin = computed(() => role.value === '管理员')

  async function login(form) {
    loading.value = true
    try {
      const data = await loginApi(form)
      token.value = data.token
      userInfo.value = data.user
      localStorage.setItem(TOKEN_KEY, data.token)
      localStorage.setItem(USER_KEY, JSON.stringify(data.user))
      return data
    } finally {
      loading.value = false
    }
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  return { token, userInfo, loading, isLogin, nickname, role, isAdmin, login, logout }
})
