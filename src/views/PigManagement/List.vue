<template>
  <div class="pig-list-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2 class="page-title">猪只管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="showAddDialog = true">
          <el-icon><Plus /></el-icon>
          添加猪只
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <StatCard
        title="总猪只数"
        :value="pigStore.statistics.total"
        icon="House"
        type="primary"
      />
      <StatCard
        title="健康猪只"
        :value="pigStore.statistics.healthy"
        icon="MedicalKit"
        type="success"
      />
      <StatCard
        title="患病猪只"
        :value="pigStore.statistics.sick"
        icon="Warning"
        type="warning"
      />
      <StatCard
        title="隔离猪只"
        :value="pigStore.statistics.quarantine"
        icon="Lock"
        type="danger"
      />
    </div>

    <!-- 搜索和筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="耳标号">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入耳标号"
            clearable
            @input="handleSearch"
          />
        </el-form-item>
        <el-form-item label="品种">
          <el-select
            v-model="searchForm.breed"
            placeholder="请选择品种"
            clearable
            @change="handleSearch"
          >
            <el-option label="杜洛克" value="杜洛克" />
            <el-option label="长白" value="长白" />
            <el-option label="大白" value="大白" />
            <el-option label="约克夏" value="约克夏" />
          </el-select>
        </el-form-item>
        <el-form-item label="健康状态">
          <el-select
            v-model="searchForm.healthStatus"
            placeholder="请选择健康状态"
            clearable
            @change="handleSearch"
          >
            <el-option label="健康" value="healthy" />
            <el-option label="患病" value="sick" />
            <el-option label="隔离" value="quarantine" />
          </el-select>
        </el-form-item>
        <el-form-item label="圈舍位置">
          <el-input
            v-model="searchForm.location"
            placeholder="请输入圈舍位置"
            clearable
            @input="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <DataTable
      :data="pigStore.pigs"
      :columns="tableColumns"
      :loading="pigStore.loading"
      :total="pigStore.pagination.total"
      :current-page="pigStore.pagination.current"
      :page-size="pigStore.pagination.pageSize"
      selection
      show-index
      @edit="handleEdit"
      @delete="handleDelete"
      @selection-change="handleSelectionChange"
      @current-change="handlePageChange"
      @size-change="handleSizeChange"
    >
      <template #healthStatus="{ row }">
        <el-tag
          :type="getHealthStatusType(row.healthStatus)"
          size="small"
        >
          {{ getHealthStatusText(row.healthStatus) }}
        </el-tag>
      </template>
      
      <template #actions="{ row }">
        <el-button type="text" size="small" @click="handleView(row)">
          查看
        </el-button>
        <el-button type="text" size="small" @click="handleEdit(row)">
          编辑
        </el-button>
        <el-button type="text" size="small" @click="handleDelete(row)">
          删除
        </el-button>
      </template>
    </DataTable>

    <!-- 添加/编辑对话框 -->
    <el-dialog
      v-model="showAddDialog"
      :title="editingPig ? '编辑猪只' : '添加猪只'"
      width="600px"
    >
      <FormBuilder
        v-model="pigForm"
        :fields="pigFormFields"
        :submitting="submitting"
        @submit="handleSubmit"
        @reset="handleReset"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePigStore } from '@/stores/pig'
import DataTable from '@/components/DataTable/index.vue'
import FormBuilder from '@/components/FormBuilder/index.vue'
import StatCard from '@/components/StatCard/index.vue'
import type { Pig } from '@/types'

const pigStore = usePigStore()

// 搜索表单
const searchForm = reactive({
  keyword: '',
  breed: '',
  healthStatus: '',
  location: ''
})

// 表格列配置
const tableColumns = [
  { key: 'earTag', title: '耳标号', width: 120, sortable: true },
  { key: 'breed', title: '品种', width: 100 },
  { key: 'gender', title: '性别', width: 80, formatter: (value: string) => {
    const genderMap = { male: '公', female: '母', castrated: '阉割' }
    return genderMap[value as keyof typeof genderMap] || value
  }},
  { key: 'birthDate', title: '出生日期', width: 120, formatter: (value: string) => {
    return new Date(value).toLocaleDateString()
  }},
  { key: 'weight', title: '体重(kg)', width: 100 },
  { key: 'healthStatus', title: '健康状态', width: 100 },
  { key: 'location', title: '圈舍位置', width: 120 }
]

// 对话框状态
const showAddDialog = ref(false)
const editingPig = ref<Pig | null>(null)
const submitting = ref(false)

// 表单数据
const pigForm = ref({
  earTag: '',
  breed: '',
  gender: '',
  birthDate: '',
  weight: 0,
  location: '',
  parentId: ''
})

