import request from '@/utils/request'

/**
 * 上传单个文件
 */
export const uploadOcrImage = (file, thumbnail, pageNum = 0) => {
    const formData = new FormData()
    formData.append('file', file)
    if (thumbnail) formData.append('thumbnail', thumbnail)
    formData.append('pageNum', pageNum)

    return request({
        url: '/ocr/upload',
        method: 'post',
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}

/**
 * 批量上传文件
 */
export const uploadOcrBatch = (files) => {
    const formData = new FormData()
    files.forEach((file, index) => {
        formData.append('files', file.raw || file)
    })

    return request({
        url: '/ocr/upload/batch',
        method: 'post',
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data'
        },
        timeout: 120000  // 批量上传超时2分钟
    })
}

/**
 * 模糊检索
 */
export const fuzzySearch = (keyword) => {
    return request({
        url: '/ocr/search/fuzzy',
        method: 'get',
        params: { q: keyword }
    })
}

/**
 * 精准匹配 - 根据ID
 */
export const exactMatchById = (id) => {
    return request({
        url: `/ocr/search/exact/${id}`,
        method: 'get'
    })
}

/**
 * 精准匹配 - 根据关键词
 */
export const exactSearch = (keyword) => {
    return request({
        url: '/ocr/search/exact',
        method: 'get',
        params: { q: keyword }
    })
}

/**
 * 删除记录
 */
export const deleteOcrRecord = (id) => {
    return request({
        url: `/ocr/delete/${id}`,
        method: 'delete'
    })
}

/**
 * 获取列表
 */
export const getOcrImageList = () => {
    return request({
        url: '/ocr/list',
        method: 'get'
    })
}

/**
 * 清空所有OCR数据
 */
export const clearAllOcrData = () => {
    return request({
        url: '/ocr/clear-all',
        method: 'delete'
    })
}