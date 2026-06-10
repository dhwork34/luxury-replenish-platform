<template>
  <div class="space-y-6">
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold">参数配置中心</h3>
        <div class="flex gap-3">
          <el-button @click="importParams">
            <Upload class="w-4 h-4 mr-1" />
            批量导入
          </el-button>
          <el-button type="primary" @click="exportParams">
            <Download class="w-4 h-4 mr-1" />
            导出配置
          </el-button>
        </div>
      </div>

      <div class="flex gap-4 mb-6">
        <el-select v-model="selectedCategory" placeholder="选择分类">
          <el-option label="全部" value="" />
          <el-option label="补货参数" value="补货参数" />
          <el-option label="销量权重" value="销量权重" />
          <el-option label="预警参数" value="预警参数" />
        </el-select>
        <el-input v-model="searchText" placeholder="搜索参数" class="w-64" />
      </div>

      <el-table :data="filteredParams" border @cell-click="handleCellClick">
        <el-table-column prop="name" label="参数名称" />
        <el-table-column prop="category" label="分类">
          <template #default="scope">
            <el-tag type="info">{{ scope.row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="value" label="当前值">
          <template #default="scope">
            <el-input 
              v-if="editingId === scope.row.id"
              v-model="editValue"
              class="w-32"
              @blur="saveEdit(scope.row)"
              @keyup.enter="saveEdit(scope.row)"
            />
            <span v-else class="font-medium">{{ scope.row.value }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="modifiedBy" label="修改人" />
        <el-table-column prop="modifiedAt" label="修改时间" />
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" @click="editParam(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="resetParam(scope.row)">重置</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="mt-6 bg-gray-50 rounded-lg p-4">
        <h4 class="font-medium mb-3">修改记录</h4>
        <div class="max-h-40 overflow-auto">
          <div v-for="log in changeLogs" :key="log.id" class="flex items-center justify-between py-2 border-b border-gray-200">
            <div class="flex items-center gap-3">
              <User class="w-4 h-4 text-gray-400" />
              <span>{{ log.user }}</span>
              <span class="text-gray-400">修改了</span>
              <span class="font-medium">{{ log.paramName }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-gray-400 line-through">{{ log.oldValue }}</span>
              <ArrowRight class="w-4 h-4 text-gray-400" />
              <span class="text-green-600 font-medium">{{ log.newValue }}</span>
              <span class="text-sm text-gray-400">{{ log.time }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Upload, Download, User, ArrowRight } from '@element-plus/icons-vue'
import { mockConfigParams } from '@/data/mockData'
import type { ConfigParam } from '@/types'

const selectedCategory = ref('')
const searchText = ref('')
const editingId = ref<string | null>(null)
const editValue = ref<number | string>('')

const configParams = ref<ConfigParam[]>([...mockConfigParams])

const filteredParams = computed(() => {
  return configParams.value.filter(param => {
    if (selectedCategory.value && param.category !== selectedCategory.value) return false
    if (searchText.value) {
      return param.name.includes(searchText.value) || param.description.includes(searchText.value)
    }
    return true
  })
})

const changeLogs = ref([
  { id: '1', user: 'admin', paramName: '类目覆盖天数', oldValue: '25', newValue: '30', time: '10:30' },
  { id: '2', user: 'admin', paramName: 'w7权重', oldValue: '0.15', newValue: '0.2', time: '10:25' },
  { id: '3', user: 'operator', paramName: '满足率系数', oldValue: '0.8', newValue: '0.85', time: '09:45' },
  { id: '4', user: 'admin', paramName: '红色预警阈值', oldValue: '55', newValue: '50', time: '09:30' }
])

function editParam(param: ConfigParam) {
  editingId.value = param.id
  editValue.value = param.value
}

function saveEdit(param: ConfigParam) {
  const index = configParams.value.findIndex(p => p.id === param.id)
  if (index !== -1 && editValue.value !== param.value) {
    changeLogs.value.unshift({
      id: Math.random().toString(36).substring(2, 11),
      user: 'admin',
      paramName: param.name,
      oldValue: String(param.value),
      newValue: String(editValue.value),
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    })
    configParams.value[index].value = editValue.value
    configParams.value[index].modifiedAt = new Date().toLocaleString('zh-CN')
    configParams.value[index].modifiedBy = 'admin'
  }
  editingId.value = null
}

function resetParam(param: ConfigParam) {
  const index = configParams.value.findIndex(p => p.id === param.id)
  if (index !== -1) {
    const defaultValue = getDefaultValue(param.id)
    changeLogs.value.unshift({
      id: Math.random().toString(36).substring(2, 11),
      user: 'admin',
      paramName: param.name,
      oldValue: String(param.value),
      newValue: String(defaultValue),
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    })
    configParams.value[index].value = defaultValue
    configParams.value[index].modifiedAt = new Date().toLocaleString('zh-CN')
    configParams.value[index].modifiedBy = 'admin'
  }
}

function getDefaultValue(id: string): number | string {
  const defaults: Record<string, number | string> = {
    '1': 30, '2': 7, '3': 14, '4': 0.85, '5': 5,
    '6': 0.2, '7': 0.3, '8': 0.3, '9': 0.15, '10': 0.05,
    '11': 50, '12': 30
  }
  return defaults[id] || ''
}

function handleCellClick(row: ConfigParam) {
  if (editingId.value === row.id) {
    saveEdit(row)
  }
}

function importParams() {
  alert('正在导入参数配置...')
}

function exportParams() {
  alert('正在导出参数配置...')
}
</script>
