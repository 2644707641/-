<template>
  <el-breadcrumb separator="/" class="breadcrumb">
    <el-breadcrumb-item 
      v-for="item in breadcrumbList" 
      :key="item.path"
      :to="item.to"
    >
      {{ item.title }}
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

interface BreadcrumbItem {
  title: string
  path: string
  to?: string
}

// 路由标题映射
const routeTitleMap: Record<string, string> = {
  '/dashboard': '仪表盘',
  '/pigs': '猪只管理',
  '/pigs/list': '猪只列表',
  '/pigs/detail': '猪只详情',
  '/feed': '饲料管理',
  '/health': '健康管理',
  '/finance': '财务管理',
  '/reports': '报表中心'
}

// 生成面包屑列表
const breadcrumbList = computed(() => {
  const pathArray = route.path.split('/').filter(Boolean)
  const breadcrumbs: BreadcrumbItem[] = []
  
  // 添加首页
  breadcrumbs.push({
    title: '首页',
    path: '/',
    to: '/dashboard'
  })
  
  // 构建路径面包屑
  let currentPath = ''
  pathArray.forEach((path, index) => {
    currentPath += `/${path}`
    const title = routeTitleMap[currentPath] || route.meta.title as string || path
    
    breadcrumbs.push({
      title,
      path: currentPath,
      to: index === pathArray.length - 1 ? undefined : currentPath // 最后一项不可点击
    })
  })
  
  return breadcrumbs
})
</script>

<style scoped>
.breadcrumb {
  @apply text-sm text-gray-600;
}

:deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  @apply text-gray-800 font-medium;
}
</style>