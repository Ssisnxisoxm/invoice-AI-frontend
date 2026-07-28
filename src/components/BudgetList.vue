<template>
  <div class="budget-container">
    <!-- 头部 -->
    <div class="page-header">
      <h2>📄 发票智能识别与填单</h2>
      <p class="sub-title">上传发票文件，AI 自动识别并填充表单</p>
    </div>

    <!-- ===== 上半部分：识别区 + 表单 ===== -->
    <div class="card">
      <div class="card-body">
        <!-- 上传区域 -->
        <div class="upload-area">
          <el-upload
              ref="uploadRef"
              :auto-upload="false"
              :limit="1"
              :on-change="handleFileChange"
              :on-remove="handleFileRemove"
              accept=".pdf,.png,.jpg,.jpeg"
              drag
          >
            <div style="padding: 20px 0">
              <el-icon style="font-size: 48px; color: #409EFF"><UploadFilled /></el-icon>
              <div style="margin-top: 10px; font-size: 14px; color: #666">
                拖拽或点击上传发票文件（支持 PDF / 图片）
              </div>
              <div v-if="selectedFile" style="margin-top: 10px; font-size: 13px; color: #67C23A">
                ✅ 已选择：{{ selectedFile.name }}
              </div>
            </div>
          </el-upload>
        </div>

        <!-- 表单 -->
        <div class="form-area">
          <div class="form-header">
            <h3>
              📋 发票信息
            </h3>
            <el-tag v-if="isRecognizing" type="warning" size="small">
              ⏳ 识别中
            </el-tag>
            <el-tag v-else-if="isAiFilled && hasFormData" type="success" size="small">
              ✅ 已填 {{ filledCount }} 个字段
            </el-tag>
          </div>

          <el-form :model="formData" label-width="120px" label-position="left" size="default">
            <el-row :gutter="20">
              <el-col :xs="24" :sm="12">
                <el-form-item label="发票号码">
                  <el-input v-model="formData.invoiceNumber" :readonly="isRecognizing" placeholder="请输入或等待识别..." />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12">
