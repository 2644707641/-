<template>
  <div class="health-management-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2 class="page-title">健康管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="showVaccineDialog = true">
          <el-icon><MedicalKit /></el-icon>
          疫苗接种
        </el-button>
        <el-button type="success" @click="showCheckDialog = true">
          <el-icon><Monitor /></el-icon>
          健康检查
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <StatCard
        title="健康猪只"
        :value="healthStats.healthyCount"
        icon="Check"
        type="success"
      />
      <StatCard
        title="患病猪只"
        :value="healthStats.sickCount"
        icon="Warning"
        type="warning"
      />
      <StatCard
        title="隔离猪只"
        :value="healthStats.quarantineCount"
        icon="Lock"
        type="danger"
      />
      <StatCard
        title="本月疫苗"
        :value="healthStats.monthlyVaccines"
        icon="MedicalKit"
        type="info"
      />
    </div>

    <!-- Tab切换 -->
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <!-- 疫苗记录 -->
      <el-tab-pane label="疫苗记录" name="vaccine">
        <DataTable
          :data="vaccineRecords"
          :columns="vaccineColumns"
          :loading="loading"
          show-index
        >
          <template #vaccineDate="{ row }">
            {{ formatDate(row.vaccineDate) }}
          </template>
          
          <template #nextDueDate="{ row }">
            <span :class="getDueDateClass(row.nextDueDate)">
              {{ formatDate(row.nextDueDate) }}
            </span>
          </template>
        </DataTable>
      </el-tab-pane>

      <!-- 健康检查 -->
      <el-tab-pane label="健康检查" name="check">
        <DataTable
          :data="healthChecks"
          :columns="checkColumns"
          :loading="loading"
          show-index
        >
          <template #checkDate="{ row }">
            {{ formatDate(row.checkDate) }}
          </template>
          
          <template #temperature="{ row }">
            <span :class="getTemperatureClass(row.temperature)">
              {{ row.temperature }}°C
            </span>
          </template>
          
          <template #healthStatus="{ row }">
            <el-tag :type="getHealthStatusType(row.healthStatus)" size="small">
              {{ getHealthStatusText(row.healthStatus) }}
            </el-tag>
          </template>
        </DataTable>
      </el-tab-pane>

      <!-- 疫苗提醒 -->
      <el-tab-pane label="疫苗提醒" name="reminder">
        <DataTable
          :data="vaccineReminders"
          :columns="reminderColumns"
          :loading="loading"
          show-index
        >
          <template #dueDate="{ row }">
            <span :class="getDueDateClass(row.dueDate)">
              {{ formatDate(row.dueDate) }}
            </span>
          </template>
          
          <template #status="{ row }">
            <el-tag :type="getReminderStatusType(row.status)" size="small">
              {{ getReminderStatusText(row.status) }}
            </el-tag>
          </template>
        </DataTable>
      </el-tab-pane>
    </el-tabs>

    <!-- 疫苗接种对话框 -->
    <el-dialog
      v-model="showVaccineDialog"
      title="疫苗接种"
      width="600px"
    >
      <FormBuilder
        v-model="vaccineForm"
        :fields="vaccineFormFields"
        :submitting="submitting"
        @submit="handleSubmitVaccine"
        @reset="handleResetVaccine"
      />
    </el-dialog>

    <!-- 健康检查对话框 -->
    <el-dialog
      v-model="showCheckDialog"
      title="健康检查"
      width="600px"
    >
      <FormBuilder
        v-model="checkForm"
        :fields="checkFormFields"
        :submitting="submitting"
        @submit="handleSubmitCheck"
        @reset="handleResetCheck"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import DataTable from '@/components/DataTable/index.vue'
import FormBuilder from '@/components/FormBuilder/index.vue'
import StatCard from '@/components/StatCard/index.vue'

// 状态管理
const activeTab = ref('vaccine')
const loading = ref(false)
const submitting = ref(false)

// 统计数据
const healthStats = reactive({
  healthyCount: 275,
  sickCount: 8,
  quarantineCount: 3,
  monthlyVaccines: 156
})

