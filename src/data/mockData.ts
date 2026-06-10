import type { 
  AggregationGroup, 
  Stock, 
  SalesRecord, 
  Factor, 
  ForecastResult, 
  ReplenishTarget,
  WarehouseReplenish,
  BdReplenish,
  AccuracyRecord,
  ConfigParam,
  AlertRecord,
  ImportLog
} from '@/types'

const brands = ['LV', 'Gucci', 'Hermes', 'Chanel', 'Dior']
const categories = ['包袋', '腕表', '首饰', '配饰', '鞋靴', '服饰']
const materials = ['皮革', '帆布', '金属', '陶瓷', '织物']
const colors = ['黑色', '白色', '红色', '蓝色', '棕色']
const warehouses = ['北京仓', '上海仓', '商家仓']
const bds = ['BD001', 'BD002', 'BD003', 'BD004', 'BD005']

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export const mockAggregationGroups: AggregationGroup[] = Array.from({ length: 50 }, () => ({
  id: generateId(),
  category1: categories[randomInRange(0, categories.length - 1)],
  category3: categories[randomInRange(0, categories.length - 1)],
  brand: brands[randomInRange(0, brands.length - 1)],
  series: `系列${randomInRange(1, 10)}`,
  materialGroup: materials[randomInRange(0, materials.length - 1)],
  colorGroup: colors[randomInRange(0, colors.length - 1)],
  sizeGroup: `尺寸${randomInRange(1, 5)}`,
  priceBand: `${randomInRange(1, 5)}k-${randomInRange(5, 10)}k`,
  productCount: randomInRange(1, 50)
}))

export const mockStocks: Stock[] = mockAggregationGroups.flatMap(agg => 
  warehouses.flatMap(warehouse =>
    bds.slice(0, randomInRange(1, 3)).map(bd => ({
      aggId: agg.id,
      warehouse,
      bd,
      supplyType: ['B端_寄卖_仓内', 'B端_寄卖_仓外'][randomInRange(0, 1)],
      quantity: randomInRange(0, 100),
      createdAt: new Date().toISOString()
    }))
  )
)

export const mockSalesRecords: SalesRecord[] = mockAggregationGroups.flatMap(agg => {
  const records: SalesRecord[] = []
  for (let i = 0; i < 30; i++) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const quantity = randomInRange(0, 50)
    const returnQuantity = randomInRange(0, Math.floor(quantity * 0.2))
    records.push({
      aggId: agg.id,
      date: date.toISOString().split('T')[0],
      quantity,
      returnQuantity,
      validQuantity: Math.max(0, quantity - returnQuantity),
      price: randomInRange(1000, 50000)
    })
  }
  return records
})

export const mockFactors: Factor[] = mockAggregationGroups.map(agg => ({
  aggId: agg.id,
  seasonFactor: parseFloat((0.8 + Math.random() * 0.4).toFixed(2)),
  channelFactor: parseFloat((0.9 + Math.random() * 0.2).toFixed(2)),
  holidayFactor: parseFloat((0.9 + Math.random() * 0.3).toFixed(2)),
  newProductFactor: parseFloat((0.85 + Math.random() * 0.3).toFixed(2)),
  growthFactor: parseFloat((0.95 + Math.random() * 0.1).toFixed(2)),
  activityLift: parseFloat((Math.random() * 0.5).toFixed(2)),
  trendFactor: parseFloat((0.8 + Math.random() * 0.4).toFixed(2))
}))

export const mockForecastResults: ForecastResult[] = mockAggregationGroups.flatMap(agg => {
  const results: ForecastResult[] = []
  for (let i = 0; i < 14; i++) {
    const date = new Date()
    date.setDate(date.getDate() + i)
    const baseDaily = randomInRange(1, 20)
    const forecastValue = parseFloat((baseDaily * (0.8 + Math.random() * 0.4)).toFixed(2))
    const margin = forecastValue * 0.2
    results.push({
      aggId: agg.id,
      date: date.toISOString().split('T')[0],
      baseDaily,
      forecastValue,
      lowerBound: parseFloat((forecastValue - margin).toFixed(2)),
      upperBound: parseFloat((forecastValue + margin).toFixed(2)),
      confidence: 95
    })
  }
  return results
})

export const mockReplenishTargets: ReplenishTarget[] = mockAggregationGroups.map(agg => {
  const currentStock = randomInRange(0, 200)
  const displayTarget = randomInRange(50, 150)
  const salesTargetStock = randomInRange(80, 200)
  const targetStock = Math.max(displayTarget, salesTargetStock)
  const replenishGap = Math.max(0, targetStock - currentStock)
  const reasons = ['安全库存不足', '销量预测不足', '库存充足']
  return {
    aggId: agg.id,
    currentStock,
    displayTarget,
    salesTargetStock,
    targetStock,
    replenishGap,
    lockSuggestion: Math.ceil(replenishGap / 0.8),
    reason: replenishGap > 50 ? reasons[0] : replenishGap > 0 ? reasons[1] : reasons[2]
  }
})

