// src/utils/request.js
import axios from 'axios'
import { ElMessage } from 'element-plus'

// 从 settings.js 里读取后端地址
import settings from '@/setting'
const host = settings.host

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
    config => config,
    error => Promise.reject(error)
)

// 响应拦截器
request.interceptors.response.use(
    response => {
        // 如果后端直接返回数据，不是 {code,data} 这种结构
        // 就直接 return response.data
        return response.data
    },
    error => {
        if (error.response) {
            const status = error.response.status
            if (status === 404) {
                ElMessage.error('接口不存在')
            } else if (status === 500) {
                ElMessage.error('服务器错误')
            } else {
                ElMessage.error(error.response.data?.message || '请求失败')
            }
        } else {
            ElMessage.error('网络异常，请检查连接')
        }
        return Promise.reject(error)
    }
)

export default request