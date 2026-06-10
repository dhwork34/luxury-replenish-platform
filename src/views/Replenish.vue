<template>
  <div class="space-y-6">
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold">补货计算</h3>
        <div class="flex gap-3">
          <el-button @click="runReplenish">
            <Refresh class="w-4 h-4 mr-1" />
            重新计算
          </el-button>
          <el-button type="primary" @click="exportReplenishPlan">
            <Download class="w-4 h-4 mr-1" />
            导出补货计划
          </el-button>
        </div>
      </div>

      <div class="grid grid-cols-4 gap-4 mb-6">
        <div class="bg-blue-50 rounded-lg p-4">
          <p class="text-sm text-blue-600">总补货缺口</p>
          <p class="text-2xl font-bold text-blue-800">{{ formatNumber(totalGap) }}</p>
        </div>
        <div class="bg-green-50 rounded-lg p-4">
          <p class="text-sm text-green-600">建议锁货量</p>
          <p class="text-2xl font-bold text-green-800">{{ formatNumber(totalLockSuggestion) }}</p>
        </div>
        <div class="bg-yellow-50 rounded-lg p-4">
          <p class="text-sm text-yellow-600">北京仓缺口</p>
          <p class="text-2xl font-bold text-yellow-800">{{ formatNumber(beijingGap) }}</p>
        </div>
        <div class="bg-red-50 rounded-lg p-4">
          <p class="text-sm text-red-600">上海仓缺口</p>
          <p class="text-2xl font-bold text-red-800">{{ formatNumber(shanghaiGap) }}</p>
        </div>
      </div>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="全局补货目标" name="global">
          <el-table :data="replenishTargets" border>
            <el-table-column prop="aggId" label="聚合组ID" />
            <el-table-column prop="category1" label="品类" />
            <el-table-column prop="brand" label="品牌" />
            <el-table-column prop="currentStock" label="当前库存" />
            <el-table-column prop="displayTarget" label="安全库存" />
            <el-table-column prop="salesTargetStock" label="销量目标库存" />
            <el-table-column prop="targetStock" label="目标库存" />
            <el-table-column prop="replenishGap" label="补货缺口">
              <template #default="scope">
                <el-tag v-if="scope.row.replenishGap > 0" type="danger">{{ scope.row.replenishGap }}</el-tag>
                <span v-else>{{ scope.row.replenishGap }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="lockSuggestion" label="建议锁货" />
            <el-table-column prop="reason" label="缺口原因">
              <template #default="scope">
                <el-tag :type="scope.row.reason === '安全库存不足' ? 'danger' : scope.row.reason === '销量预测不足' ? 'warning' : 'success'">
                  {{ scope.row.reason }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="仓维度拆分" name="warehouse">
          <el-table :data="warehouseReplenish" border>
            <el-table-column prop="warehouse" label="仓库" />
            <el-table-column prop="aggId" label="聚合组ID" />
            <el-table-column prop="currentStock" label="当前库存" />
            <el-table-column prop="displayTarget" label="安全库存" />
            <el-table-column prop="displayGap" label="安全库存缺口" />
            <el-table-column prop="allocatedGap" label="分配缺口" />
            <el-table-column prop="totalGap" label="总缺口">
              <template #default="scope">
                <el-tag v-if="scope.row.totalGap > 0" type="danger">{{ scope.row.totalGap }}</el-tag>
                <span v-else>{{ scope.row.totalGap }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="BD维度拆分" name="bd">
          <el-table :data="bdReplenish" border>
            <el-table-column prop="bd" label="BD" />
            <el-table-column prop="aggId" label="聚合组ID" />
            <el-table-column prop="currentStock" label="当前库存" />
            <el-table-column prop="allocatedTarget" label="分配目标" />
            <el-table-column prop="gap" label="缺口">
              <template #default="scope">
                <el-tag v-if="scope.row.gap > 0" type="danger">{{ scope.row.gap }}</el-tag>
                <span v-else>{{ scope.row.gap }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="weight" label="权重(%)" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Refresh, Download } from '@element-plus/icons-vue'
import { mockReplenishTargets, mockWarehouseReplenish, mockBdReplenish, mockAggregationGroups } from '@/data/mockData'

const activeTab = ref('global')

const totalGap = computed(() => mockReplenishTargets.reduce((sum, t) => sum + t.replenishGap, 0))
const totalLockSuggestion = computed(() => mockReplenishTargets.reduce((sum, t) => sum + t.lockSuggestion, 0))
const beijingGap = computed(() => mockWarehouseReplenish.filter(w => w.warehouse === '北京仓').reduce((sum, w) => sum + w.totalGap, 0))
const shanghaiGap = computed(() => mockWarehouseReplenish.filter(w => w.warehouse === '上海仓').reduce((sum, w) => sum + w.totalGap, 0))

const aggMap = new Map<string, typeof mockAggregationGroups[0]>()
mockAggregationGroups.forEach(agg => aggMap.set(agg.id, agg))

const replenishTargets = computed(() => {
  return mockReplenishTargets.map(t => ({
    ...t,
    category1: aggMap.get(t.aggId)?.category1 || '',
    brand: aggMap.get(t.aggId)?.brand || ''
  }))
})

const warehouseReplenish = computed(() => mockWarehouseReplenish.slice(0, 30))
const bdReplenish = computed(() => mockBdReplenish.slice(0, 30))

function formatNumber(num: number): string {
  return num.toLocaleString()
}

function runReplenish() {
  alert('正在执行补货计算...')
}

function exportReplenishPlan() {
  alert('正在导出补货计划...')
}
</script>
