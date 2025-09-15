<template>
  <div class="finance-management-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2 class="page-title">财务管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="showIncomeDialog = true">
          <el-icon><Plus /></el-icon>
          添加收入
        </el-button>
        <el-button type="warning" @click="showExpenseDialog = true">
          <el-icon><Minus /></el-icon>
          添加支出
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Document /></el-icon>
          导出报表
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <StatCard
        title="本月收入"
        :value="financeStats.monthlyIncome"
        :precision="2"
        unit="元"
        icon="TrendCharts"
        type="success"
        :trend="5.2"
        show-trend
      />
      <StatCard
        title="本月支出"
        :value="financeStats.monthlyExpense"
        :precision="2"
        unit="元"
        icon="Money"
        type="warning"
        :trend="-2.1"
        show-trend
      />
      <StatCard
        title="本月利润"
        :value="financeStats.monthlyProfit"
        :precision="2"
        unit="元"
        icon="Wallet"
        type="primary"
        :trend="8.5"
        show-trend
      />
      <StatCard
        title="年度总收入"
        :value="financeStats.yearlyIncome"
        :precision="2"
        unit="元"
        icon="Coin"
        type="info"
      />
    </div>

    <!-- 筛选条件 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="类型">
          <el-select v-model="filterForm.type" placeholder="请选择类型" clearable @change="handleFilter">
            <el-option label="收入" value="income" />
            <el-option label="支出" value="expense" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="filterForm.category" placeholder="请选择分类" clearable @change="handleFilter">
            <el-option label="猪只销售" value="猪只销售" />
            <el-option label="饲料采购" value="饲料采购" />
            <el-option label="药品费用" value="药品费用" />
            <el-option label="人工工资" value="人工工资" />
            <el-option label="设备维护" value="设备维护" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleFilter"
          />
        </el-form-item>
        <el-form-item>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <DataTable
      :data="filteredRecords"
      :columns="tableColumns"
      :loading="loading"
      show-index
      @edit="handleEdit"
      @delete="handleDelete"
    >
      <template #type="{ row }">
        <el-tag :type="row.type === 'income' ? 'success' : 'warning'" size="small">
          {{ row.type === 'income' ? '收入' : '支出' }}
        </el-tag>
      </template>
      
      <template #amount="{ row }">
        <span :class="row.type === 'income' ? 'text-green-600' : 'text-red-600'" class="font-semibold">
          {{ row.type === 'income' ? '+' : '-' }}¥{{ row.amount.toFixed(2) }}
        </span>
      </template>
      
      <template #date="{ row }">
        {{ formatDate(row.date) }}
      </template>
      
      <template #actions="{ row }">
        <el-button type="text" size="small" @click="handleEdit(row)">
          编辑
        </el-button>
        <el-button type="text" size="small" @click="handleDelete(row)">
          删除
        </el-button>
      </template>
    </DataTable>

    <!-- 收入记录对话框 -->
    <el-dialog
      v-model="showIncomeDialog"
      title="添加收入记录"
      width="600px"
    >
      <FormBuilder
        v-model="incomeForm"
        :fields="incomeFormFields"
        :submitting="submitting"
        @submit="handleSubmitIncome"
        @reset="handleResetIncome"
      />
    </el-dialog>

    <!-- 支出记录对话框 -->
    <el-dialog
      v-model="showExpenseDialog"
      title="添加支出记录"
      width="600px"
    >
      <FormBuilder
        v-model="expenseForm"
        :fields="expenseFormFields"
        :submitting="submitting"
        @submit="handleSubmitExpense"
        @reset="handleResetExpense"
      />
    </el-dialog>

    <!-- 编辑记录对话框 -->
    <el-dialog
      v-model="showEditDialog"
      title="编辑记录"
      width="600px"
    >
      <FormBuilder
        v-model="editForm"
        :fields="editFormFields"
        :submitting="submitting"
        @submit="handleSubmitEdit"
        @reset="handleResetEdit"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import DataTable from '@/components/DataTable/index.vue'
import FormBuilder from '@/components/FormBuilder/index.vue'
import StatCard from '@/components/StatCard/index.vue'

// 状态管理
const loading = ref(false)
const submitting = ref(false)

