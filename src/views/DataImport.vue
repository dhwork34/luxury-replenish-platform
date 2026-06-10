<template>
  <div class="space-y-6">
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold">数据导入</h3>
        <el-button type="primary" @click="triggerUpload">
          <Upload class="w-4 h-4 mr-1" />
          上传文件
        </el-button>
      </div>
      
      <div class="grid grid-cols-3 gap-4">
        <div 
          v-for="type in fileTypes" 
          :key="type.name"
          class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-500 cursor-pointer transition-colors"
          @click="selectFileType(type)"
        >
          <component :is="type.icon" class="w-12 h-12 mx-auto text-gray-400 mb-3" />
          <p class="font-medium">{{ type.label }}</p>
          <p class="text-sm text-gray-500 mt-1">{{ type.description }}</p>
        </div>
      </div>

      <input 
        ref="fileInput"
        type="file" 
        class="hidden" 
        accept=".csv,.xlsx"
        @change="handleFileUpload"
      />
    </div>

    <div class="bg-white rounded-lg shadow p-6">
      <h3 class="text-lg font-semibold mb-4">导入日志</h3>
      <el-table :data="importLogs" border>
        <el-table-column prop="fileName" label="文件名" />
        <el-table-column prop="fileType" label="文件类型" />
        <el-table-column prop="rowCount" label="记录数" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <el-tag 
              :type="scope.row.status === 'success' ? 'success' : scope.row.status === 'failed' ? 'danger' : 'warning'"
            >
              {{ scope.row.status === 'success' ? '成功' : scope.row.status === 'failed' ? '失败' : '处理中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="errorMessage" label="错误信息" />
        <el-table-column prop="importedAt" label="导入时间" />
        <el-table-column label="操作">
          <template #default="scope">
            <el-button v-if="scope.row.status === 'failed'" type="text" @click="retryImport(scope.row)">
              重试
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Upload, Files, ShoppingBag, Calendar, Box, Setting } from '@element-plus/icons-vue'
import { mockImportLogs } from '@/data/mockData'
import type { ImportLog } from '@/types'

const fileInput = ref<HTMLInputElement | null>(null)
const importLogs = ref<ImportLog[]>(mockImportLogs)

const fileTypes = [
  { name: 'onSale', label: '在售表', description: '导入商品在售数据', icon: ShoppingBag },
  { name: 'sales', label: '销售表', description: '导入历史销售数据', icon: Files },
  { name: 'inventory', label: '库存表', description: '导入库存数据', icon: Box },
  { name: 'calendar', label: '营销日历', description: '导入营销活动日历', icon: Calendar },
  { name: 'arrival', label: '来货表', description: '导入实际来货数据', icon: Setting },
  { name: 'rules', label: '货盘规则', description: '导入货盘聚合规则', icon: Setting }
]

function selectFileType(_type: typeof fileTypes[0]) {
  triggerUpload()
}

function triggerUpload() {
  fileInput.value?.click()
}

function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    const newLog: ImportLog = {
      id: Math.random().toString(36).substring(2, 11),
      fileName: file.name,
      fileType: getFileType(file.name),
      rowCount: Math.floor(Math.random() * 10000) + 5000,
      status: 'processing',
      importedAt: new Date().toLocaleString()
    }
    importLogs.value.unshift(newLog)
    
    setTimeout(() => {
      const log = importLogs.value.find(l => l.id === newLog.id)
      if (log) {
        log.status = Math.random() > 0.2 ? 'success' : 'failed'
        if (log.status === 'failed') {
          log.errorMessage = '字段缺失：预计到仓日期'
        }
      }
    }, 2000)
  }
  target.value = ''
}

function getFileType(fileName: string): string {
  if (fileName.includes('在售')) return '在售表'
  if (fileName.includes('销售')) return '销售表'
  if (fileName.includes('库存')) return '库存表'
  if (fileName.includes('营销')) return '营销日历'
  if (fileName.includes('来货')) return '来货表'
  return '其他'
}

function retryImport(log: ImportLog) {
  log.status = 'processing'
  log.errorMessage = undefined
  setTimeout(() => {
    log.status = 'success'
  }, 2000)
}
</script>
