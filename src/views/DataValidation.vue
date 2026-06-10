<template>
  <div class="space-y-6">
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold">数据校验与清洗</h3>
        <div class="flex gap-3">
          <el-button @click="runValidation">
            <Refresh class="w-4 h-4 mr-1" />
            执行校验
          </el-button>
          <el-button type="primary" @click="exportReport">
            <Download class="w-4 h-4 mr-1" />
            导出报告
          </el-button>
        </div>
      </div>

      <div class="grid grid-cols-4 gap-4 mb-6">
        <div class="bg-blue-50 rounded-lg p-4">
          <p class="text-sm text-blue-600">总记录数</p>
          <p class="text-2xl font-bold text-blue-800">{{ validationStats.total }}</p>
        </div>
        <div class="bg-green-50 rounded-lg p-4">
          <p class="text-sm text-green-600">有效记录</p>
          <p class="text-2xl font-bold text-green-800">{{ validationStats.valid }}</p>
        </div>
        <div class="bg-yellow-50 rounded-lg p-4">
          <p class="text-sm text-yellow-600">异常记录</p>
          <p class="text-2xl font-bold text-yellow-800">{{ validationStats.abnormal }}</p>
        </div>
        <div class="bg-red-50 rounded-lg p-4">
          <p class="text-sm text-red-600">剔除记录</p>
          <p class="text-2xl font-bold text-red-800">{{ validationStats.removed }}</p>
        </div>
      </div>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="销售数据校验" name="sales">
          <el-table :data="salesErrors" border>
            <el-table-column prop="rowIndex" label="行号" />
            <el-table-column prop="field" label="字段" />
            <el-table-column prop="value" label="原值" />
            <el-table-column prop="errorType" label="错误类型">
              <template #default="scope">
                <el-tag type="danger">{{ scope.row.errorType }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="correction" label="修正值" />
            <el-table-column prop="action" label="操作">
              <template #default="scope">
                <el-button size="small" type="text" @click="applyCorrection(scope.row)">应用</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="库存数据校验" name="inventory">
          <el-table :data="inventoryErrors" border>
            <el-table-column prop="rowIndex" label="行号" />
            <el-table-column prop="field" label="字段" />
            <el-table-column prop="value" label="原值" />
            <el-table-column prop="errorType" label="错误类型">
              <template #default="scope">
                <el-tag type="danger">{{ scope.row.errorType }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="correction" label="修正值" />
            <el-table-column prop="action" label="操作">
              <template #default="scope">
                <el-button size="small" type="text" @click="applyCorrection(scope.row)">应用</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="数据质量报告" name="report">
          <div class="space-y-4">
            <div class="bg-gray-50 rounded-lg p-4">
              <h4 class="font-medium mb-2">销售数据质量</h4>
              <div class="grid grid-cols-3 gap-4">
                <div>
                  <p class="text-sm text-gray-500">订单时间校验通过率</p>
                  <p class="text-xl font-bold text-green-600">99.8%</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500">商品ID非空率</p>
                  <p class="text-xl font-bold text-green-600">100%</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500">价格有效性</p>
                  <p class="text-xl font-bold text-green-600">99.5%</p>
                </div>
              </div>
            </div>
            <div class="bg-gray-50 rounded-lg p-4">
              <h4 class="font-medium mb-2">库存数据质量</h4>
              <div class="grid grid-cols-3 gap-4">
                <div>
                  <p class="text-sm text-gray-500">库存数量有效性</p>
                  <p class="text-xl font-bold text-green-600">99.2%</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500">去重完成率</p>
                  <p class="text-xl font-bold text-green-600">100%</p>
                </div>
                <div>
                  <p class="text-sm text-gray-500">呆滞库存占比</p>
                  <p class="text-xl font-bold text-yellow-600">3.2%</p>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Refresh, Download } from '@element-plus/icons-vue'

const activeTab = ref('sales')

const validationStats = ref({
  total: 125800,
  valid: 124500,
  abnormal: 850,
  removed: 450
})

const salesErrors = ref([
  { rowIndex: 123, field: '订单时间', value: '', errorType: '空值', correction: '2024-01-15', action: '应用' },
  { rowIndex: 456, field: '商品ID', value: '', errorType: '空值', correction: '自动生成', action: '应用' },
  { rowIndex: 789, field: '实付价', value: '-100', errorType: '负数', correction: '同聚合组中位数', action: '应用' },
  { rowIndex: 1011, field: '销量', value: '1000', errorType: '超出上限', correction: '300', action: '应用' },
  { rowIndex: 1234, field: '订单时间', value: '2024-13-01', errorType: '格式错误', correction: '2024-01-13', action: '应用' }
])

const inventoryErrors = ref([
  { rowIndex: 567, field: '库存数量', value: '-5', errorType: '负数', correction: '0', action: '应用' },
  { rowIndex: 890, field: '商品ID', value: '', errorType: '空值', correction: '自动生成', action: '应用' },
  { rowIndex: 1122, field: '上架日期', value: '2023-01-01', errorType: '呆滞库存', correction: '标记为呆滞', action: '应用' },
  { rowIndex: 1455, field: '仓库', value: '', errorType: '空值', correction: '商家仓', action: '应用' },
  { rowIndex: 1788, field: '库存数量', value: '', errorType: '空值', correction: '0', action: '应用' }
])

function runValidation() {
  alert('正在执行数据校验...')
}

function exportReport() {
  alert('正在导出数据质量报告...')
}

function applyCorrection(_row: typeof salesErrors.value[0]) {
  alert('修正已应用')
}
</script>