// 统计数据
const financeStats = reactive({
  monthlyIncome: 125800.00,
  monthlyExpense: 89200.00,
  monthlyProfit: 36600.00,
  yearlyIncome: 1256400.00
})

// 财务记录
const financeRecords = ref([
  {
    id: '1',
    type: 'income',
    category: '猪只销售',
    amount: 15600.00,
    description: '出售育肥猪20头',
    date: new Date('2024-09-15'),
    relatedPigId: 'P001',
    operator: '张三'
  },
  {
    id: '2',
    type: 'expense',
    category: '饲料采购',
    amount: 8500.00,
    description: '采购中猪饲料100吨',
    date: new Date('2024-09-14'),
    relatedFeedId: 'F001',
    operator: '李四'
  },
  {
    id: '3',
    type: 'expense',
    category: '药品费用',
    amount: 1200.00,
    description: '购买疫苗和藏物',
    date: new Date('2024-09-13'),
    operator: '王五'
  }
])

// 筛选表单
const filterForm = reactive({
  type: '',
  category: '',
  dateRange: null
})

// 过滤后的记录
const filteredRecords = computed(() => {
  let records = financeRecords.value
  
  if (filterForm.type) {
    records = records.filter(record => record.type === filterForm.type)
  }
  
  if (filterForm.category) {
    records = records.filter(record => record.category === filterForm.category)
  }
  
  if (filterForm.dateRange && filterForm.dateRange.length === 2) {
    const [startDate, endDate] = filterForm.dateRange
    records = records.filter(record => {
      const recordDate = new Date(record.date)
      return recordDate >= startDate && recordDate <= endDate
    })
  }
  
  return records
})

// 表格列配置
const tableColumns = [
  { key: 'type', title: '类型', width: 100 },
  { key: 'category', title: '分类', width: 120 },
  { key: 'amount', title: '金额', width: 150 },
  { key: 'description', title: '描述', minWidth: 200 },
  { key: 'date', title: '日期', width: 120 },
  { key: 'operator', title: '操作员', width: 100 }
]

// 对话框状态
const showIncomeDialog = ref(false)
const showExpenseDialog = ref(false)
const showEditDialog = ref(false)
const editingRecord = ref(null)

// 表单数据
const incomeForm = ref({
  category: '',
  amount: 0,
  description: '',
  date: '',
  relatedPigId: ''
})

const expenseForm = ref({
  category: '',
  amount: 0,
  description: '',
  date: '',
  relatedFeedId: ''
})

const editForm = ref({
  type: '',
  category: '',
  amount: 0,
  description: '',
  date: ''
})

// 表单字段配置
const incomeFormFields = [
  { key: 'category', label: '收入分类', type: 'select' as const, required: true, span: 12,
    options: [
      { label: '猪只销售', value: '猪只销售' },
      { label: '副产品销售', value: '副产品销售' },
      { label: '其他收入', value: '其他收入' }
    ]
  },
  { key: 'amount', label: '收入金额', type: 'number' as const, required: true, span: 12, min: 0, precision: 2 },
  { key: 'date', label: '收入日期', type: 'date' as const, required: true, span: 12 },
  { key: 'relatedPigId', label: '相关猪只', type: 'select' as const, span: 12,
    options: [
      { label: 'P001', value: 'P001' },
      { label: 'P002', value: 'P002' }
    ]
  },
  { key: 'description', label: '描述', type: 'textarea' as const, required: true, span: 24, rows: 3 }
]

const expenseFormFields = [
  { key: 'category', label: '支出分类', type: 'select' as const, required: true, span: 12,
    options: [
      { label: '饲料采购', value: '饲料采购' },
      { label: '药品费用', value: '药品费用' },
      { label: '人工工资', value: '人工工资' },
      { label: '设备维护', value: '设备维护' },
      { label: '其他费用', value: '其他费用' }
    ]
  },
  { key: 'amount', label: '支出金额', type: 'number' as const, required: true, span: 12, min: 0, precision: 2 },
  { key: 'date', label: '支出日期', type: 'date' as const, required: true, span: 12 },
  { key: 'relatedFeedId', label: '相关饲料', type: 'select' as const, span: 12,
    options: [
      { label: '中猪配合饲料', value: 'F001' },
      { label: '仔猪预混料', value: 'F002' }
    ]
  },
  { key: 'description', label: '描述', type: 'textarea' as const, required: true, span: 24, rows: 3 }
]

