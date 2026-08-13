<template>
  <div class="ocr-search-container">
    <!-- 头部 -->
    <div class="page-header">
      <div class="header-left">
        <h2>🖼️ 智能相册OCR检索系统</h2>
        <p class="sub-title">上传文件 → 自动提取文本 → 关键词检索</p>
      </div>
      <div class="header-right">
        <el-tag type="success" size="large" v-if="allData.length > 0">
          📚 共 {{ allData.length }} 个文档
        </el-tag>
      </div>
    </div>

    <!-- 上传区域 -->
    <div class="card upload-card">
      <div class="card-body">
        <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :limit="50"
            multiple
            :on-change="handleFileChange"
            :on-remove="handleFileRemove"
            :on-exceed="handleExceed"
            accept=".pdf,.png,.jpg,.jpeg,.txt,.docx,.zip"
            drag
            class="upload-dragger"
            :show-file-list="false"
        >
          <div class="upload-content">
            <div class="upload-icon">
              <el-icon><UploadFilled /></el-icon>
            </div>
            <div class="upload-text">
              <span class="main-text">拖拽文件到此处，或点击上传</span>
              <span class="sub-text">支持 PDF / 图片 / TXT / Word / ZIP压缩包，单次最多50个文件</span>
            </div>
          </div>
        </el-upload>

        <!-- 自定义文件列表 -->
        <div v-if="fileList.length > 0" class="file-list-section">
          <div class="file-list-header">
            <span class="file-list-title">📎 已选择 {{ fileList.length }} 个文件</span>
            <span class="file-list-hint">点击 × 可移除单个文件</span>
          </div>
          <div class="file-list-grid">
            <div
                v-for="(file, index) in fileList"
                :key="file.uid || index"
                class="file-item"
                :class="{
                  'file-item-error': file.error,
                  'file-item-zip': file.name && file.name.toLowerCase().endsWith('.zip')
                }"
            >
              <div class="file-icon">
                <span class="file-emoji">{{ getFileEmoji(file.name) }}</span>
              </div>
              <div class="file-info">
                <div class="file-name" :title="file.name">{{ file.name }}</div>
                <div class="file-size">{{ formatFileSize(file.size || 0) }}</div>
                <div v-if="file.zipFileCount" class="file-zip-info">
                  📦 包含 {{ file.zipFileCount }} 个文件
                </div>
              </div>
              <div class="file-status">
                <el-tag v-if="file.fromCache" size="small" type="success" hit>缓存</el-tag>
                <el-tag v-else-if="file.duplicate" size="small" type="warning" hit>重复</el-tag>
                <el-tag v-else-if="file.error" size="small" type="danger" hit>失败</el-tag>
                <el-tag v-else-if="file.processed" size="small" type="info" hit>已处理</el-tag>
                <el-tag v-else-if="file.isZip" size="small" type="warning" hit>ZIP</el-tag>
              </div>
              <div class="file-remove" @click="removeFile(index)">
                <el-icon><Close /></el-icon>
              </div>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="action-bar">
          <el-button
              type="primary"
              @click="startProcess"
              :disabled="fileList.length === 0 || processing"
              size="large"
          >
            <template v-if="!processing">
              🚀 开始处理 ({{ fileList.length }}个文件)
            </template>
            <template v-else>
      <span class="btn-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        处理中 {{ progress }}%
      </span>
            </template>
          </el-button>
          <el-button @click="clearAll" :disabled="processing" size="large">
            🗑️ 清空全部
          </el-button>
          <el-button type="warning" @click="clearAllCache" :disabled="processing" plain size="large">
            ⚙️ 清空缓存
          </el-button>
        </div>

        <!-- 进度条 -->
        <div v-if="processing || progress > 0" class="progress-section">
          <el-progress
              :percentage="progress"
              :status="progress === 100 ? 'success' : ''"
              :text-inside="true"
              :stroke-width="24"
          />
          <div class="progress-info">
            <span>{{ progressText }}</span>
            <span v-if="processing">{{ completedCount }}/{{ totalCount }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 搜索区域 - 实时搜索 -->
    <div class="card search-card">
      <div class="card-body">
        <div class="search-bar">
          <el-input
              v-model="keyword"
              placeholder="🔎 输入关键词实时搜索文档内容..."
              clearable
              size="large"
              @input="handleSearch"
              @clear="resetSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
            <template #suffix v-if="keyword && isSearching">
              <el-icon class="is-loading"><Loading /></el-icon>
            </template>
          </el-input>
        </div>
        <div class="search-stats">
          <span>📊 共 <strong>{{ searchResults.length }}</strong> 条结果</span>
          <span v-if="cacheCount > 0">| ⚡ 缓存命中 <strong>{{ cacheCount }}</strong> 条</span>
          <span v-if="duplicateCount > 0">| 🔄 重复文件 <strong>{{ duplicateCount }}</strong> 个</span>
          <span v-if="keyword">| 🔍 关键词: <el-tag size="small" type="primary">{{ keyword }}</el-tag></span>
          <span v-if="keyword && searchResults.length === 0 && !isSearching">| 😅 未找到匹配结果</span>
        </div>
      </div>
    </div>

    <!-- 结果展示 -->
    <div class="card result-card">
      <div class="card-header">
        <h3>📋 检索结果</h3>
        <span v-if="searchResults.length > 0" class="header-count">
          共 {{ searchResults.length }} 条记录
        </span>
        <span v-else class="header-count">暂无数据</span>
      </div>

      <div class="result-body">
        <div v-if="searchResults.length === 0" class="empty-state">
          <el-empty description="暂无检索结果，请上传文件并搜索" />
        </div>

        <div v-else class="result-list">
          <div
              v-for="item in searchResults"
              :key="item.id || item.imageId"
              class="result-item"
              :class="{ 'result-item-expanded': expandedId === item.id }"
              @click="toggleExpand(item.id)"
          >
            <!-- 缩略图 -->
            <div class="result-thumbnail-wrapper">
              <img
                  v-if="item.thumbnail && item.thumbnail.startsWith('data:')"
                  :src="item.thumbnail"
                  class="result-thumbnail"
                  alt="缩略图"
              />
              <div v-else class="result-thumbnail-placeholder">
                <span class="placeholder-emoji">{{ getFileEmoji(item.fileName) }}</span>
              </div>
            </div>

            <!-- 内容 -->
            <div class="result-content">
              <div class="result-meta">
                <el-tag size="small" type="info">第 {{ item.pageNum || 0 }} 页</el-tag>
                <el-tag size="small" type="success" v-if="item.fromCache">缓存</el-tag>
                <el-tag size="small" type="warning" v-if="item.duplicate">重复</el-tag>
                <el-tag size="small" type="warning" v-if="item.matchType === '模糊召回'">模糊召回</el-tag>
                <el-tag size="small" type="danger" v-if="item.matchType === '精准匹配'">精准匹配</el-tag>
                <span class="file-name" :title="item.fileName">{{ item.fileName || '未命名' }}</span>
              </div>

              <div
                  class="result-text"
                  :class="{ 'result-text-expanded': expandedId === item.id }"
              >
                <span v-html="highlightText(item.ocrText, keyword)" />
              </div>

              <div class="expand-hint">
                <span v-if="expandedId === item.id">▲ 点击收起</span>
                <span v-else>▼ 点击展开查看全部</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { UploadFilled, Search, Close, Loading } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import JSZip from 'jszip'
import {
  uploadOcrImage,
  fuzzySearch,
  exactMatchById,
  deleteOcrRecord,
  clearAllOcrData  // 🔥 新增：清空数据库接口
} from '@/api/ocrSearch'
import { saveCache, searchCache, getAllCache, clearCache, deleteCache } from '@/utils/cacheDB'

export default {
  name: 'OcrSearch',
  components: { UploadFilled, Search, Close, Loading },
  data() {
    return {
      fileList: [],
      processing: false,
      progress: 0,
      progressText: '',
      completedCount: 0,
      totalCount: 0,
      keyword: '',
      searchResults: [],
      allData: [],
      isSearchMode: false,
      isSearching: false,
      maxFiles: 50,
      expandedId: null,
    }
  },
  computed: {
    cacheCount() {
      return this.searchResults.filter(item => item.fromCache).length
    },
    duplicateCount() {
      return this.searchResults.filter(item => item.duplicate).length
    }
  },
  mounted() {
    this.loadAllCachedData()
  },
  methods: {
    // ===== 展开/收起 =====
    toggleExpand(id) {
      this.expandedId = this.expandedId === id ? null : id
    },

    // ===== 工具方法 =====
    getFileEmoji(fileName) {
      if (!fileName) return '📄'
      const ext = fileName.toLowerCase().split('.').pop()
      const map = {
        'pdf': '📄',
        'doc': '📝',
        'docx': '📝',
        'txt': '📃',
        'jpg': '🖼️',
        'jpeg': '🖼️',
        'png': '🖼️',
        'gif': '🖼️',
        'bmp': '🖼️',
        'xls': '📊',
        'xlsx': '📊',
        'ppt': '📽️',
        'pptx': '📽️',
        'zip': '📦',
        'rar': '📦',
        '7z': '📦',
      }
      return map[ext] || '📄'
    },

    formatFileSize(bytes) {
      if (!bytes || bytes === 0) return '0B'
      if (bytes < 1024) return bytes + 'B'
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + 'KB'
      return (bytes / (1024 * 1024)).toFixed(1) + 'MB'
    },

    // ===== 🔥 ZIP 文件解压 =====
    async extractZipFile(zipFile) {
      try {
        const zip = await JSZip.loadAsync(zipFile)
        const files = []

        for (const [path, file] of Object.entries(zip.files)) {
          if (file.dir || path.startsWith('__MACOSX') || path.startsWith('.')) {
            continue
          }

          const ext = path.toLowerCase().split('.').pop()
          const supportedExts = ['pdf', 'txt', 'docx', 'jpg', 'jpeg', 'png', 'gif', 'bmp']
          if (!supportedExts.includes(ext)) {
            continue
          }

          try {
            const blob = await file.async('blob')
            const fileName = path.split('/').pop() || path
            const fileObj = new File([blob], fileName, { type: blob.type })
            files.push(fileObj)
          } catch (e) {
            console.warn('解压文件失败:', path, e)
          }
        }

        return files
      } catch (error) {
        console.error('解压ZIP失败:', error)
        ElMessage.error('ZIP 文件解压失败，请检查文件是否损坏')
        return []
      }
    },

    // ===== 文件处理 =====
    async handleFileChange(file) {
      if (this.processing) {
        ElMessage.warning('正在处理中，请等待完成')
        return
      }
      if (this.fileList.length >= this.maxFiles) {
        ElMessage.warning(`单次最多上传 ${this.maxFiles} 个文件`)
        return
      }

      const isZip = file.name && file.name.toLowerCase().endsWith('.zip')

      if (isZip) {
        try {
          const extractedFiles = await this.extractZipFile(file.raw)
          if (extractedFiles.length === 0) {
            ElMessage.warning('ZIP 文件中没有找到支持的文件类型')
            return
          }

          let addedCount = 0
          for (const extractedFile of extractedFiles) {
            if (this.fileList.length >= this.maxFiles) {
              break
            }
            const exists = this.fileList.some(f =>
                f.name === extractedFile.name && f.size === extractedFile.size
            )
            if (!exists) {
              const uploadFile = {
                name: extractedFile.name,
                size: extractedFile.size,
                type: extractedFile.type,
                raw: extractedFile,
                uid: `extracted_${Date.now()}_${Math.random()}`,
                percentage: 0,
                status: 'ready',
                fromZip: file.name
              }
              this.fileList.push(uploadFile)
              addedCount++
            }
          }

          this.fileList = this.fileList.filter(f =>
              !(f.name === file.name && f.size === file.size)
          )

          ElMessage.success(`✅ 从 ${file.name} 解压出 ${addedCount} 个文件`)
        } catch (error) {
          console.error('处理ZIP失败:', error)
          ElMessage.error('ZIP 文件处理失败')
        }
        return
      }

      const exists = this.fileList.some(f =>
          f.name === file.name && f.size === file.size
      )
      if (!exists) {
        this.fileList.push({
          ...file,
          uid: file.uid || `file_${Date.now()}_${Math.random()}`
        })
      }
    },

    removeFile(index) {
      this.fileList.splice(index, 1)
    },

    handleFileRemove(file) {
      this.fileList = this.fileList.filter(f => f.uid !== file.uid)
    },

    handleExceed() {
      ElMessage.warning(`单次最多上传 ${this.maxFiles} 个文件`)
    },

    clearAll() {
      this.fileList = []
      this.progress = 0
      this.searchResults = []
      this.allData = []
      this.keyword = ''
      this.isSearchMode = false
      this.completedCount = 0
      this.totalCount = 0
      this.expandedId = null
      if (this.$refs.uploadRef) {
        this.$refs.uploadRef.clearFiles()
      }
    },

    // ===== 🔥 清空缓存 + 清空数据库 =====
    async clearAllCache() {
      try {
        await ElMessageBox.confirm(
            '⚠️ 确定要清空所有缓存和数据库数据吗？\n此操作不可恢复！',
            '警告',
            {
              confirmButtonText: '确定清空',
              cancelButtonText: '取消',
              type: 'warning',
            }
        )

        // 1. 清空前端 IndexedDB 缓存
        await clearCache()
        console.log('✅ 前端缓存已清空')

        // 2. 清空后端数据库
        try {
          const res = await clearAllOcrData()
          if (res.success) {
            console.log('✅ 数据库已清空')
          } else {
            console.warn('数据库清空失败:', res.message)
          }
        } catch (error) {
          console.warn('数据库清空接口调用失败:', error)
          ElMessage.warning('数据库清空失败，请手动执行 SQL')
        }

        // 3. 清空页面数据
        this.allData = []
        this.searchResults = []
        this.isSearchMode = false
        this.expandedId = null
        this.fileList = []
        if (this.$refs.uploadRef) {
          this.$refs.uploadRef.clearFiles()
        }

        ElMessage.success('✅ 缓存和数据已清空，请重新上传文件')
      } catch {
        // 用户取消
      }
    },

    // ===== 生成缩略图 =====
    generateThumbnail(file) {
      return new Promise((resolve) => {
        const fileType = file.type || ''
        const fileName = file.name || ''
        const isPdf = fileType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')
        const isImage = fileType.startsWith('image/') || /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(fileName)

        if (isImage) {
          const reader = new FileReader()
          reader.onload = (e) => {
            const img = new Image()
            img.onload = () => {
              const canvas = document.createElement('canvas')
              const maxSize = 200
              let width = img.width
              let height = img.height
              if (width > height) {
                if (width > maxSize) {
                  height = height * (maxSize / width)
                  width = maxSize
                }
              } else {
                if (height > maxSize) {
                  width = width * (maxSize / height)
                  height = maxSize
                }
              }
              canvas.width = width
              canvas.height = height
              const ctx = canvas.getContext('2d')
              ctx.drawImage(img, 0, 0, width, height)
              resolve(canvas.toDataURL('image/jpeg', 0.7))
            }
            img.onerror = () => {
              resolve(this.getDefaultThumbnail(isPdf))
            }
            img.src = e.target.result
          }
          reader.onerror = () => {
            resolve(this.getDefaultThumbnail(isPdf))
          }
          reader.readAsDataURL(file)
        } else {
          resolve(this.getDefaultThumbnail(isPdf))
        }
      })
    },

    getDefaultThumbnail(isPdf) {
      const canvas = document.createElement('canvas')
      canvas.width = 200
      canvas.height = 200
      const ctx = canvas.getContext('2d')

      const gradient = ctx.createLinearGradient(0, 0, 200, 200)
      if (isPdf) {
        gradient.addColorStop(0, '#f44336')
        gradient.addColorStop(1, '#d32f2f')
      } else {
        gradient.addColorStop(0, '#42a5f5')
        gradient.addColorStop(1, '#1565c0')
      }
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 200, 200)

      ctx.fillStyle = 'white'
      ctx.font = '100px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(isPdf ? '📄' : '📎', 100, 100)

      ctx.font = '24px Arial'
      ctx.fillStyle = 'rgba(255,255,255,0.8)'
      ctx.fillText(isPdf ? 'PDF' : 'FILE', 100, 160)

      return canvas.toDataURL('image/png')
    },

    // ===== 加载缓存 =====
    async loadAllCachedData() {
      try {
        const data = await getAllCache()
        if (data.length > 0) {
          this.allData = data.map((item, index) => ({
            ...item,
            id: item.id || item.imageId || `cache_${Date.now()}_${index}`,
            fromCache: true
          }))
          if (!this.isSearchMode && this.searchResults.length === 0) {
            this.searchResults = this.allData
          }
          console.log(`✅ 自动加载了 ${data.length} 条缓存数据`)
        }
      } catch (error) {
        console.error('加载缓存失败:', error)
      }
    },

    // ===== 处理单个文件 =====
    async processSingleFile(file, index) {
      let fileData = file.raw || file

      if (!(fileData instanceof File)) {
        return {
          id: `error_${Date.now()}_${index}`,
          fileName: file.name,
          ocrText: '❌ 文件数据无效',
          pageNum: index,
          fromCache: false,
          error: true
        }
      }


      // 🔥 1. 先检查前端缓存
      const cached = await searchCache(file.name)
      if (cached && cached.length > 0) {
        const cachedItem = cached[0]
        return {
          ...cachedItem,
          id: cachedItem.id || cachedItem.imageId || `cache_${Date.now()}_${index}`,
          fromCache: true,
          duplicate: true,
          fileName: file.name
        }
      }

      // 🔥 2. 检查本次上传列表中是否有相同内容的文件（通过文件大小 + 文件名判断）
      // 对于 TXT 文件，内容相同但文件名不同，无法判断，只能依赖后端
      // 但可以检查是否完全相同的文件（同名+同大小）
      const duplicateInList = this.fileList.some((f, i) =>
          i !== index &&
          f.name === file.name &&
          f.size === file.size &&
          f.raw && file.raw
      )
      if (duplicateInList) {
        return {
          id: `dup_${Date.now()}_${index}`,
          fileName: file.name,
          ocrText: '🔄 本次上传重复文件',
          pageNum: index,
          fromCache: false,
          duplicate: true,
          error: false
        }
      }

      const thumbnail = await this.generateThumbnail(fileData)

      try {
        const res = await uploadOcrImage(fileData, thumbnail, index)

        if (res && res.success) {
          await saveCache(file.name, {
            id: res.id,
            text: res.text,
            pageNum: res.pageNum,
            thumbnail: res.thumbnail || thumbnail
          })

          return {
            id: res.id || `result_${Date.now()}_${index}`,
            fileName: file.name,
            ocrText: res.text || '（空内容）',
            pageNum: res.pageNum || 0,
            thumbnail: res.thumbnail || thumbnail,
            fromCache: false,
            duplicate: res.duplicate || false
          }
        } else {
          // 🔥 检查是否是重复错误
          if (res && res.message && res.message.includes('Duplicate entry')) {
            // 尝试重新查询获取已有数据
            try {
              // 直接返回缓存数据
              const fallbackCache = await searchCache(file.name)
              if (fallbackCache && fallbackCache.length > 0) {
                return {
                  ...fallbackCache[0],
                  id: fallbackCache[0].id || fallbackCache[0].imageId || `cache_${Date.now()}_${index}`,
                  fromCache: true,
                  duplicate: true,
                  fileName: file.name
                }
              }
            } catch (e) {
              // 忽略
            }

            return {
              id: `dup_${Date.now()}_${index}`,
              fileName: file.name,
              ocrText: '🔄 文件已存在（服务器）',
              pageNum: index,
              thumbnail: thumbnail,
              fromCache: false,
              duplicate: true,
              error: false
            }
          }

          return {
            id: `error_${Date.now()}_${index}`,
            fileName: file.name,
            ocrText: '识别失败: ' + (res?.message || '未知错误'),
            pageNum: index,
            thumbnail: thumbnail,
            fromCache: false,
            error: true
          }
        }
      } catch (error) {
        // 🔥 捕获异常，检查是否是重复错误
        if (error.response && error.response.data &&
            error.response.data.message &&
            error.response.data.message.includes('Duplicate entry')) {
          return {
            id: `dup_${Date.now()}_${index}`,
            fileName: file.name,
            ocrText: '🔄 文件已存在（服务器）',
            pageNum: index,
            thumbnail: thumbnail,
            fromCache: false,
            duplicate: true,
            error: false
          }
        }

        return {
          id: `error_${Date.now()}_${index}`,
          fileName: file.name,
          ocrText: '❌ ' + (error.message || '处理失败'),
          pageNum: index,
          fromCache: false,
          error: true
        }
      }
    },

    // ===== 开始批量处理 =====
    async startProcess() {
      if (this.fileList.length === 0) {
        ElMessage.warning('请先选择文件')
        return
      }

      if (this.fileList.length > this.maxFiles) {
        ElMessage.warning(`单次最多处理 ${this.maxFiles} 个文件，请分批上传`)
        return
      }

      this.processing = true
      this.progress = 0
      this.progressText = `准备处理 ${this.fileList.length} 个文件...`
      this.isSearchMode = false
      this.totalCount = this.fileList.length
      this.completedCount = 0
      this.expandedId = null

      const total = this.fileList.length
      const results = []

      const chunkSize = 3
      const chunks = []
      for (let i = 0; i < this.fileList.length; i += chunkSize) {
        chunks.push(this.fileList.slice(i, i + chunkSize))
      }

      for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
        const chunk = chunks[chunkIndex]
        this.progressText = `处理第 ${chunkIndex + 1}/${chunks.length} 批 (${chunk.length}个文件)...`

        const promises = chunk.map(async (file, index) => {
          try {
            const result = await this.processSingleFile(file, this.completedCount)
            file.processed = true
            file.fromCache = result.fromCache || false
            file.duplicate = result.duplicate || false
            file.error = result.error || false
            results.push(result)
          } catch (error) {
            console.error('处理失败:', file.name, error)
            file.error = true
            results.push({
              id: `error_${Date.now()}_${index}`,
              fileName: file.name,
              ocrText: '❌ ' + (error.message || '处理失败'),
              pageNum: index,
              fromCache: false,
              error: true
            })
          }

          this.completedCount++
          this.progress = Math.round((this.completedCount / total) * 100)
        })

        await Promise.all(promises)
      }

      this.processing = false
      this.progress = 100
      this.progressText = '✅ 全部处理完成！'

      const existingNames = new Set(this.allData.map(item => item.fileName))
      const newResults = results.filter(item => !existingNames.has(item.fileName))
      this.allData = [...this.allData, ...newResults]
      this.searchResults = this.allData

      const successCount = results.filter(r => !r.error).length
      const errorCount = results.filter(r => r.error).length
      const duplicateCount = results.filter(r => r.duplicate).length

      let msg = `处理完成！成功 ${successCount} 个`
      if (duplicateCount > 0) msg += `，重复 ${duplicateCount} 个`
      if (errorCount > 0) msg += `，失败 ${errorCount} 个`
      ElMessage.success(msg)
    },

    // ===== 🔥 实时搜索 =====
    async handleSearch() {
      const keyword = this.keyword.trim()

      if (!keyword) {
        this.searchResults = this.allData
        this.isSearchMode = false
        this.isSearching = false
        this.expandedId = null
        return
      }

      this.isSearchMode = true
      this.isSearching = true
      this.expandedId = null

      try {
        const cachedResults = await searchCache(keyword)
        if (cachedResults && cachedResults.length > 0) {
          this.searchResults = cachedResults.map((item, index) => ({
            ...item,
            id: item.id || item.imageId || `search_cache_${Date.now()}_${index}`,
            fromCache: true,
            matchType: '模糊召回'
          }))
          this.isSearching = false
          return
        }

        const res = await fuzzySearch(keyword)
        if (res.success && res.data && res.data.length > 0) {
          this.searchResults = res.data.map((item, index) => ({
            ...item,
            id: item.id || `search_result_${Date.now()}_${index}`,
            fromCache: false,
            matchType: '后端模糊召回'
          }))
        } else {
          this.searchResults = []
        }
      } catch (error) {
        console.error('搜索失败:', error)
        this.searchResults = []
      } finally {
        this.isSearching = false
      }
    },

    resetSearch() {
      this.keyword = ''
      this.searchResults = this.allData
      this.isSearchMode = false
      this.isSearching = false
      this.expandedId = null
    },

    highlightText(text, keyword) {
      if (!text || !keyword) return text || ''
      const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const regex = new RegExp(escaped, 'gi')
      return text.replace(regex, (match) => `<mark class="highlight">${match}</mark>`)
    },
  }
}
</script>

