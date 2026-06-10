<template>
  <div class="space-y-6">
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold">库存归集</h3>
        <el-button type="primary" @click="runInventoryCalculation">
          <Refresh class="w-4 h-4 mr-1" />
          重新计算
        </el-button>
      </div>

      <div class="grid grid-cols-4 gap-4 mb-6">
        <div class="bg-blue-50 rounded-lg p-4">
          <p class="text-sm text-blue-600">总有效库存</p>
          <p class="text-2xl font-bold text-blue-800">{{ formatNumber(totalStock) }}</p>
        </div>
        <div class="bg-green-50 rounded-lg p-4">
          <p class="text-sm text-green-600">北京仓库存</p>
          <p class="text-2xl font-bold text-green-800">{{ formatNumber(beijingStock) }}</p>
        </div>
        <div class="bg-yellow-50 rounded-lg p-4">
          <p class="text-sm text-yellow-600">上海仓库存</p>
          <p class="text-2xl font-bold text-yellow-800">{{ formatNumber(shanghaiStock) }}</p>
        </div>
        <div class="bg-purple-50 rounded-lg p-4">
          <p class="text-sm text-purple-600">商家仓库存</p>
          <p class="text-2xl font-bold text-purple-800">{{ formatNumber(merchantStock) }}</p>
        </div>
      </div>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="库存汇总" name="summary">
          <el-table :data="inventorySummary" border>
            <el-table-column prop="aggId" label="聚合组ID" />
            <el-table-column prop="category1" label="品类" />
            <el-table-column prop="brand" label="品牌" />
            <el-table-column prop="totalStock" label="总库存" />
            <el-table-column prop="beijingStock" label="北京仓" />
            <el-table-column prop="shanghaiStock" label="上海仓" />
            <el-table-column prop="merchantStock" label="商家仓" />
            <el-table-column prop="stagnantStock" label="呆滞库存">
              <template #default="scope">
                <el-tag v-if="scope.row.stagnantStock > 0" type="warning">{{ scope.row.stagnantStock }}</el-tag>
                <span v-else>0</span>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="仓维度库存" name="warehouse">
          <el-table :data="warehouseInventory" border>
            <el-table-column prop="warehouse" label="仓库" />
            <el-table-column prop="aggId" label="聚合组ID" />
            <el-table-column prop="supplyType" label="供货类型" />
            <el-table-column prop="quantity" label="库存数量" />
            <el-table-column prop="bd" label="BD" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="呆滞库存" name="stagnant">
          <el-table :data="stagnantInventory" border>
            <el-table-column prop="aggId" label="聚合组ID" />
            <el-table-column prop="category1" label="品类" />
            <el-table-column prop="brand" label="品牌" />
            <el-table-column prop="quantity" label="呆滞数量" />
            <el-table-column prop="days" label="呆滞天数" />
            <el-table-column label="操作">
              <template #default="scope">
                <el-button size="small" type="text" @click="handleStagnant(scope.row)">处理</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import { mockStocks, mockAggregationGroups } from '@/data/mockData'

const activeTab = ref('summary')

const totalStock = computed(() => mockStocks.reduce((sum, s) => sum + s.quantity, 0))
const beijingStock = computed(() => mockStocks.filter(s => s.warehouse === '北京仓').reduce((sum, s) => sum + s.quantity, 0))
const shanghaiStock = computed(() => mockStocks.filter(s => s.warehouse === '上海仓').reduce((sum, s) => sum + s.quantity, 0))
const merchantStock = computed(() => mockStocks.filter(s => s.warehouse === '商家仓').reduce((sum, s) => sum + s.quantity, 0))

const inventorySummary = computed(() => {
  const aggMap = new Map<string, typeof mockAggregationGroups[0]>()
  mockAggregationGroups.forEach(agg => aggMap.set(agg.id, agg))
  
  const result: {
    aggId: string
    category1: string
    brand: string
    totalStock: number
    beijingStock: number
    shanghaiStock: number
    merchantStock: number
    stagnantStock: number
  }[] = []
  
  const aggStockMap = new Map<string, { bj: number; sh: number; mt: number; total: number }>()
  
  mockStocks.forEach(stock => {
    const current = aggStockMap.get(stock.aggId) || { bj: 0, sh: 0, mt: 0, total: 0 }
    current.total += stock.quantity
    if (stock.warehouse === '北京仓') current.bj += stock.quantity
    else if (stock.warehouse === '上海仓') current.sh += stock.quantity
    else if (stock.warehouse === '商家仓') current.mt += stock.quantity
    aggStockMap.set(stock.aggId, current)
  })
  
  aggStockMap.forEach((stock, aggId) => {
    const agg = aggMap.get(aggId)
    result.push({
      aggId,
      category1: agg?.category1 || '',
      brand: agg?.brand || '',
      totalStock: stock.total,
      beijingStock: stock.bj,
      shanghaiStock: stock.sh,
      merchantStock: stock.mt,
      stagnantStock: Math.random() > 0.8 ? Math.floor(Math.random() * 20) : 0
    })
  })
  
  return result.slice(0, 20)
})

const warehouseInventory = computed(() => mockStocks.slice(0, 20))

const stagnantInventory = computed(() => {
  return mockAggregationGroups.slice(0, 10).map(agg => ({
    aggId: agg.id,
    category1: agg.category1,
    brand: agg.brand,
    quantity: Math.floor(Math.random() * 50) + 5,
    days: Math.floor(Math.random() * 60) + 120
  }))
})

function formatNumber(num: number): string {
  return num.toLocaleString()
}

function runInventoryCalculation() {
  alert('正在重新计算库存归集...')
}

function handleStagnant(_row: typeof stagnantInventory.value[0]) {
  alert('处理呆滞库存')
}
</script>
