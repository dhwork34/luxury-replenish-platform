<template>
  <div class="space-y-6">
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold">销量预测</h3>
        <div class="flex gap-3">
          <el-select v-model="forecastPeriod" placeholder="预测周期">
            <el-option label="7天" value="7" />
            <el-option label="14天" value="14" />
            <el-option label="30天" value="30" />
          </el-select>
          <el-button @click="runForecast">
            <Refresh class="w-4 h-4 mr-1" />
            重新预测
          </el-button>
          <el-button type="primary" @click="viewFactorDetail">
            <Setting class="w-4 h-4 mr-1" />
            系数配置
          </el-button>
        </div>
      </div>

      <div class="grid grid-cols-4 gap-4 mb-6">
        <div class="bg-blue-50 rounded-lg p-4">
          <p class="text-sm text-blue-600">7天预测</p>
          <p class="text-2xl font-bold text-blue-800">{{ formatNumber(weekForecast) }}</p>
        </div>
        <div class="bg-green-50 rounded-lg p-4">
          <p class="text-sm text-green-600">14天预测</p>
          <p class="text-2xl font-bold text-green-800">{{ formatNumber(twoWeekForecast) }}</p>
        </div>
        <div class="bg-yellow-50 rounded-lg p-4">
          <p class="text-sm text-yellow-600">30天预测</p>
          <p class="text-2xl font-bold text-yellow-800">{{ formatNumber(monthForecast) }}</p>
        </div>
        <div class="bg-purple-50 rounded-lg p-4">
          <p class="text-sm text-purple-600">置信区间</p>
          <p class="text-2xl font-bold text-purple-800">95%</p>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-6 mb-6">
        <div class="bg-gray-50 rounded-lg p-4">
          <h4 class="font-medium mb-4">预测趋势</h4>
          <div ref="forecastChart" class="h-64"></div>
        </div>
        <div class="bg-gray-50 rounded-lg p-4">
          <h4 class="font-medium mb-4">品类预测分布</h4>
          <div ref="categoryChart" class="h-64"></div>
        </div>
      </div>

      <el-table :data="forecastResults" border>
        <el-table-column prop="aggId" label="聚合组ID" />
        <el-table-column prop="category1" label="品类" />
        <el-table-column prop="brand" label="品牌" />
        <el-table-column prop="baseDaily" label="基础日销" />
        <el-table-column prop="forecastValue" label="预测值" />
        <el-table-column prop="lowerBound" label="下限" />
        <el-table-column prop="upperBound" label="上限" />
        <el-table-column prop="confidence" label="置信度" />
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" @click="viewForecastDetail(scope.row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { Refresh, Setting } from '@element-plus/icons-vue'
import { mockForecastResults, mockAggregationGroups } from '@/data/mockData'

const forecastPeriod = ref('14')
const forecastChart = ref<HTMLElement | null>(null)
const categoryChart = ref<HTMLElement | null>(null)

const weekForecast = computed(() => {
  const lastWeek = mockForecastResults.filter(r => {
    const date = new Date(r.date)
    const today = new Date()
    return date > today && date <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
  })
  return Math.round(lastWeek.reduce((sum, r) => sum + r.forecastValue, 0))
})

const twoWeekForecast = computed(() => {
  const lastTwoWeeks = mockForecastResults.filter(r => {
    const date = new Date(r.date)
    const today = new Date()
    return date > today && date <= new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000)
  })
  return Math.round(lastTwoWeeks.reduce((sum, r) => sum + r.forecastValue, 0))
})

const monthForecast = computed(() => {
  const lastMonth = mockForecastResults.filter(r => {
    const date = new Date(r.date)
    const today = new Date()
    return date > today && date <= new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
  })
  return Math.round(lastMonth.reduce((sum, r) => sum + r.forecastValue, 0))
})

const aggMap = new Map<string, typeof mockAggregationGroups[0]>()
mockAggregationGroups.forEach(agg => aggMap.set(agg.id, agg))

const forecastResults = computed(() => {
  const dailyResults = new Map<string, typeof mockForecastResults[0]>()
  mockForecastResults.forEach(r => {
    if (!dailyResults.has(r.aggId) || r.forecastValue > (dailyResults.get(r.aggId)?.forecastValue || 0)) {
      dailyResults.set(r.aggId, r)
    }
  })
  
  return Array.from(dailyResults.values()).map(r => ({
    ...r,
    category1: aggMap.get(r.aggId)?.category1 || '',
    brand: aggMap.get(r.aggId)?.brand || ''
  })).slice(0, 20)
})

let forecastChartInstance: echarts.ECharts | null = null
let categoryChartInstance: echarts.ECharts | null = null

onMounted(() => {
  if (forecastChart.value) {
    forecastChartInstance = echarts.init(forecastChart.value)
    forecastChartInstance.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: Array.from({ length: 14 }, (_, i) => `${i + 1}日后`)
      },
      yAxis: { type: 'value' },
      series: [
        {
          name: '预测销量',
          type: 'line',
          smooth: true,
          data: Array.from({ length: 14 }, () => Math.floor(Math.random() * 200) + 800),
          lineStyle: { color: '#3b82f6' }
        },
        {
          name: '下限',
          type: 'line',
          smooth: true,
          data: Array.from({ length: 14 }, () => Math.floor(Math.random() * 150) + 650),
          lineStyle: { color: '#9ca3af', type: 'dashed' }
        },
        {
          name: '上限',
          type: 'line',
          smooth: true,
          data: Array.from({ length: 14 }, () => Math.floor(Math.random() * 250) + 1000),
          lineStyle: { color: '#9ca3af', type: 'dashed' }
        }
      ]
    })
  }

  if (categoryChart.value) {
    categoryChartInstance = echarts.init(categoryChart.value)
    categoryChartInstance.setOption({
      tooltip: { trigger: 'item' },
      legend: { orient: 'vertical', right: 10 },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        data: [
          { value: 3500, name: '包袋' },
          { value: 2800, name: '腕表' },
          { value: 1800, name: '首饰' },
          { value: 1200, name: '配饰' },
          { value: 1000, name: '鞋靴' },
          { value: 500, name: '服饰' }
        ]
      }]
    })
  }
})

onUnmounted(() => {
  forecastChartInstance?.dispose()
  categoryChartInstance?.dispose()
})

function formatNumber(num: number): string {
  return num.toLocaleString()
}

function runForecast() {
  alert('正在执行销量预测...')
}

function viewFactorDetail() {
  alert('查看系数配置')
}

function viewForecastDetail(_row: typeof forecastResults.value[0]) {
  alert('查看预测详情')
}
</script>