<style scoped>
/* ... 所有样式保持不变 ... */
.ocr-search-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
}
.page-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 4px 0;
}
.sub-title {
  color: #909399;
  font-size: 14px;
  margin: 0;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  margin-bottom: 20px;
}
.card-body {
  padding: 24px;
}

.upload-dragger :deep(.el-upload-dragger) {
  border: 2px dashed #d9d9d9;
  border-radius: 12px;
  padding: 40px 20px;
  transition: all 0.3s;
}
.upload-dragger :deep(.el-upload-dragger:hover) {
  border-color: #409EFF;
  background: #f5f9ff;
}
.upload-dragger :deep(.el-upload-dragger .el-upload-dragger__files) {
  display: none !important;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.upload-icon .el-icon {
  font-size: 52px;
  color: #409EFF;
}
.upload-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.upload-text .main-text {
  font-size: 16px;
  color: #303133;
}
.upload-text .sub-text {
  font-size: 13px;
  color: #909399;
}

.file-list-section {
  margin-top: 20px;
  border-top: 1px solid #ebeef5;
  padding-top: 16px;
}
.file-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.file-list-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}
.file-list-hint {
  font-size: 12px;
  color: #909399;
}

.file-list-grid {
  display: flex;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
  max-height: 60px;
  overflow-y: auto;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 8px;
  transition: all 0.2s;
  border: 1px solid transparent;
  position: relative;
}
.file-item:hover {
  background: #e8ecf1;
}
.file-item-error {
  border-color: #f56c6c;
  background: #fef0f0;
}
.file-item-zip {
  border-color: #e6a23c;
  background: #fdf6ec;
}
.file-item .file-icon .file-emoji {
  font-size: 24px;
}
.file-item .file-info {
  flex: 1;
  min-width: 0;
}
.file-item .file-name {
  font-size: 13px;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.file-item .file-size {
  font-size: 11px;
  color: #909399;
}
.file-item .file-zip-info {
  font-size: 11px;
  color: #e6a23c;
}
.file-item .file-status {
  flex-shrink: 0;
}
.file-item .file-remove {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  cursor: pointer;
  color: #909399;
  transition: all 0.2s;
}
.file-item .file-remove:hover {
  background: #f56c6c;
  color: #fff;
}

.action-bar {
  margin-top: 16px;
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.progress-section {
  margin-top: 16px;
}
.progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #909399;
  margin-top: 6px;
}

.search-bar {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}
.search-bar .el-input {
  flex: 1;
  min-width: 200px;
}
.search-stats {
  margin-top: 12px;
  font-size: 13px;
  color: #606266;
}
.search-stats strong {
  color: #409EFF;
}

.is-loading {
  animation: rotating 1s linear infinite;
}
@keyframes rotating {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #ebeef5;
  background: #fafbfc;
}
.card-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}
.header-count {
  font-size: 13px;
  color: #909399;
}

