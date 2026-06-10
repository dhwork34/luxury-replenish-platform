import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue')
  },
  {
    path: '/data-import',
    name: 'DataImport',
    component: () => import('@/views/DataImport.vue')
  },
  {
    path: '/data-validation',
    name: 'DataValidation',
    component: () => import('@/views/DataValidation.vue')
  },
  {
    path: '/aggregation',
    name: 'Aggregation',
    component: () => import('@/views/Aggregation.vue')
  },
  {
    path: '/inventory',
    name: 'Inventory',
    component: () => import('@/views/Inventory.vue')
  },
  {
    path: '/sales-forecast',
    name: 'SalesForecast',
    component: () => import('@/views/SalesForecast.vue')
  },
  {
    path: '/replenish',
    name: 'Replenish',
    component: () => import('@/views/Replenish.vue')
  },
  {
    path: '/monitoring',
    name: 'Monitoring',
    component: () => import('@/views/Monitoring.vue')
  },
  {
    path: '/configuration',
    name: 'Configuration',
    component: () => import('@/views/Configuration.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
