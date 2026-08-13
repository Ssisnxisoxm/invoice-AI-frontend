<template>
  <div id="app">
    <!-- 顶部导航 -->
    <div class="app-header">
      <div class="logo">📊 智能文档处理系统</div>
      <div class="tabs">
        <div
            class="tab-item"
            :class="{ active: activeTab === 'invoice' }"
            @click="activeTab = 'invoice'"
        >
          📄 发票识别
        </div>
        <div
            class="tab-item"
            :class="{ active: activeTab === 'ocr' }"
            @click="activeTab = 'ocr'"
        >
          🖼️ OCR检索
        </div>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="app-content">
      <BudgetList v-if="activeTab === 'invoice'" />
      <OcrSearch v-else-if="activeTab === 'ocr'" />
    </div>
  </div>
</template>

<script>
import BudgetList from './components/BudgetList.vue'
import OcrSearch from './components/OcrSearch.vue'

export default {
  name: 'App',
  components: {
    BudgetList,
    OcrSearch
  },
  data() {
    return {
      activeTab: 'ocr' // 'invoice' | 'ocr'
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  width: 100%;
}

#app {
  font-family: 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: #f0f2f5;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: #fff;
  padding: 0 40px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  flex-shrink: 0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.tabs {
  display: flex;
  gap: 0;
  height: 100%;
}

.tab-item {
  padding: 0 24px;
  height: 100%;
  display: flex;
  align-items: center;
  font-size: 15px;
  color: #606266;
  cursor: pointer;
  border-bottom: 3px solid transparent;
  transition: all 0.2s;
  user-select: none;
}

.tab-item:hover {
  color: #409EFF;
  background: #f5f7fa;
}

.tab-item.active {
  color: #409EFF;
  border-bottom-color: #409EFF;
  font-weight: 500;
}

.app-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}
</style>