<template>
  <div class="stat-card" :class="cardClass">
    <div class="stat-icon" :class="iconClass">
      <slot name="icon">
        <el-icon :size="iconSize">
          <component :is="icon" />
        </el-icon>
      </slot>
    </div>
    
    <div class="stat-content">
      <div class="stat-value">
        <slot name="value">
          <span class="value-number">{{ displayValue }}</span>
          <span v-if="unit" class="value-unit">{{ unit }}</span>
        </slot>
      </div>
      
      <div class="stat-title">
        <slot name="title">{{ title }}</slot>
      </div>
      
      <div v-if="subtitle || $slots.subtitle" class="stat-subtitle">
        <slot name="subtitle">{{ subtitle }}</slot>
      </div>
      
      <div v-if="showTrend && (trend !== undefined || $slots.trend)" class="stat-trend">
        <slot name="trend">
          <span class="trend-value" :class="trendClass">
            <el-icon class="trend-icon">
              <CaretTop v-if="trend > 0" />
              <CaretBottom v-else-if="trend < 0" />
              <Minus v-else />
            </el-icon>
            {{ Math.abs(trend) }}%
          </span>
          <span class="trend-text">{{ trendText }}</span>
        </slot>
      </div>
    </div>
    
    <div v-if="showExtra || $slots.extra" class="stat-extra">
      <slot name="extra">
        <el-button type="text" size="small" @click="$emit('click')">
          查看详情
        </el-button>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  title: string
  value: number | string
  unit?: string
  icon?: string
  iconSize?: number
  subtitle?: string
  trend?: number
  trendText?: string
  showTrend?: boolean
  showExtra?: boolean
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  size?: 'small' | 'default' | 'large'
  loading?: boolean
  precision?: number
}

const props = withDefaults(defineProps<Props>(), {
  value: 0,
  iconSize: 32,
  showTrend: false,
  showExtra: false,
  type: 'primary',
  size: 'default',
  loading: false,
  precision: 0,
  trendText: '较上期'
})

defineEmits<{
  click: []
}>()

// 格式化显示值
const displayValue = computed(() => {
  if (typeof props.value === 'string') {
    return props.value
  }
  
  if (props.precision > 0) {
    return props.value.toFixed(props.precision)
  }
  
  // 数字格式化（千分位）
  return props.value.toLocaleString()
})

// 卡片样式类
const cardClass = computed(() => [
  `stat-card--${props.type}`,
  `stat-card--${props.size}`,
  {
    'stat-card--loading': props.loading
  }
])

// 图标样式类
const iconClass = computed(() => [
  `stat-icon--${props.type}`
])

// 趋势样式类
const trendClass = computed(() => {
  if (props.trend === undefined) return ''
  
  if (props.trend > 0) return 'trend-up'
  if (props.trend < 0) return 'trend-down'
  return 'trend-flat'
})
</script>

<style scoped>
.stat-card {
  @apply bg-white rounded-lg p-6 shadow-sm border border-gray-200 relative overflow-hidden transition-all duration-200;
}

.stat-card:hover {
  @apply shadow-md;
}

.stat-card--loading {
  @apply opacity-50 pointer-events-none;
}

.stat-card--small {
  @apply p-4;
}

.stat-card--large {
  @apply p-8;
}

/* 卡片类型样式 */
.stat-card--primary::before {
  @apply absolute top-0 left-0 w-1 h-full bg-blue-500;
  content: '';
}

.stat-card--success::before {
  @apply absolute top-0 left-0 w-1 h-full bg-green-500;
  content: '';
}

.stat-card--warning::before {
  @apply absolute top-0 left-0 w-1 h-full bg-orange-500;
  content: '';
}

.stat-card--danger::before {
  @apply absolute top-0 left-0 w-1 h-full bg-red-500;
  content: '';
}

.stat-card--info::before {
  @apply absolute top-0 left-0 w-1 h-full bg-gray-500;
  content: '';
}

.stat-icon {
  @apply w-16 h-16 rounded-lg flex items-center justify-center mb-4 text-white;
}

.stat-icon--primary {
  @apply bg-blue-500;
}

.stat-icon--success {
  @apply bg-green-500;
}

.stat-icon--warning {
  @apply bg-orange-500;
}

.stat-icon--danger {
  @apply bg-red-500;
}

.stat-icon--info {
  @apply bg-gray-500;
}

.stat-content {
  @apply mb-4;
}

.stat-value {
  @apply flex items-baseline mb-2;
}

.value-number {
  @apply text-3xl font-bold text-gray-800;
}

.value-unit {
  @apply text-sm text-gray-500 ml-1;
}

.stat-title {
  @apply text-gray-600 font-medium mb-1;
}

.stat-subtitle {
  @apply text-sm text-gray-500;
}

.stat-trend {
  @apply flex items-center mt-2;
}

.trend-value {
  @apply flex items-center text-sm font-medium mr-2;
}

.trend-icon {
  @apply mr-1;
}

.trend-up {
  @apply text-green-600;
}

.trend-down {
  @apply text-red-600;
}

.trend-flat {
  @apply text-gray-600;
}

.trend-text {
  @apply text-xs text-gray-500;
}

.stat-extra {
  @apply flex justify-end;
}
</style>