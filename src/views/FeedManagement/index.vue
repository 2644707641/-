<template>
  <div class="feed-management-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2 class="page-title">饲料管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="showAddFeedDialog = true">
          <el-icon><Plus /></el-icon>
          添加饲料
        </el-button>
        <el-button type="success" @click="showFeedingDialog = true">
          <el-icon><Bowl /></el-icon>
          记录喂食
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <StatCard
        title="饲料种类"
        :value="feedStats.totalTypes"
        icon="Bowl"
        type="primary"
      />
      <StatCard
        title="总库存(吨)"
        :value="feedStats.totalStock"
        :precision="1"
        icon="House"
        type="success"
      />
      <StatCard
        title="低库存预警"
        :value="feedStats.lowStockCount"
        icon="Warning"
        type="warning"
      />
      <StatCard
        title="本月消耗(吨)"
        :value="feedStats.monthlyConsumption"
        :precision="1"
        icon="TrendCharts"
        type="info"
      />
    </div>

    <!-- Tab切换 -->
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <!-- 饲料库存 -->
      <el-tab-pane label="饲料库存" name="inventory">
        <DataTable
          :data="feedList"
          :columns="feedColumns"
          :loading="loading"
          show-index
          @edit="handleEditFeed"
          @delete="handleDeleteFeed"
        >
          <template #stock="{ row }">
            <span :class="getStockClass(row.stock, row.minStock)">
              {{ row.stock }} {{ row.unit }}
            </span>
          </template>
          
          <template #expiryDate="{ row }">
            <span :class="getExpiryClass(row.expiryDate)">
              {{ formatDate(row.expiryDate) }}
            </span>
          </template>
          
          <template #actions="{ row }">
            <el-button type="text" size="small" @click="handleEditFeed(row)">
              编辑
            </el-button>
            <el-button type="text" size="small" @click="handleDeleteFeed(row)">
              删除
            </el-button>
          </template>
        </DataTable>
      </el-tab-pane>

      <!-- 喂食记录 -->
      <el-tab-pane label="喂食记录" name="feeding">
        <DataTable
          :data="feedingRecords"
          :columns="feedingColumns"
          :loading="loading"
          show-index
        >
          <template #feedTime="{ row }">
            {{ formatDateTime(row.feedTime) }}
          </template>
        </DataTable>
      </el-tab-pane>
    </el-tabs>

    <!-- 添加/编辑饲料对话框 -->
    <el-dialog
      v-model="showAddFeedDialog"
      :title="editingFeed ? '编辑饲料' : '添加饲料'"
      width="600px"
    >
      <FormBuilder
        v-model="feedForm"
        :fields="feedFormFields"
        :submitting="submitting"
        @submit="handleSubmitFeed"
        @reset="handleResetFeed"
      />
    </el-dialog>

    <!-- 喂食记录对话框 -->
    <el-dialog
      v-model="showFeedingDialog"
      title="记录喂食"
      width="500px"
    >
      <FormBuilder
        v-model="feedingForm"
        :fields="feedingFormFields"
        :submitting="submitting"
        @submit="handleSubmitFeeding"
        @reset="handleResetFeeding"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import DataTable from '@/components/DataTable/index.vue'
import FormBuilder from '@/components/FormBuilder/index.vue'
import StatCard from '@/components/StatCard/index.vue'

// 状态管理
const activeTab = ref('inventory')
const loading = ref(false)
const submitting = ref(false)

// 统计数据
const feedStats = reactive({
  totalTypes: 8,
  totalStock: 125.6,
  lowStockCount: 2,
  monthlyConsumption: 45.8
})

// 饲料列表
const feedList = ref([
  {
    id: '1',
    name: '中猪配合饲料',
    type: '浓缩料',
    brand: '正大集团',
    unitPrice: 3.2,
    stock: 25.5,
    minStock: 10,
    unit: '吨',
    expiryDate: new Date('2024-12-31'),
    supplier: '正大集团有限公司'
  },
  {
    id: '2',
    name: '仔猪预混料',
    type: '预混料',
    brand: '新希望',
    unitPrice: 3.8,
    stock: 8.2,
    minStock: 15,
    unit: '吨',
    expiryDate: new Date('2024-11-15'),
    supplier: '新希望六和股份有限公司'
  }
])

// 喂食记录
const feedingRecords = ref([
  {
    id: '1',
    pigId: 'P001',
    pigEarTag: 'P001',
    feedName: '中猪配合饲料',
    amount: 2.5,
    feedTime: new Date('2024-09-16 08:00'),
    operator: '张三',
    notes: '正常喂食'
  },
  {
    id: '2',
    pigId: 'P002',
    pigEarTag: 'P002',
    feedName: '仔猪预混料',
    amount: 1.8,
    feedTime: new Date('2024-09-16 08:15'),
    operator: '李四',
    notes: ''
  }
])

// 表格列配置
const feedColumns = [
  { key: 'name', title: '饲料名称', width: 150 },
  { key: 'type', title: '饲料类型', width: 100 },
  { key: 'brand', title: '品牌', width: 120 },
  { key: 'unitPrice', title: '单价(元/kg)', width: 120, formatter: (value: number) => `¥${value.toFixed(2)}` },
  { key: 'stock', title: '库存', width: 120 },
  { key: 'expiryDate', title: '保质期', width: 120 },
  { key: 'supplier', title: '供应商', minWidth: 200 }
]

