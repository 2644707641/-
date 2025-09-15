<template>
  <div class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="collapsed ? '64px' : '256px'" class="layout-sidebar">
      <AppSidebar :collapsed="collapsed" @toggle="toggleSidebar" />
    </el-aside>
    
    <!-- 主内容区 -->
    <el-container class="layout-main">
      <!-- 顶部导航 -->
      <el-header height="60px" class="layout-header">
        <AppHeader 
          :collapsed="collapsed" 
          @toggle-sidebar="toggleSidebar"
          @logout="handleLogout"
        />
      </el-header>
      
      <!-- 面包屑导航 -->
      <div v-if="showBreadcrumb" class="breadcrumb-container">
        <AppBreadcrumb />
      </div>
      
      <!-- 主要内容 -->
      <el-main class="layout-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import AppSidebar from './components/Sidebar.vue'
import AppHeader from './components/Header.vue'
import AppBreadcrumb from './components/Breadcrumb.vue'
import { ElMessage } from 'element-plus'

interface Props {
  showBreadcrumb?: boolean
}

withDefaults(defineProps<Props>(), {
  showBreadcrumb: true
})

const router = useRouter()
const userStore = useUserStore()

// 侧边栏折叠状态
const collapsed = ref(false)

// 切换侧边栏
const toggleSidebar = () => {
  collapsed.value = !collapsed.value
}

// 处理登出
const handleLogout = async () => {
  try {
    await userStore.logout()
    ElMessage.success('登出成功')
    router.push('/login')
  } catch (error) {
    console.error('登出失败:', error)
    ElMessage.error('登出失败')
  }
}
</script>

<style scoped>
.layout-container {
  @apply h-screen flex;
}

.layout-sidebar {
  @apply bg-white shadow-sm border-r border-gray-200 transition-all duration-300;
}

.layout-main {
  @apply flex-1 flex flex-col;
}

.layout-header {
  @apply bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-4;
}

.breadcrumb-container {
  @apply bg-gray-50 px-4 py-2 border-b border-gray-200;
}

.layout-content {
  @apply flex-1 p-4 bg-gray-50;
}

/* 页面切换动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>