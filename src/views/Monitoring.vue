<template>
  <div class="space-y-6">
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold">监控预警</h3>
        <el-button type="primary" @click="refreshAlerts">
          <Refresh class="w-4 h-4 mr-1" />
          刷新预警
        </el-button>
      </div>

      <div class="grid grid-cols-3 gap-4 mb-6">
        <div class="bg-red-50 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-red-600">红色预警</p>
              <p class="text-2xl font-bold text-red-800">{{ redAlerts }}</p>
            </div>
            <AlarmClock class="w-12 h-12 text-red-400" />
          </div>
        </div>
        <div class="bg-yellow-50 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-yellow-600">黄色预警</p>
              <p class="text-2xl font-bold text-yellow-800">{{ yellowAlerts }}</p>
            </div>
            <Bell class="w-12 h-12 text-yellow-400" />
          </div>
        </div>
        <div class="bg-green-50 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-green-600">已处理</p>
              <p class="text-2xl font-bold text-green-800">{{ handledAlerts }}</p>
            </div>
            <CircleCheck class="w-12 h-12 text-green-400" />
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-6 mb-6">
        <div class="bg-gray-50 rounded-lg p-4">
          <h4 class="font-medium mb-4">准确率趋势</h4>
          <div ref="accuracyChart" class="h-64"></div>
        </div>
        <div class="bg-gray-50 rounded-lg p-4">
          <h4 class="font-medium mb-4">MAPE分布</h4>
          <div ref="mapeChart" class="h-64"></div>
        </div>
      </div>

      <div class="mb-6">
        <h4 class="font-medium mb-4">预警列表</h4>
        <el-table :data="alertRecords" border>
          <el-table-column prop="level" label="级别">
            <template #default="scope">
              <el-tag :type="scope.row.level === 'red' ? 'danger' : scope.row.level === 'yellow' ? 'warning' : 'success'">
                {{ scope.row.level === 'red' ? '红色' : scope.row.level === 'yellow' ? '黄色' : '绿色' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="类型" />
          <el-table-column prop="message" label="消息" />
          <el-table-column prop="aggId" label="聚合组" />
          <el-table-column prop="date" label="时间" />
          <el-table-column prop="status" label="状态">
            <template #default="scope">
              <el-tag :type="scope.row.status === 'pending' ? 'warning' : 'success'">
                {{ scope.row.status === 'pending' ? '待处理' : '已处理' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button v-if="scope.row.status === 'pending'" size="small" type="primary" @click="handleAlert(scope.row)">
                处理
              </el-button>
              <span v-else class="text-gray-400">已处理</span>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div>
        <h4 class="font-medium mb-4">调优建议</h4>
        <div class="space-y-3">
          <div v-for="suggestion in tuningSuggestions" :key="suggestion.id" class="bg-blue-50 rounded-lg p-4">
            <div class="flex items-start gap-3">
              <Check class="w-5 h-5 text-blue-500 mt-0.5" />
              <div>
                <p class="font-medium">{{ suggestion.title }}</p>
                <p class="text-sm text-gray-600 mt-1">{{ suggestion.content }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { Refresh, AlarmClock, Bell, CircleCheck, Check } from '@element-plus/icons-vue'
import { mockAlertRecords } from '@/data/mockData'
import type { AlertRecord } from '@/types'

const alertRecords = ref<AlertRecord[]>(mockAlertRecords)

const redAlerts = computed(() => alertRecords.value.filter(a => a.level === 'red' && a.status === 'pending').length)
const yellowAlerts = computed(() => alertRecords.value.filter(a => a.level === 'yellow' && a.status === 'pending').length)
const handledAlerts = computed(() => alertRecords.value.filter(a => a.status === 'handled').length)

const tuningSuggestions = ref([
  { id: '1', title: '调整权重配置', content: '聚合组G001近期销量波动较大，建议提高w7权重至0.3，降低w90权重至0.02' },
  { id: '2', title: '新增促销活动因子', content: '检测到618大促期间预测偏差较大，建议新增专属活动因子' },
  { id: '3', title: '更新安全库存目标', content: '腕表品类安全库存覆盖率偏低，建议上调5%' },
  { id: '4', title: '优化异常检测阈值', content: '当前异常销量阈值可能过于宽松，建议调整99分位数倍数至2.5' }
])

let accuracyChartInstance: echarts.ECharts | null = null
let mapeChartInstance: echarts.ECharts | null = null

onMounted(() => {
  const accuracyChart = document.querySelector('[ref="accuracyChart"]') as HTMLElement
  const mapeChart = document.querySelector('[ref="mapeChart"]') as HTMLElement
  
  if (accuracyChart) {
    accuracyChartInstance = echarts.init(accuracyChart)
    accuracyChartInstance.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: Array.from({ length: 30 }, (_, i) => `${i + 1}日`)
      },
      yAxis: { type: 'value', max: 100 },
      series: [{
        name: '准确率',
        type: 'line',
        smooth: true,
        data: Array.from({ length: 30 }, () => Math.floor(Math.random() * 20) + 75),
        lineStyle: { color: '#22c55e' }
      }]
    })
  }

  if (mapeChart) {
    mapeChartInstance = echarts.init(mapeChart)
    mapeChartInstance.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: ['0-10%', '10-20%', '20-30%', '30-40%', '40-50%', '>50%'] },
      yAxis: { type: 'value' },
      series: [{
        type: 'bar',
        data: [25, 35, 20, 12, 5, 3],
        itemStyle: {
          color: (params: { dataIndex: number }) => {
            const colors = ['#22c55e', '#86efac', '#fcd34d', '#f59e0b', '#f97316', '#ef4444']
            return colors[params.dataIndex]
          }
        }
      }]
    })
  }
})

onUnmounted(() => {
  accuracyChartInstance?.dispose()
  mapeChartInstance?.dispose()
})

function refreshAlerts() {
  alert('正在刷新预警数据...')
}

function handleAlert(alert: AlertRecord) {
  const index = alertRecords.value.findIndex(a => a.id === alert.id)
  if (index !== -1) {
    alertRecords.value[index].status = 'handled'
  }
}
</script>
