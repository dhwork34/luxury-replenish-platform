<template>
  <div class="space-y-6">
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold">货盘聚合</h3>
        <div class="flex gap-3">
          <el-button @click="regenerateGroups">
            <Refresh class="w-4 h-4 mr-1" />
            重新聚合
          </el-button>
          <el-button type="primary" @click="openRuleModal">
            <Setting class="w-4 h-4 mr-1" />
            自定义规则
          </el-button>
        </div>
      </div>

      <div class="flex gap-4 mb-6">
        <el-select v-model="selectedCategory" placeholder="选择品类">
          <el-option label="全部" value="" />
          <el-option label="包袋" value="包袋" />
          <el-option label="腕表" value="腕表" />
          <el-option label="首饰" value="首饰" />
          <el-option label="配饰" value="配饰" />
          <el-option label="鞋靴" value="鞋靴" />
          <el-option label="服饰" value="服饰" />
        </el-select>
        <el-select v-model="selectedBrand" placeholder="选择品牌">
          <el-option label="全部" value="" />
          <el-option label="LV" value="LV" />
          <el-option label="Gucci" value="Gucci" />
          <el-option label="Hermes" value="Hermes" />
          <el-option label="Chanel" value="Chanel" />
          <el-option label="Dior" value="Dior" />
        </el-select>
        <el-input v-model="searchText" placeholder="搜索聚合组" class="w-64" />
      </div>

      <el-table :data="filteredGroups" border>
        <el-table-column prop="id" label="聚合组ID" />
        <el-table-column prop="category1" label="一级品类" />
        <el-table-column prop="category3" label="三级品类" />
        <el-table-column prop="brand" label="品牌" />
        <el-table-column prop="series" label="系列" />
        <el-table-column prop="materialGroup" label="材质组" />
        <el-table-column prop="colorGroup" label="颜色组" />
        <el-table-column prop="sizeGroup" label="尺码组" />
        <el-table-column prop="priceBand" label="价格带" />
        <el-table-column prop="productCount" label="商品数" />
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" @click="viewDetail(scope.row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog title="自定义聚合规则" v-model="ruleModalVisible" width="60%">
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-2">聚合维度</label>
          <div class="grid grid-cols-3 gap-3">
            <label class="flex items-center gap-2">
              <el-checkbox v-model="ruleForm.brand" /> 品牌
            </label>
            <label class="flex items-center gap-2">
              <el-checkbox v-model="ruleForm.category" /> 品类
            </label>
            <label class="flex items-center gap-2">
              <el-checkbox v-model="ruleForm.series" /> 系列
            </label>
            <label class="flex items-center gap-2">
              <el-checkbox v-model="ruleForm.material" /> 材质
            </label>
            <label class="flex items-center gap-2">
              <el-checkbox v-model="ruleForm.color" /> 颜色
            </label>
            <label class="flex items-center gap-2">
              <el-checkbox v-model="ruleForm.size" /> 尺码
            </label>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-2">价格带配置</label>
          <el-input v-model="ruleForm.priceBands" placeholder="如: 0-5000,5000-10000,10000+" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-2">材质分组</label>
          <el-input v-model="ruleForm.materialGroups" placeholder="如: 皮革,帆布,金属" />
        </div>
      </div>
      <template #footer>
        <el-button @click="ruleModalVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRule">保存规则</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Refresh, Setting } from '@element-plus/icons-vue'
import { mockAggregationGroups } from '@/data/mockData'
import type { AggregationGroup } from '@/types'

const selectedCategory = ref('')
const selectedBrand = ref('')
const searchText = ref('')
const ruleModalVisible = ref(false)

const ruleForm = ref({
  brand: true,
  category: true,
  series: true,
  material: true,
  color: true,
  size: true,
  priceBands: '0-5000,5000-10000,10000-20000,20000+',
  materialGroups: '皮革,帆布,金属,陶瓷,织物'
})

const filteredGroups = computed(() => {
  return mockAggregationGroups.filter(group => {
    if (selectedCategory.value && group.category1 !== selectedCategory.value) return false
    if (selectedBrand.value && group.brand !== selectedBrand.value) return false
    if (searchText.value) {
      return group.id.includes(searchText.value) || 
             group.series.includes(searchText.value) ||
             group.colorGroup.includes(searchText.value)
    }
    return true
  })
})

function regenerateGroups() {
  alert('正在重新生成聚合组...')
}

function openRuleModal() {
  ruleModalVisible.value = true
}

function saveRule() {
  ruleModalVisible.value = false
  alert('规则已保存，正在重新聚合...')
}

function viewDetail(_row: AggregationGroup) {
  alert('查看聚合组详情')
}
</script>
