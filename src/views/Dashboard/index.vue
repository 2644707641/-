<template>
  <div class="dashboard-container">
    <h1 class="page-title">仪表盘</h1>
    
    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon pig">
          <el-icon><House /></el-icon>
        </div>
        <div class="stat-content">
          <h3 class="stat-number">{{ pigStats.total }}</h3>
          <p class="stat-label">总猪只数</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon health">
          <el-icon><MedicalKit /></el-icon>
        </div>
        <div class="stat-content">
          <h3 class="stat-number">{{ pigStats.healthy }}</h3>
          <p class="stat-label">健康猪只</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon feed">
          <el-icon><Bowl /></el-icon>
        </div>
        <div class="stat-content">
          <h3 class="stat-number">{{ feedStats.totalStock }}</h3>
          <p class="stat-label">饲料库存(吨)</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon finance">
          <el-icon><Money /></el-icon>
        </div>
        <div class="stat-content">
          <h3 class="stat-number">¥{{ financeStats.monthlyRevenue }}</h3>
          <p class="stat-label">本月收入</p>
        </div>
      </div>
    </div>
    
    <!-- 快速操作 -->
    <div class="quick-actions">
      <h2 class="section-title">快速操作</h2>
      <div class="action-grid">
        <el-button type="primary" size="large" @click="$router.push('/pigs/list')">
          <el-icon><Plus /></el-icon>
          添加猪只
        </el-button>
        <el-button type="success" size="large" @click="$router.push('/feed')">
          <el-icon><Bowl /></el-icon>
          饲料管理
        </el-button>
        <el-button type="warning" size="large" @click="$router.push('/health')">
          <el-icon><MedicalKit /></el-icon>
          健康检查
        </el-button>
        <el-button type="info" size="large" @click="$router.push('/reports')">
          <el-icon><Document /></el-icon>
          查看报表
        </el-button>
      </div>
    </div>
    
    <!-- 最近活动 -->
    <div class="recent-activities">
      <h2 class="section-title">最近活动</h2>
      <el-card>
        <el-timeline>
          <el-timeline-item
            v-for="activity in recentActivities"
            :key="activity.id"
            :timestamp="activity.time"
            :type="activity.type"
          >
            {{ activity.description }}
          </el-timeline-item>
        </el-timeline>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

// 统计数据
const pigStats = ref({
  total: 286,
  healthy: 275,
  sick: 8,
  quarantine: 3
})

const feedStats = ref({
  totalStock: 15.6,
  lowStock: 2
})

const financeStats = ref({
  monthlyRevenue: 125800,
  monthlyExpense: 89200
})

// 最近活动
const recentActivities = ref([
  {
    id: 1,
    description: '新增猪只 P001，品种：杜洛克',
    time: '2024-09-16 10:30',
    type: 'primary'
  },
  {
    id: 2,
    description: '完成第3栏猪只疫苗接种',
    time: '2024-09-16 09:15',
    type: 'success'
  },
  {
    id: 3,
    description: '采购饲料100吨入库',
    time: '2024-09-15 16:45',
    type: 'info'
  },
  {
    id: 4,
    description: '猪只P256健康状态异常，已隔离',
    time: '2024-09-15 14:20',
    type: 'warning'
  }
])

// 页面挂载时获取数据
onMounted(async () => {
  // 这里可以调用API获取真实数据
  console.log('Dashboard mounted')
})
</script>

<style scoped>
.dashboard-container {
  @apply space-y-6;
}

.page-title {
  @apply text-3xl font-bold text-gray-800 mb-6;
}

.stats-grid {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6;
}

.stat-card {
  @apply bg-white rounded-lg p-6 shadow-sm border border-gray-200 flex items-center space-x-4;
}

.stat-icon {
  @apply w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl;
}

.stat-icon.pig {
  @apply bg-blue-500;
}

.stat-icon.health {
  @apply bg-green-500;
}

.stat-icon.feed {
  @apply bg-orange-500;
}

.stat-icon.finance {
  @apply bg-purple-500;
}

.stat-content {
  @apply flex-1;
}

.stat-number {
  @apply text-2xl font-bold text-gray-800 mb-1;
}

.stat-label {
  @apply text-sm text-gray-600;
}

.section-title {
  @apply text-xl font-semibold text-gray-800 mb-4;
}

.quick-actions {
  @apply bg-white rounded-lg p-6 shadow-sm border border-gray-200;
}

.action-grid {
  @apply grid grid-cols-2 md:grid-cols-4 gap-4;
}

.recent-activities {
  @apply bg-white rounded-lg p-6 shadow-sm border border-gray-200;
}

:deep(.el-timeline-item__timestamp) {
  @apply text-xs text-gray-500;
}
</style>