// 疫苗记录
const vaccineRecords = ref([
  {
    id: '1',
    pigEarTag: 'P001',
    vaccineName: '口蹄疫疫苗',
    vaccineDate: new Date('2024-09-01'),
    nextDueDate: new Date('2024-12-01'),
    veterinarian: '王兽医',
    notes: '接种正常'
  },
  {
    id: '2',
    pigEarTag: 'P002',
    vaccineName: '猪瑟热疫苗',
    vaccineDate: new Date('2024-09-15'),
    nextDueDate: new Date('2025-03-15'),
    veterinarian: '李兽医',
    notes: ''
  }
])

// 健康检查记录
const healthChecks = ref([
  {
    id: '1',
    pigEarTag: 'P001',
    checkDate: new Date('2024-09-16'),
    temperature: 38.5,
    weight: 85.2,
    healthStatus: 'healthy',
    symptoms: '',
    treatment: '',
    veterinarian: '王兽医'
  },
  {
    id: '2',
    pigEarTag: 'P002',
    checkDate: new Date('2024-09-16'),
    temperature: 39.8,
    weight: 78.6,
    healthStatus: 'sick',
    symptoms: '发热，食欲不振',
    treatment: '注射解热药',
    veterinarian: '李兽医'
  }
])

// 疫苗提醒
const vaccineReminders = ref([
  {
    id: '1',
    pigEarTag: 'P003',
    vaccineName: '猪瑟热疫苗',
    dueDate: new Date('2024-09-20'),
    status: 'pending'
  },
  {
    id: '2',
    pigEarTag: 'P004',
    vaccineName: '口蹄疫疫苗',
    dueDate: new Date('2024-09-18'),
    status: 'overdue'
  }
])

// 表格列配置
const vaccineColumns = [
  { key: 'pigEarTag', title: '猪只耳标', width: 120 },
  { key: 'vaccineName', title: '疫苗名称', width: 150 },
  { key: 'vaccineDate', title: '接种日期', width: 120 },
  { key: 'nextDueDate', title: '下次接种', width: 120 },
  { key: 'veterinarian', title: '兽医', width: 100 },
  { key: 'notes', title: '备注', minWidth: 150 }
]

const checkColumns = [
  { key: 'pigEarTag', title: '猪只耳标', width: 120 },
  { key: 'checkDate', title: '检查日期', width: 120 },
  { key: 'temperature', title: '体温', width: 100 },
  { key: 'weight', title: '体重(kg)', width: 100, formatter: (value: number) => value.toFixed(1) },
  { key: 'healthStatus', title: '健康状态', width: 100 },
  { key: 'symptoms', title: '症状', width: 150 },
  { key: 'treatment', title: '治疗方案', width: 150 },
  { key: 'veterinarian', title: '兽医', width: 100 }
]

const reminderColumns = [
  { key: 'pigEarTag', title: '猪只耳标', width: 120 },
  { key: 'vaccineName', title: '疫苗名称', width: 150 },
  { key: 'dueDate', title: '应接种日期', width: 120 },
  { key: 'status', title: '状态', width: 100 }
]

// 对话框状态
const showVaccineDialog = ref(false)
const showCheckDialog = ref(false)

// 表单数据
const vaccineForm = ref({
  pigId: '',
  vaccineName: '',
  vaccineDate: '',
  nextDueDate: '',
  veterinarianId: '',
  notes: ''
})

const checkForm = ref({
  pigId: '',
  temperature: 0,
  weight: 0,
  healthStatus: '',
  symptoms: '',
  treatment: '',
  veterinarianId: ''
})

// 表单字段配置
const vaccineFormFields = [
  { key: 'pigId', label: '猪只', type: 'select' as const, required: true, span: 12,
    options: [
      { label: 'P001', value: 'P001' },
      { label: 'P002', value: 'P002' }
    ]
  },
  { key: 'vaccineName', label: '疫苗名称', type: 'select' as const, required: true, span: 12,
    options: [
      { label: '口蹄疫疫苗', value: '口蹄疫疫苗' },
      { label: '猪瑟热疫苗', value: '猪瑟热疫苗' },
      { label: '猪传染性胃肠炎疫苗', value: '猪传染性胃肠炎疫苗' }
    ]
  },
  { key: 'vaccineDate', label: '接种日期', type: 'date' as const, required: true, span: 12 },
  { key: 'nextDueDate', label: '下次接种日期', type: 'date' as const, span: 12 },
  { key: 'veterinarianId', label: '兽医', type: 'select' as const, required: true, span: 12,
    options: [
      { label: '王兽医', value: '1' },
      { label: '李兽医', value: '2' }
    ]
  },
  { key: 'notes', label: '备注', type: 'textarea' as const, span: 24, rows: 3 }
]

