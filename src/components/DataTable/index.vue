<template>
  <div class="data-table-container">
    <!-- 表格头部 -->
    <div v-if="showHeader" class="table-header">
      <div class="header-left">
        <slot name="header-left">
          <h3 class="table-title">{{ title }}</h3>
        </slot>
      </div>
      <div class="header-right">
        <slot name="header-right">
          <el-button v-if="showRefresh" type="text" @click="handleRefresh">
            <el-icon><Refresh /></el-icon>
          </el-button>
        </slot>
      </div>
    </div>

    <!-- 搜索区域 -->
    <div v-if="showSearch" class="search-area">
      <slot name="search">
        <el-input
          v-model="searchKeyword"
          placeholder="请输入搜索关键词"
          clearable
          class="search-input"
          @input="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </slot>
    </div>

    <!-- 表格 -->
    <el-table
      :data="tableData"
      :loading="loading"
      v-bind="$attrs"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange"
      class="data-table"
    >
      <!-- 选择列 -->
      <el-table-column
        v-if="selection"
        type="selection"
        width="55"
        align="center"
      />

      <!-- 序号列 -->
      <el-table-column
        v-if="showIndex"
        type="index"
        label="序号"
        width="80"
        align="center"
      />

      <!-- 动态列 -->
      <el-table-column
        v-for="column in columns"
        :key="column.key"
        :prop="column.key"
        :label="column.title"
        :width="column.width"
        :min-width="column.minWidth"
        :sortable="column.sortable"
        :align="column.align || 'left'"
        :show-overflow-tooltip="column.showOverflowTooltip !== false"
      >
        <template #default="{ row, column: col, $index }">
          <slot :name="column.key" :row="row" :column="col" :index="$index">
            <span v-if="column.formatter">
              {{ column.formatter(row[column.key], row, $index) }}
            </span>
            <span v-else>{{ row[column.key] }}</span>
          </slot>
        </template>
      </el-table-column>

      <!-- 操作列 -->
      <el-table-column
        v-if="showActions"
        label="操作"
        :width="actionWidth"
        align="center"
        fixed="right"
      >
        <template #default="{ row, $index }">
          <slot name="actions" :row="row" :index="$index">
            <el-button type="text" size="small" @click="$emit('edit', row, $index)">
              编辑
            </el-button>
            <el-button type="text" size="small" @click="$emit('delete', row, $index)">
              删除
            </el-button>
          </slot>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div v-if="showPagination" class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="pageSizes"
        :layout="paginationLayout"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { TableColumn } from '@/types'

interface Props {
  data: any[]
  columns: TableColumn[]
  loading?: boolean
  title?: string
  showHeader?: boolean
  showSearch?: boolean
  showIndex?: boolean
  selection?: boolean
  showActions?: boolean
  actionWidth?: number
  showRefresh?: boolean
  showPagination?: boolean
  total?: number
  pageSize?: number
  currentPage?: number
  pageSizes?: number[]
  paginationLayout?: string
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  columns: () => [],
  loading: false,
  title: '',
  showHeader: true,
  showSearch: true,
  showIndex: false,
  selection: false,
  showActions: true,
  actionWidth: 120,
  showRefresh: true,
  showPagination: true,
  total: 0,
  pageSize: 20,
  currentPage: 1,
  pageSizes: () => [10, 20, 50, 100],
  paginationLayout: 'total, sizes, prev, pager, next, jumper'
})

const emit = defineEmits<{
  edit: [row: any, index: number]
  delete: [row: any, index: number]
  selectionChange: [selection: any[]]
  sortChange: [sort: { prop: string; order: string }]
  refresh: []
  search: [keyword: string]
  sizeChange: [size: number]
  currentChange: [page: number]
}>()

// 搜索关键词
const searchKeyword = ref('')

// 表格数据
const tableData = computed(() => {
  if (!searchKeyword.value) {
    return props.data
  }
  
  // 简单的搜索过滤
  return props.data.filter(item => {
    return Object.values(item).some(value => 
      String(value).toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  })
})

// 当前页码
const currentPage = ref(props.currentPage)
const pageSize = ref(props.pageSize)

// 监听props变化
watch(() => props.currentPage, (val) => {
  currentPage.value = val
})

watch(() => props.pageSize, (val) => {
  pageSize.value = val
})

// 事件处理
const handleSelectionChange = (selection: any[]) => {
  emit('selectionChange', selection)
}

const handleSortChange = (sort: { prop: string; order: string }) => {
  emit('sortChange', sort)
}

const handleRefresh = () => {
  emit('refresh')
}

const handleSearch = (keyword: string) => {
  emit('search', keyword)
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  emit('sizeChange', size)
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  emit('currentChange', page)
}
</script>

<style scoped>
.data-table-container {
  @apply bg-white rounded-lg shadow-sm border border-gray-200;
}

.table-header {
  @apply flex items-center justify-between p-4 border-b border-gray-200;
}

.header-left {
  @apply flex items-center;
}

.table-title {
  @apply text-lg font-semibold text-gray-800 m-0;
}

.header-right {
  @apply flex items-center space-x-2;
}

.search-area {
  @apply p-4 border-b border-gray-200 bg-gray-50;
}

.search-input {
  @apply max-w-xs;
}

.data-table {
  @apply w-full;
}

.pagination-container {
  @apply flex justify-end p-4 border-t border-gray-200;
}

:deep(.el-table th) {
  @apply bg-gray-50 text-gray-700 font-medium;
}

:deep(.el-table td) {
  @apply text-gray-600;
}

:deep(.el-table .el-table__row:hover) {
  @apply bg-blue-50;
}
</style>