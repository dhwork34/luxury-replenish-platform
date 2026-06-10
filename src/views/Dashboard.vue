<template>
  <div class="space-y-6">
    <div class="grid grid-cols-4 gap-4">
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500 font-medium">商品总数</p>
            <p class="text-2xl font-bold text-slate-800 mt-1">{{ formatNumber(stats.totalProducts) }}</p>
          </div>
          <div class="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <Box class="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500 font-medium">总库存量</p>
            <p class="text-2xl font-bold text-slate-800 mt-1">{{ formatNumber(stats.totalStock) }}</p>
          </div>
          <div class="w-12 h-12 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
            <Briefcase class="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500 font-medium">今日预测销量</p>
            <p class="text-2xl font-bold text-slate-800 mt-1">{{ formatNumber(stats.todayForecast) }}</p>
          </div>
          <div class="w-12 h-12 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
            <ArrowUpBold class="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500 font-medium">预测准确率</p>
            <p class="text-2xl font-bold text-slate-800 mt-1">{{ (stats.accuracy * 100).toFixed(1) }}%</p>
          </div>
          <div class="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <Check class="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-6">
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-slate-100">
        <h3 class="text-lg font-semibold text-slate-800 mb-4">近30天预测趋势</h3>
        <div ref="trendChart" class="h-64"></div>
      </div>
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-slate-100">
        <h3 class="text-lg font-semibold text-slate-800 mb-4">库存分布</h3>
        <div ref="inventoryChart" class="h-64"></div>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-6">
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-slate-100">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-slate-800">补货缺口</h3>
          <span class="text-red-500 font-bold">{{ formatNumber(stats.replenishGap) }}</span>
        </div>
        <div ref="replenishChart" class="h-48"></div>
      </div>
      <div class="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-slate-100">
        <h3 class="text-lg font-semibold text-slate-800 mb-4">预警概览</h3>
        <div class="space-y-4">
          <div class="flex items-center justify-between p-3 bg-gradient-to-r from-red-50 to-rose-50 rounded-xl">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
              <span class="text-slate-700">红色预警</span>
            </div>
            <span class="font-bold text-red-600">{{ pendingRedAlerts }}</span>
          </div>
          <div class="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 bg-yellow-500 rounded-full"></span>
              <span>黄色预警</span>
            </div>
            <span class="font-bold text-yellow-600">{{ pendingYellowAlerts }}</span>
          </div>
          <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 bg-green-500 rounded-full"></span>
              <span>已处理</span>
            </div>
            <span class="font-bold text-green-600">{{ stats.handledAlerts }}</span>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold mb-4">品类分布</h3>
        <div ref="categoryChart" class="h-48"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { Box, Briefcase, ArrowUpBold, Check } from '@element-plus/icons-vue'
import { dashboardStats, mockAlertRecords } from '@/data/mockData'

const stats = ref(dashboardStats)
const trendChart = ref<HTMLElement | null>(null)
const inventoryChart = ref<HTMLElement | null>(null)
const replenishChart = ref<HTMLElement | null>(null)
const categoryChart = ref<HTMLElement | null>(null)

const pendingRedAlerts = computed(() => 
  mockAlertRecords.filter(a => a.level === 'red' && a.status === 'pending').length
)

const pendingYellowAlerts = computed(() => 
  mockAlertRecords.filter(a => a.level === 'yellow' && a.status === 'pending').length
)

function formatNumber(num: number): string {
  return num.toLocaleString()
}

let trendChartInstance: echarts.ECharts | null = null
let inventoryChartInstance: echarts.ECharts | null = null
let replenishChartInstance: echarts.ECharts | null = null
let categoryChartInstance: echarts.ECharts | null = null

onMounted(() => {
  if (trendChart.value) {
    trendChartInstance = echarts.init(trendChart.value)
    trendChartInstance.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: Array.from({ length: 30 }, (_, i) => `${i + 1}日`)
      },
      yAxis: { type: 'value' },
      series: [
        {
          name: '预测',
          type: 'line',
          smooth: true,
          data: Array.from({ length: 30 }, () => Math.floor(Math.random() * 500) + 800),
          lineStyle: { color: '#3b82f6' }
        },
        {
          name: '实际',
          type: 'line',
          smooth: true,
          data: Array.from({ length: 30 }, () => Math.floor(Math.random() * 400) + 750),
          lineStyle: { color: '#22c55e' }
        }
      ]
    })
  }

  if (inventoryChart.value) {
    inventoryChartInstance = echarts.init(inventoryChart.value)
    inventoryChartInstance.setOption({
      tooltip: { trigger: 'item' },
      legend: { orient: 'vertical', right: 10 },
      series: [
        {
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 10 },
          data: [
            { value: 25000, name: '北京仓' },
            { value: 15000, name: '上海仓' },
            { value: 5680, name: '商家仓' }
          ]
        }
      ]
    })
  }

  if (replenishChart.value) {
    replenishChartInstance = echarts.init(replenishChart.value)
    replenishChartInstance.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: ['包袋', '腕表', '首饰', '配饰', '鞋靴'] },
      yAxis: { type: 'value' },
      series: [{
        type: 'bar',
        data: [1200, 800, 500, 400, 350],
        itemStyle: { color: '#ef4444' }
      }]
    })
  }

  if (categoryChart.value) {
    categoryChartInstance = echarts.init(categoryChart.value)
    categoryChartInstance.setOption({
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: '60%',
          data: [
            { value: 3500, name: '包袋' },
            { value: 2800, name: '腕表' },
            { value: 2200, name: '首饰' },
            { value: 1800, name: '配饰' },
            { value: 1500, name: '鞋靴' },
            { value: 780, name: '服饰' }
          ]
        }
      ]
    })
  }
})

onUnmounted(() => {
  trendChartInstance?.dispose()
  inventoryChartInstance?.dispose()
  replenishChartInstance?.dispose()
  categoryChartInstance?.dispose()
})
</script>