const checkFormFields = [
  { key: 'pigId', label: '猪只', type: 'select' as const, required: true, span: 12,
    options: [
      { label: 'P001', value: 'P001' },
      { label: 'P002', value: 'P002' }
    ]
  },
  { key: 'temperature', label: '体温(°C)', type: 'number' as const, required: true, span: 12, min: 35, max: 45, precision: 1 },
  { key: 'weight', label: '体重(kg)', type: 'number' as const, required: true, span: 12, min: 0, max: 1000, precision: 1 },
  { key: 'healthStatus', label: '健康状态', type: 'radio' as const, required: true, span: 12,
    options: [
      { label: '健康', value: 'healthy' },
      { label: '患病', value: 'sick' },
      { label: '隔离', value: 'quarantine' }
    ]
  },
  { key: 'symptoms', label: '症状', type: 'textarea' as const, span: 24, rows: 2 },
  { key: 'treatment', label: '治疗方案', type: 'textarea' as const, span: 24, rows: 2 },
  { key: 'veterinarianId', label: '兽医', type: 'select' as const, required: true, span: 12,
    options: [
      { label: '王兽医', value: '1' },
      { label: '李兽医', value: '2' }
    ]
  }
]

// 生命周期
onMounted(() => {
  console.log('健康管理页面加载')
})

// Tab切换
const handleTabChange = (tabName: string) => {
  console.log('切换到:', tabName)
}

// 疫苗接种
const handleSubmitVaccine = async (data: any) => {
  submitting.value = true
  try {
    ElMessage.success('疫苗接种记录成功')
    showVaccineDialog.value = false
    handleResetVaccine()
  } catch (error) {
    ElMessage.error('记录失败')
  } finally {
    submitting.value = false
  }
}

const handleResetVaccine = () => {
  vaccineForm.value = {
    pigId: '',
    vaccineName: '',
    vaccineDate: '',
    nextDueDate: '',
    veterinarianId: '',
    notes: ''
  }
}

// 健康检查
const handleSubmitCheck = async (data: any) => {
  submitting.value = true
  try {
    ElMessage.success('健康检查记录成功')
    showCheckDialog.value = false
    handleResetCheck()
  } catch (error) {
    ElMessage.error('记录失败')
  } finally {
    submitting.value = false
  }
}

const handleResetCheck = () => {
  checkForm.value = {
    pigId: '',
    temperature: 0,
    weight: 0,
    healthStatus: '',
    symptoms: '',
    treatment: '',
    veterinarianId: ''
  }
}

// 辅助函数
const formatDate = (date: Date) => {
  return date.toLocaleDateString()
}

const getDueDateClass = (dueDate: Date) => {
  const now = new Date()
  const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) {
    return 'text-red-600 font-semibold'
  } else if (diffDays <= 7) {
    return 'text-orange-600 font-semibold'
  }
  return 'text-gray-600'
}

const getTemperatureClass = (temperature: number) => {
  if (temperature < 38 || temperature > 39.5) {
    return 'text-red-600 font-semibold'
  } else if (temperature > 39) {
    return 'text-orange-600'
  }
  return 'text-gray-600'
}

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

const getReminderStatusType = (status: string) => {
  const typeMap = {
    pending: 'warning',
    overdue: 'danger',
    completed: 'success'
  }
  return typeMap[status as keyof typeof typeMap] || 'info'
}

const getReminderStatusText = (status: string) => {
  const textMap = {
    pending: '待接种',
    overdue: '逾期',
    completed: '已完成'
  }
  return textMap[status as keyof typeof textMap] || status
}
</script>

<style scoped>
.health-management-container {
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