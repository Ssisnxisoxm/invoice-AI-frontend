// src/api/budget.js
import request from '@/utils/request'

/**
 * 获取发票列表（分页查询）
 */
export function getBudgetList(params) {
    return request({
        url: '/api/budget/list',
        method: 'get',
        params
    })
}

/**
 * AI 识别发票
 */
export function aiExtractContract(file) {
    const formData = new FormData()
    formData.append('file', file)
    return request({
        url: '/api/budget/ai/extract',
        method: 'post',
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}

/**
 * 提交发票数据
 */
export function submitInvoice(data) {
    return request({
        url: '/api/budget/submit',
        method: 'post',
        data
    })
}

/**
 * 删除发票记录
 */
export function deleteInvoice(id) {
    return request({
        url: `/api/budget/delete/${id}`,
        method: 'delete'
    })
}