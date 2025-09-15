<template>
  <div class="sidebar-container">
    <!-- Logo区域 -->
    <div class="logo-container">
      <div class="logo">
        <el-icon size="32" color="#409EFF">
          <Farm />
        </el-icon>
        <span v-if="!collapsed" class="logo-text">养猪场管理</span>
      </div>
    </div>
    
    <!-- 菜单 -->
    <el-menu
      :default-active="activeMenu"
      :collapse="collapsed"
      :router="true"
      class="sidebar-menu"
    >
      <el-menu-item index="/dashboard">
        <el-icon><Odometer /></el-icon>
        <template #title>仪表盘</template>
      </el-menu-item>
      
      <el-sub-menu index="pig">
        <template #title>
          <el-icon><House /></el-icon>
          <span>猪只管理</span>
        </template>
        <el-menu-item index="/pigs/list">猪只列表</el-menu-item>
        <el-menu-item index="/pigs/breeding">繁殖管理</el-menu-item>
      </el-sub-menu>
      
      <el-menu-item index="/feed">
        <el-icon><Bowl /></el-icon>
        <template #title>饲料管理</template>
      </el-menu-item>
      
      <el-menu-item index="/health">
        <el-icon><MedicalKit /></el-icon>
        <template #title>健康管理</template>
      </el-menu-item>
      
      <el-menu-item index="/finance">
        <el-icon><Money /></el-icon>
        <template #title>财务管理</template>
      </el-menu-item>
      
      <el-menu-item index="/reports">
        <el-icon><Document /></el-icon>
        <template #title>报表中心</template>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

interface Props {
  collapsed?: boolean
}

defineProps<Props>()

const route = useRoute()

// 当前激活的菜单项
const activeMenu = computed(() => {
  const path = route.path
  if (path.startsWith('/pigs')) {
    return path
  }
  return path
})
</script>

<style scoped>
.sidebar-container {
  @apply h-full flex flex-col;
}

.logo-container {
  @apply h-16 flex items-center justify-center border-b border-gray-200;
}

.logo {
  @apply flex items-center space-x-2;
}

.logo-text {
  @apply text-lg font-semibold text-gray-800;
}

.sidebar-menu {
  @apply flex-1 border-r-0;
}

:deep(.el-menu-item) {
  @apply text-gray-700;
}

:deep(.el-menu-item:hover) {
  @apply bg-blue-50 text-blue-600;
}

:deep(.el-menu-item.is-active) {
  @apply bg-blue-100 text-blue-600;
}

:deep(.el-sub-menu__title) {
  @apply text-gray-700;
}

:deep(.el-sub-menu__title:hover) {
  @apply bg-blue-50 text-blue-600;
}
</style>