const feedingColumns = [
  { key: 'pigEarTag', title: '猪只耳标', width: 120 },
  { key: 'feedName', title: '饲料名称', width: 150 },
  { key: 'amount', title: '喂食量(kg)', width: 120, formatter: (value: number) => value.toFixed(1) },
  { key: 'feedTime', title: '喂食时间', width: 160 },
  { key: 'operator', title: '操作员', width: 100 },
  { key: 'notes', title: '备注', minWidth: 150 }
]

// 对话框状态
const showAddFeedDialog = ref(false)
const showFeedingDialog = ref(false)
const editingFeed = ref(null)

// 表单数据
const feedForm = ref({
  name: '',
  type: '',
  brand: '',
  unitPrice: 0,
  stock: 0,
  minStock: 0,
  unit: 'kg',
  expiryDate: '',
  supplier: ''
})

const feedingForm = ref({
  pigId: '',
  feedId: '',
  amount: 0,
  feedTime: '',
  notes: ''
})

// 表单字段配置
const feedFormFields = [
  { key: 'name', label: '饲料名称', type: 'input' as const, required: true, span: 12 },
  { key: 'type', label: '饲料类型', type: 'select' as const, required: true, span: 12,
    options: [
      { label: '浓缩料', value: '浓缩料' },
      { label: '预混料', value: '预混料' },
      { label: '添加剂', value: '添加剂' }
    ]
  },
  { key: 'brand', label: '品牌', type: 'input' as const, required: true, span: 12 },
  { key: 'unitPrice', label: '单价(元/kg)', type: 'number' as const, required: true, span: 12, min: 0, precision: 2 },
  { key: 'stock', label: '库存量', type: 'number' as const, required: true, span: 8, min: 0, precision: 1 },
  { key: 'minStock', label: '最低库存', type: 'number' as const, required: true, span: 8, min: 0, precision: 1 },
  { key: 'unit', label: '单位', type: 'select' as const, required: true, span: 8,
    options: [
      { label: 'kg', value: 'kg' },
      { label: '吨', value: '吨' },
      { label: '袋', value: '袋' }
    ]
  },
  { key: 'expiryDate', label: '保质期', type: 'date' as const, required: true, span: 12 },
  { key: 'supplier', label: '供应商', type: 'input' as const, required: true, span: 12 }
]

const feedingFormFields = [
  { key: 'pigId', label: '猪只', type: 'select' as const, required: true, span: 24,
    options: [
      { label: 'P001', value: 'P001' },
      { label: 'P002', value: 'P002' }
    ]
  },
  { key: 'feedId', label: '饲料', type: 'select' as const, required: true, span: 24,
    options: [
      { label: '中猪配合饲料', value: '1' },
      { label: '仔猪预混料', value: '2' }
    ]
  },
  { key: 'amount', label: '喂食量(kg)', type: 'number' as const, required: true, span: 12, min: 0, precision: 1 },
  { key: 'feedTime', label: '喂食时间', type: 'datetime' as const, required: true, span: 12 },
  { key: 'notes', label: '备注', type: 'textarea' as const, span: 24, rows: 3 }
]

// 生命周期
onMounted(() => {
  // 加载数据
  console.log('饲料管理页面加载')
})

// Tab切换
const handleTabChange = (tabName: string) => {
  console.log('切换到:', tabName)
}

// 饲料管理
const handleEditFeed = (feed: any) => {
  editingFeed.value = feed
  feedForm.value = { ...feed }
  showAddFeedDialog.value = true
}

const handleDeleteFeed = async (feed: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除饲料 ${feed.name} 吗？`, '确认删除')
    // 删除逻辑
    ElMessage.success('删除成功')
  } catch (error) {
    // 取消删除
  }
}

const handleSubmitFeed = async (data: any) => {
  submitting.value = true
  try {
    // 提交逻辑
    ElMessage.success(editingFeed.value ? '更新成功' : '添加成功')
    showAddFeedDialog.value = false
    handleResetFeed()
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    submitting.value = false
  }
}

const handleResetFeed = () => {
  editingFeed.value = null
  feedForm.value = {
    name: '',
    type: '',
    brand: '',
    unitPrice: 0,
    stock: 0,
    minStock: 0,
    unit: 'kg',
    expiryDate: '',
    supplier: ''
  }
}

// 喂食记录
const handleSubmitFeeding = async (data: any) => {
  submitting.value = true
  try {
    // 提交逻辑
    ElMessage.success('喂食记录成功')
    showFeedingDialog.value = false
    handleResetFeeding()
  } catch (error) {
    ElMessage.error('记录失败')
  } finally {
    submitting.value = false
  }
}

const handleResetFeeding = () => {
  feedingForm.value = {
    pigId: '',
    feedId: '',
    amount: 0,
    feedTime: '',
    notes: ''
  }
}

// 辅助函数
const getStockClass = (stock: number, minStock: number) => {
  if (stock <= minStock) {
    return 'text-red-600 font-semibold'
  }
  return 'text-gray-600'
}

const getExpiryClass = (expiryDate: Date) => {
  const now = new Date()
  const diffDays = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffDays <= 30) {
    return 'text-red-600 font-semibold'
  } else if (diffDays <= 60) {
    return 'text-orange-600'
  }
  return 'text-gray-600'
}

const formatDate = (date: Date) => {
  return date.toLocaleDateString()
}

const formatDateTime = (date: Date) => {
  return date.toLocaleString()
}
</script>

<style scoped>
.feed-management-container {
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
</style>