<!--                <el-form-item label="开票日期">-->
<!--                  <el-input v-model="formData.issueDate" :readonly="isRecognizing" placeholder="请输入或等待识别..." />-->
<!--                </el-form-item>-->
                <el-form-item label="开票日期">
                  <el-date-picker
                      v-model="formData.issueDate"
                      type="date"
                      placeholder="请选择日期"
                      format="YYYY-MM-DD"
                      value-format="YYYY-MM-DD"
                      :disabled="isRecognizing"
                      style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :xs="24" :sm="12">
                <el-form-item label="购买方名称">
                  <el-input v-model="formData.buyerName" :readonly="isRecognizing" placeholder="请输入或等待识别..." />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12">
                <el-form-item label="购买方税号">
                  <el-input v-model="formData.buyerTaxId" :readonly="isRecognizing" placeholder="请输入或等待识别..." />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :xs="24" :sm="12">
                <el-form-item label="销售方名称">
                  <el-input v-model="formData.sellerName" :readonly="isRecognizing" placeholder="请输入或等待识别..." />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12">
                <el-form-item label="销售方税号">
                  <el-input v-model="formData.sellerTaxId" :readonly="isRecognizing" placeholder="请输入或等待识别..." />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :xs="24" :sm="8">
                <el-form-item label="价税合计">
                  <el-input v-model="formData.totalAmount" :readonly="isRecognizing" placeholder="请输入或等待识别...">
                    <template #append>元</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="8">
                <el-form-item label="金额">
                  <el-input v-model="formData.amount" :readonly="isRecognizing" placeholder="请输入或等待识别...">
                    <template #append>元</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="8">
                <el-form-item label="税额">
                  <el-input v-model="formData.taxAmount" :readonly="isRecognizing" placeholder="请输入或等待识别...">
                    <template #append>元</template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <div style="margin-top: 16px; text-align: center">
            <el-button type="success" @click="submitForm" :disabled="isRecognizing">✅ 提交填单</el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 下半部分：发票列表 ===== -->
    <div class="card" style="margin-top: 24px">
      <div class="card-header">
        <h3>📋 发票记录</h3>
        <span class="header-count">共 {{ total }} 条</span>
      </div>

      <div class="filter-area">
        <el-input
            v-model="filters.invoiceNumber"
            placeholder="发票号码"
            clearable
            style="width: 180px"
            @keyup.enter="search"
        />
        <el-input
            v-model="filters.buyerName"
            placeholder="购买方名称"
            clearable
            style="width: 180px"
            @keyup.enter="search"
        />
        <el-input
            v-model="filters.sellerName"
            placeholder="销售方名称"
            clearable
            style="width: 180px"
            @keyup.enter="search"
        />
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table :data="tableData" border stripe style="width: 100%" empty-text="暂无数据" v-loading="loading" height="300" max-height="300">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="invoiceNumber" label="发票号码" min-width="160" />
        <el-table-column prop="issueDate" label="开票日期" width="120">
          <template #default="{ row }">
            {{ $parseTime(row.issueDate,'{y}-{m}-{d}') }}
          </template>
        </el-table-column>
        <el-table-column prop="buyerName" label="购买方" min-width="160" />
        <el-table-column prop="sellerName" label="销售方" min-width="160" show-overflow-tooltip />
        <el-table-column prop="totalAmount" label="价税合计" width="120">
          <template #default="{ row }">
            {{ $moneyFilter(row.totalAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ $formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button type="danger" size="small" @click="handleDelete(row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
            background
            layout="prev, pager, next, total"
            :total="total"
            :page-size="pageSize"
            :current-page="pageNum"
            @current-change="handlePageChange"
        />
      </div>
    </div>

    <!-- ===== 识别中弹窗 ===== -->
    <el-dialog
        v-model="showLockDialog"
        title="⏳ 识别中"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        :show-close="false"
        width="400px"
        center
    >
      <div style="text-align: center; padding: 20px 0">
        <el-icon class="is-loading" style="font-size: 48px; color: #409EFF; margin-bottom: 16px">
          <Loading />
        </el-icon>
        <p style="font-size: 16px; color: #303133; margin: 0">
          {{ progressText || '正在识别中，请稍候...' }}
        </p>
        <p style="font-size: 13px; color: #909399; margin-top: 12px">
          ⚠️ 识别过程中请勿修改表单数据
        </p>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getBudgetList, aiExtractContract, submitInvoice, deleteInvoice } from '@/api/budget'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UploadFilled, Loading } from '@element-plus/icons-vue'
import {formatDate} from "@/utils/index.js";
import {parseTime} from "@/utils/base.js";

export default {
  name: 'BudgetList',
  components: { UploadFilled, Loading },
  data() {
    return {
      // ===== 文件识别 =====
      selectedFile: null,
      isRecognizing: false,
      progress: 0,
      progressText: '',
      showLockDialog: false,

      // ===== 表单数据 =====
      formData: {
        invoiceNumber: '',
        issueDate: '',
        buyerName: '',
        buyerTaxId: '',
        sellerName: '',
        sellerTaxId: '',
        totalAmount: '',
        amount: '',
        taxAmount: '',
        recognizedAt:"",
      },

      // ===== 列表查询 =====
      loading: false,
      tableData: [],
      pageNum: 1,
      pageSize: 10,
      total: 0,
      filters: {
        invoiceNumber: '',
        buyerName: '',
        sellerName: ''
      },
      isAiFilled: false,
    }
  },
  computed: {
    hasFormData() {
      return Object.values(this.formData).some(v => v && v.trim() !== '')
    },
    filledCount() {
      return Object.values(this.formData).filter(v => v && v.trim() !== '').length
    }
  },
  mounted() {
    this.search()
  },
  methods: {
    parseTime,
    formatDate,
    // ===== 文件上传 =====
    handleFileChange(file) {
      if (this.isRecognizing) {
        ElMessage.warning('正在识别中，请等待完成后再上传')
        this.$refs.uploadRef.clearFiles()
        return
      }

      // 清空 upload 组件的旧文件
      this.$refs.uploadRef.clearFiles()

      // 清空表单
      this.clearAllFields()

      this.selectedFile = file.raw
      this.startRecognition()
    },

    handleFileRemove() {
      if (this.isRecognizing) {
        ElMessage.warning('正在识别中，请等待完成')
        return
      }
      this.selectedFile = null
      this.clearAllFields()
    },

    // ===== 清空表单 =====
    clearAllFields() {
      this.formData = {
        invoiceNumber: '',
        issueDate: '',
        buyerName: '',
        buyerTaxId: '',
        sellerName: '',
        sellerTaxId: '',
        totalAmount: '',
        amount: '',
        taxAmount: ''
      }
      this.isAiFilled = false  // 🔥 重置标记
    },

    // ===== 识别流程 =====
    async startRecognition() {
      if (!this.selectedFile) {
        ElMessage.warning('请先选择文件')
        return
      }

      this.clearAllFields()

      this.isRecognizing = true
      this.progress = 0
      this.progressText = '正在解析文件...'
      this.showLockDialog = true

      try {
        const res = await aiExtractContract(this.selectedFile)
        if (res.success) {
          this.formData.recognizedAt = new Date().toISOString()
          this.isAiFilled = true
          await this.streamFillForm(res)
          ElMessage.success('识别完成！')
        } else {
          ElMessage.error('识别失败：' + res.message)
          this.showLockDialog = false
        }
      } catch (err) {
        console.error('识别失败', err)
        ElMessage.error('识别失败，请检查后端服务')
        this.showLockDialog = false
      } finally {
        this.isRecognizing = false
        this.progress = 100
        this.progressText = '✅ 识别完成'
        setTimeout(() => {
          this.showLockDialog = false
        }, 500)
      }
    },

    streamFillForm(data) {
      return new Promise((resolve) => {
        const fieldMap = [
          { key: 'invoiceNumber', label: '发票号码' },
          { key: 'issueDate', label: '开票日期' },
          { key: 'buyerName', label: '购买方名称' },
          { key: 'buyerTaxId', label: '购买方税号' },
          { key: 'sellerName', label: '销售方名称' },
          { key: 'sellerTaxId', label: '销售方税号' },
          { key: 'totalAmount', label: '价税合计' },
          { key: 'amount', label: '金额' },
          { key: 'taxAmount', label: '税额' }
        ]

        const fieldsToFill = fieldMap.filter(f => {
          const val = data[f.key]
          return val !== undefined && val !== null && val !== ''
        })

        if (fieldsToFill.length === 0) {
          this.progress = 100
          this.progressText = '✅ 识别完成（无数据）'
          resolve()
          return
        }

        let fieldIndex = 0
        const totalFields = fieldsToFill.length

        const fillNextField = () => {
          if (fieldIndex >= totalFields) {
            this.progress = 100
            this.progressText = '✅ 所有字段已填写完成'
            resolve()
            return
          }

          const field = fieldsToFill[fieldIndex]
          const key = field.key
          const fullText = String(data[key])
          const charPerTick = 2
          let charIndex = 0

          this.formData[key] = ''
          this.progressText = `正在输出 ${field.label}...`

          const typeInterval = setInterval(() => {
            if (charIndex >= fullText.length) {
              clearInterval(typeInterval)
              fieldIndex++
              this.progress = 10 + Math.min(80, (fieldIndex / totalFields) * 80)
              setTimeout(fillNextField, 200)
              return
            }
            const end = Math.min(charIndex + charPerTick, fullText.length)
            this.formData[key] = fullText.substring(0, end)
            charIndex = end
          }, 40)
        }

        fillNextField()
      })
    },

    // 日期格式化：2025年06月24日 → 2025-06-24
    formatDateString(dateStr) {
      if (!dateStr) return ''
      // 如果已经是 YYYY-MM-DD 格式，直接返回
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return dateStr
      }
      // 转换 "2025年06月24日" → "2025-06-24"
      const match = dateStr.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/)
      if (match) {
        const year = match[1]
        const month = match[2].padStart(2, '0')
        const day = match[3].padStart(2, '0')
        return `${year}-${month}-${day}`
      }
      return dateStr
    },

    // ===== 提交表单 =====
    submitForm() {
      if (this.isRecognizing) {
        ElMessage.warning('正在识别中，请等待完成')
        return
      }

      if (!this.formData.invoiceNumber && !this.formData.buyerName) {
        ElMessage.warning('请至少填写发票号码或购买方名称')
        return
      }

      const submitData = {
        ...this.formData,
        issueDate: this.formatDateString(this.formData.issueDate),
      }


      submitInvoice(submitData)
          .then(res => {
            if (res.success) {
              ElMessage.success('提交成功！')
              // 刷新列表
              this.search()
              // 清空表单和文件
              this.clearAllFields()
              this.selectedFile = null
              if (this.$refs.uploadRef) {
                this.$refs.uploadRef.clearFiles()
              }
            } else {
              ElMessage.error('提交失败：' + res.message)
            }
          })
          .catch(err => {
            console.error('提交失败', err)
            ElMessage.error('提交失败，请检查后端服务')
          })
    },

    // 删除记录
    handleDelete(id) {
      ElMessageBox.confirm('确定要删除这条记录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteInvoice(id)
            .then(res => {
              if (res.success) {
                ElMessage.success('删除成功！')
                this.search()  // 刷新列表
              } else {
                ElMessage.error('删除失败：' + res.message)
              }
            })
            .catch(err => {
              console.error('删除失败', err)
              ElMessage.error('删除失败，请检查后端服务')
            })
      }).catch(() => {
        // 用户取消
      })
    },

    // ===== 列表查询 =====
    search() {
      this.loading = true
      const params = {
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        ...this.filters
      }
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key]
        }
      })

      getBudgetList(params)
          .then(res => {
            this.tableData = res.records || []
            this.total = res.total || 0
          })
          .catch(err => {
            console.error('查询失败', err)
            ElMessage.error('查询失败，请检查后端服务')
          })
          .finally(() => {
            this.loading = false
          })
    },

    resetFilters() {
      this.filters = {
        invoiceNumber: '',
        buyerName: '',
        sellerName: ''
      }
      this.pageNum = 1
      this.search()
    },

    handlePageChange(page) {
      this.pageNum = page
      this.search()
    }
  }
}
</script>

<style scoped>
.budget-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  margin-bottom: 24px;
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

.card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}
.card-body {
  padding: 24px;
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

.upload-area {
  background: #fafbfc;
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  margin-bottom: 20px;
}

.form-area {
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}
.form-header {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.form-header h3 {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.filter-area {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px 24px;
  background: #fafbfc;
  border-bottom: 1px solid #ebeef5;
  align-items: center;
}

.pagination {
  padding: 16px 24px;
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid #ebeef5;
}

.is-loading {
  animation: rotate 1.2s linear infinite;
}
@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>