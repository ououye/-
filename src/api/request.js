import axios from 'axios'
import { ElMessage } from 'element-plus'
import { mockAdapter } from '@/mock'

/**
 * Axios 实例（对接 Mock 适配器）
 * 接入真实后端时：删掉 adapter 一行，并把 baseURL 改成后端地址即可
 */
const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
  adapter: mockAdapter,
  headers: { 'Content-Type': 'application/json;charset=utf-8' }
})

request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('YB_TOKEN')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

request.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code === 0) return res.data
    ElMessage.error(res.message || '操作失败')
    return Promise.reject(new Error(res.message || '操作失败'))
  },
  (error) => {
    ElMessage.error(error.message || '网络异常，请稍后重试')
    return Promise.reject(error)
  }
)

export default request
