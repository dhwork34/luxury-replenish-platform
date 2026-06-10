<template>
  <div class="flex h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-blue-50">
    <aside class="w-64 bg-white/90 backdrop-blur-xl border-r border-slate-200/60 flex flex-col shadow-xl">
      <div class="p-6 border-b border-slate-200/50 bg-gradient-to-r from-blue-500/10 via-primary-500/5 to-transparent">
        <h1 class="text-xl font-bold bg-gradient-to-r from-primary-600 to-blue-500 bg-clip-text text-transparent">二奢销量预测与补货中台</h1>
        <p class="text-sm text-slate-500 mt-1 font-medium tracking-wide">Luxury Replenish Platform</p>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="flex-1 mt-4 border-none bg-transparent"
        mode="vertical"
        @select="handleMenuSelect"
      >
        <el-menu-item index="/" class="mx-3 rounded-xl mb-1 hover:bg-gradient-to-r hover:from-blue-50 hover:to-primary-50 transition-all duration-300">
          <template #icon><component :is="icons.Dashboard" class="w-5 h-5" /></template>
          <span class="font-medium">数据概览</span>
        </el-menu-item>
        <el-menu-item index="/data-import" class="mx-3 rounded-xl mb-1 hover:bg-gradient-to-r hover:from-blue-50 hover:to-primary-50 transition-all duration-300">
          <template #icon><component :is="icons.DataImport" class="w-5 h-5" /></template>
          <span class="font-medium">数据导入</span>
        </el-menu-item>
        <el-menu-item index="/data-validation" class="mx-3 rounded-xl mb-1 hover:bg-gradient-to-r hover:from-blue-50 hover:to-primary-50 transition-all duration-300">
          <template #icon><component :is="icons.Validation" class="w-5 h-5" /></template>
          <span class="font-medium">数据校验清洗</span>
        </el-menu-item>
        <el-menu-item index="/aggregation" class="mx-3 rounded-xl mb-1 hover:bg-gradient-to-r hover:from-blue-50 hover:to-primary-50 transition-all duration-300">
          <template #icon><component :is="icons.Aggregation" class="w-5 h-5" /></template>
          <span class="font-medium">货盘聚合</span>
        </el-menu-item>
        <el-menu-item index="/inventory" class="mx-3 rounded-xl mb-1 hover:bg-gradient-to-r hover:from-blue-50 hover:to-primary-50 transition-all duration-300">
          <template #icon><component :is="icons.Inventory" class="w-5 h-5" /></template>
          <span class="font-medium">库存归集</span>
        </el-menu-item>
        <el-menu-item index="/sales-forecast" class="mx-3 rounded-xl mb-1 hover:bg-gradient-to-r hover:from-blue-50 hover:to-primary-50 transition-all duration-300">
          <template #icon><component :is="icons.Forecast" class="w-5 h-5" /></template>
          <span class="font-medium">销量预测</span>
        </el-menu-item>
        <el-menu-item index="/replenish" class="mx-3 rounded-xl mb-1 hover:bg-gradient-to-r hover:from-blue-50 hover:to-primary-50 transition-all duration-300">
          <template #icon><component :is="icons.Replenish" class="w-5 h-5" /></template>
          <span class="font-medium">补货计算</span>
        </el-menu-item>
        <el-menu-item index="/monitoring" class="mx-3 rounded-xl mb-1 hover:bg-gradient-to-r hover:from-blue-50 hover:to-primary-50 transition-all duration-300">
          <template #icon><component :is="icons.Monitoring" class="w-5 h-5" /></template>
          <span class="font-medium">监控预警</span>
        </el-menu-item>
        <el-menu-item index="/configuration" class="mx-3 rounded-xl mb-1 hover:bg-gradient-to-r hover:from-blue-50 hover:to-primary-50 transition-all duration-300">
          <template #icon><component :is="icons.Configuration" class="w-5 h-5" /></template>
          <span class="font-medium">参数配置</span>
        </el-menu-item>
      </el-menu>
      <div class="p-4 border-t border-slate-200/50 bg-gradient-to-t from-slate-50/50 to-transparent">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-lg">
            <span class="text-white font-semibold">A</span>
          </div>
          <div>
            <p class="text-sm font-medium">管理员</p>
            <p class="text-xs text-gray-500">系统管理员</p>
          </div>
        </div>
      </div>
    </aside>
    <main class="flex-1 flex flex-col overflow-hidden">
      <header class="h-16 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 px-6 flex items-center justify-between shadow-sm">
        <div>
          <h2 class="text-lg font-bold text-slate-800">{{ currentTitle }}</h2>
          <p class="text-sm text-slate-500">{{ currentDate }}</p>
        </div>
        <div class="flex items-center gap-3">
          <el-button @click="refreshData" class="hover:scale-105 transition-transform duration-200" icon="Refresh">
            刷新数据
          </el-button>
          <el-button type="primary" @click="runFullProcess" class="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 border-none shadow-lg hover:shadow-xl transition-all duration-300">
            执行全流程
          </el-button>
        </div>
      </header>
      <div class="flex-1 overflow-auto p-6 bg-transparent">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Box as Dashboard,
  Upload as DataImport,
  Check as Validation,
  Folder as Aggregation,
  Briefcase as Inventory,
  ArrowUpBold as Forecast,
  ShoppingCart as Replenish,
  Bell as Monitoring,
  Setting as Configuration
} from '@element-plus/icons-vue'

const router = useRouter()
const activeMenu = ref('/')

const icons = {
  Dashboard,
  DataImport,
  Validation,
  Aggregation,
  Inventory,
  Forecast,
  Replenish,
  Monitoring,
  Configuration
}

const titleMap: Record<string, string> = {
  '/': '数据概览',
  '/data-import': '数据导入与预处理',
  '/data-validation': '数据校验与清洗',
  '/aggregation': '货盘聚合',
  '/inventory': '库存归集',
  '/sales-forecast': '销量预测',
  '/replenish': '补货计算',
  '/monitoring': '监控预警',
  '/configuration': '参数配置中心'
}

const currentTitle = computed(() => titleMap[router.currentRoute.value.path] || '数据概览')
const currentDate = computed(() => new Date().toLocaleDateString('zh-CN', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric',
  weekday: 'long'
}))

const handleMenuSelect = (index: string) => {
  activeMenu.value = index
  router.push(index)
}

const refreshData = () => {
  router.go(0)
}

const runFullProcess = () => {
  alert('正在执行全流程计算...')
}
</script>
