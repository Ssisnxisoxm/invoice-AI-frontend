import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'

// 引入格式化工具
import { moneyFilter } from '@/utils/count.js'
import { formatDate } from '@/utils/index.js'
import { parseTime } from '@/utils/base.js'

const app = createApp(App)

// 全局挂载到 Vue 实例上
app.config.globalProperties.$moneyFilter = moneyFilter
app.config.globalProperties.$formatDate = formatDate
app.config.globalProperties.$parseTime = parseTime

app.use(ElementPlus)
app.mount('#app')