// 表单字段配置
const pigFormFields = [
  {
    key: 'earTag',
    label: '耳标号',
    type: 'input' as const,
    required: true,
    placeholder: '请输入耳标号',
    span: 12
  },
  {
    key: 'breed',
    label: '品种',
    type: 'select' as const,
    required: true,
    placeholder: '请选择品种',
    span: 12,
    options: [
      { label: '杜洛克', value: '杜洛克' },
      { label: '长白', value: '长白' },
      { label: '大白', value: '大白' },
      { label: '约克夏', value: '约克夏' }
    ]
  },
  {
    key: 'gender',
    label: '性别',
    type: 'radio' as const,
    required: true,
    span: 12,
    options: [
      { label: '公', value: 'male' },
      { label: '母', value: 'female' },
      { label: '阉割', value: 'castrated' }
    ]
  },
  {
    key: 'birthDate',
    label: '出生日期',
    type: 'date' as const,
    required: true,
    placeholder: '请选择出生日期',
    span: 12
  },
  {
    key: 'weight',
    label: '体重(kg)',
    type: 'number' as const,
    required: true,
    placeholder: '请输入体重',
    span: 12,
    min: 0,
    max: 1000,
    precision: 1
  },
  {
    key: 'location',
    label: '圈舍位置',
    type: 'input' as const,
    required: true,
    placeholder: '请输入圈舍位置',
    span: 12
  }
]

// 选中的行
const selectedRows = ref<Pig[]>([])

// 生命周期
onMounted(async () => {
  await loadData()
})

// 加载数据
const loadData = async () => {
  try {
    await pigStore.fetchPigs()
    await pigStore.fetchStatistics()
  } catch (error) {
    ElMessage.error('加载数据失败')
  }
}

// 搜索处理
const handleSearch = () => {
  pigStore.setSearchFilters(searchForm)
  pigStore.fetchPigs()
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    keyword: '',
    breed: '',
    healthStatus: '',
    location: ''
  })
  pigStore.resetSearchFilters()
  pigStore.fetchPigs()
}

// 查看详情
const handleView = (pig: Pig) => {
  // 跳转到详情页面
  console.log('查看猪只详情:', pig)
}

// 编辑
const handleEdit = (pig: Pig) => {
  editingPig.value = pig
  pigForm.value = {
    earTag: pig.earTag,
    breed: pig.breed,
    gender: pig.gender,
    birthDate: pig.birthDate.toString(),
    weight: pig.weight,
    location: pig.location,
    parentId: pig.parentId || ''
  }
  showAddDialog.value = true
}

// 删除
const handleDelete = async (pig: Pig) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除猪只 ${pig.earTag} 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await pigStore.deletePig(pig.id)
    ElMessage.success('删除成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 提交表单
const handleSubmit = async (data: any) => {
  submitting.value = true
  try {
    if (editingPig.value) {
      await pigStore.updatePig(editingPig.value.id, data)
      ElMessage.success('更新成功')
    } else {
      await pigStore.addPig(data)
      ElMessage.success('添加成功')
    }
    
    showAddDialog.value = false
    handleReset()
  } catch (error) {
    ElMessage.error(editingPig.value ? '更新失败' : '添加失败')
  } finally {
    submitting.value = false
  }
}

// 重置表单
const handleReset = () => {
  editingPig.value = null
  pigForm.value = {
    earTag: '',
    breed: '',
    gender: '',
    birthDate: '',
    weight: 0,
    location: '',
    parentId: ''
  }
}

// 选择变化
const handleSelectionChange = (selection: Pig[]) => {
  selectedRows.value = selection
}

// 分页变化
const handlePageChange = (page: number) => {
  pigStore.fetchPigs({ page })
}

const handleSizeChange = (size: number) => {
  pigStore.fetchPigs({ pageSize: size })
}

// 导出数据
const handleExport = () => {
  ElMessage.info('导出功能开发中...')
}

// 健康状态辅助函数
const getHealthStatusType = (status: string) => {
  const typeMap = {
    healthy: 'success',
    sick: 'warning',
    quarantine: 'danger'
  }
  return typeMap[status as keyof typeof typeMap] || 'info'
}

const getHealthStatusText = (status: string) => {
  const textMap = {
    healthy: '健康',
    sick: '患病',
    quarantine: '隔离'
  }
  return textMap[status as keyof typeof textMap] || status
}
</script>

<style scoped>
.pig-list-container {
  @apply space-y-6;
}

.page-header {
  @apply flex items-center justify-between;
}

.page-title {
  @apply text-2xl font-bold text-gray-800 m-0;
}

.header-actions {
  @apply flex items-center space-x-2;
}

.stats-grid {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6;
}

.search-card {
  @apply bg-white;
}
</style>