export const mockWarehouseReplenish: WarehouseReplenish[] = mockAggregationGroups.flatMap(agg =>
  warehouses.map(warehouse => ({
    aggId: agg.id,
    warehouse,
    currentStock: randomInRange(0, 100),
    displayTarget: randomInRange(30, 80),
    displayGap: Math.max(0, randomInRange(30, 80) - randomInRange(0, 100)),
    allocatedGap: randomInRange(0, 50),
    totalGap: randomInRange(0, 100)
  }))
)

export const mockBdReplenish: BdReplenish[] = mockAggregationGroups.flatMap(agg =>
  bds.map(bd => ({
    aggId: agg.id,
    bd,
    currentStock: randomInRange(0, 50),
    allocatedTarget: randomInRange(10, 80),
    gap: Math.max(0, randomInRange(10, 80) - randomInRange(0, 50)),
    weight: parseFloat((Math.random() * 100).toFixed(2))
  }))
)

export const mockAccuracyRecords: AccuracyRecord[] = mockAggregationGroups.slice(0, 20).flatMap(agg => {
  const records: AccuracyRecord[] = []
  for (let i = 0; i < 30; i++) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const forecastValue = randomInRange(10, 100)
    const actualValue = parseFloat((forecastValue * (0.6 + Math.random() * 0.8)).toFixed(2))
    const ape = Math.min(1, Math.abs(actualValue - forecastValue) / Math.max(actualValue, 1))
    records.push({
      date: date.toISOString().split('T')[0],
      aggId: agg.id,
      forecastValue,
      actualValue,
      ape: parseFloat(ape.toFixed(4)),
      accuracy: parseFloat((1 - ape).toFixed(4))
    })
  }
  return records
})

export const mockConfigParams: ConfigParam[] = [
  { id: '1', name: '类目覆盖天数', category: '补货参数', value: 30, description: '销量覆盖库存计算使用的类目覆盖天数', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' },
  { id: '2', name: '品牌安全天数', category: '补货参数', value: 7, description: '销量覆盖库存计算使用的品牌安全天数', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' },
  { id: '3', name: '补货周期', category: '补货参数', value: 14, description: '补货周期天数', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' },
  { id: '4', name: '满足率系数', category: '补货参数', value: 0.85, description: '默认满足率系数', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' },
  { id: '5', name: '最小起订量', category: '补货参数', value: 5, description: '默认最小起订量', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' },
  { id: '6', name: 'w7权重', category: '销量权重', value: 0.2, description: '近7天销量权重', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' },
  { id: '7', name: 'w14权重', category: '销量权重', value: 0.3, description: '近14天销量权重', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' },
  { id: '8', name: 'w30权重', category: '销量权重', value: 0.3, description: '近30天销量权重', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' },
  { id: '9', name: 'w60权重', category: '销量权重', value: 0.15, description: '近60天销量权重', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' },
  { id: '10', name: 'w90权重', category: '销量权重', value: 0.05, description: '近90天销量权重', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' },
  { id: '11', name: '红色预警阈值', category: '预警参数', value: 50, description: '红色预警MAPE阈值(%)', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' },
  { id: '12', name: '黄色预警阈值', category: '预警参数', value: 30, description: '黄色预警MAPE阈值(%)', modifiedAt: '2024-01-15 10:30', modifiedBy: 'admin' }
]

export const mockAlertRecords: AlertRecord[] = [
  { id: '1', level: 'red', type: '准确率异常', message: '聚合组G001连续3天MAPE超过50%', aggId: 'G001', date: '2024-01-15 09:00', status: 'pending' },
  { id: '2', level: 'yellow', type: '准确率异常', message: '聚合组G002连续2天MAPE超过30%', aggId: 'G002', date: '2024-01-15 09:00', status: 'pending' },
  { id: '3', level: 'yellow', type: '库存预警', message: '上海仓库存低于安全库存阈值', date: '2024-01-15 08:30', status: 'handled' },
  { id: '4', level: 'green', type: '数据导入', message: '今日数据导入完成，共导入10000条记录', date: '2024-01-15 06:00', status: 'handled' },
  { id: '5', level: 'red', type: '准确率异常', message: '聚合组G003连续3天MAPE超过50%', aggId: 'G003', date: '2024-01-15 09:30', status: 'pending' }
]

export const mockImportLogs: ImportLog[] = [
  { id: '1', fileName: '在售表_20240115.xlsx', fileType: '在售表', rowCount: 15000, status: 'success', importedAt: '2024-01-15 06:00' },
  { id: '2', fileName: '销售数据_20240115.csv', fileType: '销售表', rowCount: 50000, status: 'success', importedAt: '2024-01-15 06:15' },
  { id: '3', fileName: '库存数据_20240115.xlsx', fileType: '库存表', rowCount: 8000, status: 'success', importedAt: '2024-01-15 06:30' },
  { id: '4', fileName: '营销日历_202401.xlsx', fileType: '营销日历', rowCount: 100, status: 'success', importedAt: '2024-01-15 06:35' },
  { id: '5', fileName: '来货计划_20240115.xlsx', fileType: '来货表', rowCount: 2000, status: 'failed', errorMessage: '字段缺失：预计到仓日期', importedAt: '2024-01-15 06:40' }
]

export const dashboardStats = {
  totalProducts: 12580,
  totalStock: 45680,
  todayForecast: 1250,
  todayActual: 1180,
  accuracy: 0.85,
  replenishGap: 3250,
  pendingAlerts: 3,
  handledAlerts: 2
}
