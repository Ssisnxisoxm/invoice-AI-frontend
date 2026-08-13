const DB_NAME = 'OcrCacheDB'
const STORE_NAME = 'ocrCache'
const DB_VERSION = 1

let dbInstance = null

const openDB = () => {
    return new Promise((resolve, reject) => {
        if (dbInstance) {
            resolve(dbInstance)
            return
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION)

        request.onerror = () => {
            reject(new Error('打开数据库失败'))
        }

        request.onsuccess = () => {
            dbInstance = request.result
            resolve(dbInstance)
        }

        request.onupgradeneeded = (event) => {
            const db = event.target.result
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, { keyPath: 'fileName' })
                store.createIndex('textIndex', 'ocrText', { unique: false })
                store.createIndex('timestampIndex', 'timestamp', { unique: false })
            }
        }
    })
}

export const saveCache = async (fileName, data) => {
    const db = await openDB()
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite')
        const store = transaction.objectStore(STORE_NAME)
        const request = store.put({
            fileName,
            ocrText: data.text || '',
            pageNum: data.pageNum || 0,
            thumbnail: data.thumbnail || '',
            imageId: data.id || '',
            timestamp: Date.now()
        })
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
    })
}

export const getCache = async (fileName) => {
    const db = await openDB()
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly')
        const store = transaction.objectStore(STORE_NAME)
        const request = store.get(fileName)
        request.onsuccess = () => resolve(request.result || null)
        request.onerror = () => reject(request.error)
    })
}

export const deleteCache = async (fileName) => {
    const db = await openDB()
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite')
        const store = transaction.objectStore(STORE_NAME)
        const request = store.delete(fileName)
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
    })
}

export const searchCache = async (keyword) => {
    const db = await openDB()
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly')
        const store = transaction.objectStore(STORE_NAME)
        const request = store.getAll()
        request.onsuccess = () => {
            const all = request.result || []
            const results = all.filter(item =>
                item.ocrText && item.ocrText.includes(keyword)
            )
            resolve(results)
        }
        request.onerror = () => reject(request.error)
    })
}

export const getAllCache = async () => {
    const db = await openDB()
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly')
        const store = transaction.objectStore(STORE_NAME)
        const request = store.getAll()
        request.onsuccess = () => resolve(request.result || [])
        request.onerror = () => reject(request.error)
    })
}

export const clearCache = async () => {
    const db = await openDB()
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite')
        const store = transaction.objectStore(STORE_NAME)
        const request = store.clear()
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
    })
}