.result-body {
  padding: 16px 24px;
  max-height: 350px;
  overflow-y: auto;
}

.result-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.result-item {
  display: flex;
  gap: 16px;
  padding: 14px 16px;
  background: #fafbfc;
  border-radius: 10px;
  border: 1px solid #ebeef5;
  transition: all 0.2s;
  align-items: flex-start;
  cursor: pointer;
}
.result-item:hover {
  background: #f0f4ff;
  border-color: #409EFF;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.12);
}
.result-item-expanded {
  background: #f5f9ff;
  border-color: #409EFF;
}

.result-thumbnail-wrapper {
  flex-shrink: 0;
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  background: #f0f2f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.result-thumbnail {
  width: 80px;
  height: 80px;
  object-fit: cover;
}

.result-thumbnail-placeholder {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e8ecf1;
  font-size: 36px;
}

.result-content {
  flex: 1;
  min-width: 0;
}

.result-meta {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.file-name {
  font-size: 13px;
  color: #303133;
  font-weight: 500;
  max-width: 300px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.result-text {
  font-size: 14px;
  color: #606266;
  line-height: 1.8;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
  transition: all 0.3s ease;
}

.result-text-expanded {
  display: block !important;
  -webkit-line-clamp: unset !important;
  max-height: none !important;
  overflow: visible !important;
}

.result-text :deep(.highlight) {
  background: #ffd700;
  padding: 0 4px;
  border-radius: 2px;
  font-weight: bold;
}

.expand-hint {
  margin-top: 6px;
  font-size: 12px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 4px;
}
.expand-hint span {
  background: none;
  border: none;
  color: #909399;
  cursor: pointer;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
  transition: all 0.2s;
}
.expand-hint span:hover {
  color: #409EFF;
  background: #e8ecf1;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
}

@media (max-width: 768px) {
  .file-list-grid {
    grid-template-columns: 1fr;
  }
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  .search-bar {
    flex-direction: column;
  }
  .search-bar .el-input {
    width: 100%;
  }
  .result-item {
    flex-direction: column;
    align-items: center;
  }
  .result-thumbnail-wrapper {
    width: 60px;
    height: 60px;
  }
  .result-thumbnail {
    width: 60px;
    height: 60px;
  }
  .result-thumbnail-placeholder {
    width: 60px;
    height: 60px;
    font-size: 28px;
  }
  .file-name {
    max-width: 150px;
  }
}
.btn-loading {
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-loading .is-loading {
  animation: rotating 1s linear infinite;
}
</style>