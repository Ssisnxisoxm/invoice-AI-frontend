// src/utils/request.js
import axios from 'axios'
import { ElMessage } from 'element-plus'

// 从 settings.js 里读取后端地址
import settings from '@/setting'
const host = settings.host

console.log('🔴 request.js 加载，host =', host)

// 创建 axios 实例，baseURL 就是用 settings.js 里的 host
const request = axios.create({
    baseURL: host,   // 这里就相当于写死了 'http://localhost:8080'
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json'
    }
})

// 请求拦截器
request.interceptors.request.use(
    config => {
        console.log('🔴🔴🔴 axios 请求拦截器:', config.method.toUpperCase(), config.baseURL + config.url)
        console.log('  - 请求头:', config.headers)
        console.log('  - 数据:', config.data)
        return config
    },
    error => {
        console.error('❌ 请求拦截器错误:', error)
        return Promise.reject(error)
    }
)

// 响应拦截器
request.interceptors.response.use(
    response => {
        console.log('✅ axios 响应:', response.status, response.config.url)
        console.log('  - 数据:', response.data)
        return response.data
    },
    error => {
        console.error('❌ axios 响应错误:', error)
        if (error.response) {
            console.error('  - 状态码:', error.response.status)
            console.error('  - 数据:', error.response.data)
        }
        return Promise.reject(error)
    }
)

export default request