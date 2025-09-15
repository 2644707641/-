<template>
  <div class="header-container">
    <!-- 左侧 -->
    <div class="header-left">
      <!-- 菜单折叠按钮 -->
      <el-button 
        type="text" 
        size="large" 
        @click="$emit('toggleSidebar')"
        class="toggle-btn"
      >
        <el-icon>
          <Fold v-if="!collapsed" />
          <Expand v-else />
        </el-icon>
      </el-button>
      
      <!-- 系统标题 -->
      <h1 class="system-title">养猪场管理系统</h1>
    </div>
    
    <!-- 右侧 -->
    <div class="header-right">
      <!-- 通知 -->
      <el-badge :value="3" :hidden="false">
        <el-button type="text" size="large" class="icon-btn">
          <el-icon><Bell /></el-icon>
        </el-button>
      </el-badge>
      
      <!-- 用户信息 -->
      <el-dropdown trigger="click" class="user-dropdown">
        <div class="user-info">
          <el-avatar :size="32">
            <el-icon><User /></el-icon>
          </el-avatar>
          <span class="username">{{ userStore.user?.username || '用户' }}</span>
          <el-icon class="arrow-down"><ArrowDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item>
              <el-icon><User /></el-icon>
              个人中心
            </el-dropdown-item>
            <el-dropdown-item>
              <el-icon><Setting /></el-icon>
              系统设置
            </el-dropdown-item>
            <el-dropdown-item divided @click="$emit('logout')">
              <el-icon><SwitchButton /></el-icon>
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@/stores/user'

interface Props {
  collapsed?: boolean
}

defineProps<Props>()

defineEmits<{
  toggleSidebar: []
  logout: []
}>()

const userStore = useUserStore()
</script>

<style scoped>
.header-container {
  @apply w-full h-full flex items-center justify-between;
}

.header-left {
  @apply flex items-center space-x-4;
}

.toggle-btn {
  @apply text-gray-600 hover:text-blue-600 hover:bg-blue-50;
}

.system-title {
  @apply text-xl font-semibold text-gray-800 m-0;
}

.header-right {
  @apply flex items-center space-x-4;
}

.icon-btn {
  @apply text-gray-600 hover:text-blue-600 hover:bg-blue-50;
}

.user-dropdown {
  @apply cursor-pointer;
}

.user-info {
  @apply flex items-center space-x-2 px-3 py-1 rounded-lg hover:bg-gray-50;
}

.username {
  @apply text-gray-700 font-medium;
}

.arrow-down {
  @apply text-gray-400 text-sm;
}
</style>