// 编辑表单字段
const editFormFields = computed(() => {
  if (!editingRecord.value) return []
  
  const baseFields = [
    { key: 'type', label: '类型', type: 'radio' as const, required: true, span: 12,
      options: [
        { label: '收入', value: 'income' },
        { label: '支出', value: 'expense' }
      ]
    },
    { key: 'category', label: '分类', type: 'input' as const, required: true, span: 12 },
    { key: 'amount', label: '金额', type: 'number' as const, required: true, span: 12, min: 0, precision: 2 },
    { key: 'date', label: '日期', type: 'date' as const, required: true, span: 12 },
    { key: 'description', label: '描述', type: 'textarea' as const, required: true, span: 24, rows: 3 }
  ]
  
  return baseFields
})

// 生命周期
onMounted(() => {
  console.log('财务管理页面加载')
})

// 筛选处理
const handleFilter = () => {
  console.log('筛选条件:', filterForm)
}

const resetFilter = () => {
  Object.assign(filterForm, {
    type: '',
    category: '',
    dateRange: null
  })
}

// 记录管理
const handleEdit = (record: any) => {
  editingRecord.value = record
  editForm.value = {
    type: record.type,
    category: record.category,
    amount: record.amount,
    description: record.description,
    date: record.date.toISOString().split('T')[0]
  }
  showEditDialog.value = true
}

const handleDelete = async (record: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除这条记录吗？`, '确认删除')
    // 删除逻辑
    const index = financeRecords.value.findIndex(r => r.id === record.id)
    if (index !== -1) {
      financeRecords.value.splice(index, 1)
    }
    ElMessage.success('删除成功')
  } catch (error) {
    // 取消删除
  }
}

// 收入记录
const handleSubmitIncome = async (data: any) => {
  submitting.value = true
  try {
    // 模拟添加记录
    const newRecord = {
      id: Date.now().toString(),
      type: 'income',
      ...data,
      date: new Date(data.date),
      operator: '当前用户'
    }
    financeRecords.value.unshift(newRecord)
    
    ElMessage.success('收入记录添加成功')
    showIncomeDialog.value = false
    handleResetIncome()
  } catch (error) {
    ElMessage.error('添加失败')
  } finally {
    submitting.value = false
  }
}

const handleResetIncome = () => {
  incomeForm.value = {
    category: '',
    amount: 0,
    description: '',
    date: '',
    relatedPigId: ''
  }
}

// 支出记录
const handleSubmitExpense = async (data: any) => {
  submitting.value = true
  try {
    // 模拟添加记录
    const newRecord = {
      id: Date.now().toString(),
      type: 'expense',
      ...data,
      date: new Date(data.date),
      operator: '当前用户'
    }
    financeRecords.value.unshift(newRecord)
    
    ElMessage.success('支出记录添加成功')
    showExpenseDialog.value = false
    handleResetExpense()
  } catch (error) {
    ElMessage.error('添加失败')
  } finally {
    submitting.value = false
  }
}

const handleResetExpense = () => {
  expenseForm.value = {
    category: '',
    amount: 0,
    description: '',
    date: '',
    relatedFeedId: ''
  }
}

// 编辑记录
const handleSubmitEdit = async (data: any) => {
  submitting.value = true
  try {
    // 模拟更新记录
    const index = financeRecords.value.findIndex(r => r.id === editingRecord.value.id)
    if (index !== -1) {
      financeRecords.value[index] = {
        ...financeRecords.value[index],
        ...data,
        date: new Date(data.date)
      }
    }
    
    ElMessage.success('记录更新成功')
    showEditDialog.value = false
    handleResetEdit()
  } catch (error) {
    ElMessage.error('更新失败')
  } finally {
    submitting.value = false
  }
}

const handleResetEdit = () => {
  editingRecord.value = null
  editForm.value = {
    type: '',
    category: '',
    amount: 0,
    description: '',
    date: ''
  }
}

// 导出报表
const handleExport = () => {
  ElMessage.info('导出功能开发中...')
}

// 辅助函数
const formatDate = (date: Date) => {
  return date.toLocaleDateString()
}
</script>

<style scoped>
.finance-management-container {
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

.filter-card {
  @apply bg-white;
}
</style>