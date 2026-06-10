export interface Product {
  id: string
  brand: string
  category1: string
  category3: string
  series: string
  material: string
  color: string
  size: string
  priceBand: string
  sku: string
}

export interface AggregationGroup {
  id: string
  category1: string
  category3: string
  brand: string
  series: string
  materialGroup: string
  colorGroup: string
  sizeGroup: string
  priceBand: string
  productCount: number
}

export interface Stock {
  aggId: string
  warehouse: string
  bd: string
  supplyType: string
  quantity: number
  createdAt: string
}

export interface SalesRecord {
  aggId: string
  date: string
  quantity: number
  returnQuantity: number
  validQuantity: number
  price: number
}

export interface Factor {
  aggId: string
  seasonFactor: number
  channelFactor: number
  holidayFactor: number
  newProductFactor: number
  growthFactor: number
  activityLift: number
  trendFactor: number
}

export interface ForecastResult {
  aggId: string
  date: string
  baseDaily: number
  forecastValue: number
  lowerBound: number
  upperBound: number
  confidence: number
}

export interface ReplenishTarget {
  aggId: string
  currentStock: number
  displayTarget: number
  salesTargetStock: number
  targetStock: number
  replenishGap: number
  lockSuggestion: number
  reason: string
}

export interface WarehouseReplenish {
  aggId: string
  warehouse: string
  currentStock: number
  displayTarget: number
  displayGap: number
  allocatedGap: number
  totalGap: number
}

export interface BdReplenish {
  aggId: string
  bd: string
  currentStock: number
  allocatedTarget: number
  gap: number
  weight: number
}

export interface AccuracyRecord {
  date: string
  aggId: string
  forecastValue: number
  actualValue: number
  ape: number
  accuracy: number
}

export interface ConfigParam {
  id: string
  name: string
  category: string
  value: number | string
  description: string
  modifiedAt: string
  modifiedBy: string
}

export interface AlertRecord {
  id: string
  level: 'red' | 'yellow' | 'green'
  type: string
  message: string
  aggId?: string
  date: string
  status: 'pending' | 'handled'
}

export interface ImportLog {
  id: string
  fileName: string
  fileType: string
  rowCount: number
  status: 'success' | 'failed' | 'processing'
  errorMessage?: string
  importedAt: string
}
