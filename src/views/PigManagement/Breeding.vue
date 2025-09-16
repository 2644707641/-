<template>
  <div class="breeding-management">
    <div class="page-header">
      <h1>繁殖管理</h1>
      <p class="text-gray-600">管理猪只繁殖信息，包括配种、怀孕、产仔等记录</p>
    </div>

    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
      <StatCard
        title="配种记录"
        :value="breedingStats.matingRecords"
        icon="mating"
        color="blue"
      />
      <StatCard
        title="怀孕母猪"
        :value="breedingStats.pregnantSows"
        icon="pregnant"
        color="green"
      />
      <StatCard
        title="预产期"
        :value="breedingStats.expectedDelivery"
        icon="calendar"
        color="orange"
      />
      <StatCard
        title="本月产仔"
        :value="breedingStats.monthlyBirth"
        icon="piglet"
        color="purple"
      />
    </div>

    <!-- 操作工具栏 -->
    <div class="toolbar mb-6">
      <div class="flex justify-between items-center">
        <div class="flex space-x-4">
          <el-button type="primary" @click="handleAddRecord">
            <el-icon><Plus /></el-icon>
            新增配种记录
          </el-button>
          <el-button @click="handleExport">
            <el-icon><Download /></el-icon>
            导出数据
          </el-button>
        </div>
        <div class="flex space-x-4">
          <el-select v-model="filter.status" placeholder="繁殖状态" clearable class="w-40">
            <el-option label="全部" value="" />
            <el-option label="配种" value="mating" />
            <el-option label="怀孕" value="pregnant" />
            <el-option label="已产仔" value="delivered" />
            <el-option label="空怀" value="empty" />
          </el-select>
          <el-date-picker
            v-model="filter.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
          <el-input
            v-model="filter.keyword"
            placeholder="搜索猪只编号"
            class="w-48"
            clearable
            @keydown.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
      </div>
    </div>

    <!-- 繁殖记录表格 -->
    <DataTable
      :data="breedingData"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      @page-change="handlePageChange"
      @size-change="handleSizeChange"
    >
      <template #status="{ row }">
        <el-tag
          :type="getStatusType(row.status)"
          size="small"
        >
          {{ getStatusText(row.status) }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button
          type="primary"
          size="small"
          link
          @click="handleEdit(row)"
        >
          编辑
        </el-button>
        <el-button
          type="success"
          size="small"
          link
          @click="handleViewDetail(row)"
        >
          详情
        </el-button>
        <el-button
          type="danger"
          size="small"
          link
          @click="handleDelete(row)"
        >
          删除
        </el-button>
      </template>
    </DataTable>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      @close="resetForm"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="母猪编号" prop="sowId">
              <el-select
                v-model="formData.sowId"
                placeholder="选择母猪"
                filterable
                class="w-full"
              >
                <el-option
                  v-for="sow in sowList"
                  :key="sow.id"
                  :label="sow.pigNumber"
                  :value="sow.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="公猪编号" prop="boarId">
              <el-select
                v-model="formData.boarId"
                placeholder="选择公猪"
                filterable
                class="w-full"
              >
                <el-option
                  v-for="boar in boarList"
                  :key="boar.id"
                  :label="boar.pigNumber"
                  :value="boar.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="配种日期" prop="matingDate">
              <el-date-picker
                v-model="formData.matingDate"
                type="date"
                placeholder="选择配种日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                class="w-full"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配种方式" prop="matingMethod">
              <el-select v-model="formData.matingMethod" placeholder="选择配种方式" class="w-full">
                <el-option label="自然交配" value="natural" />
                <el-option label="人工授精" value="artificial" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="预产期" prop="expectedDate">
              <el-date-picker
                v-model="formData.expectedDate"
                type="date"
                placeholder="预计产仔日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                class="w-full"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="繁殖状态" prop="status">
              <el-select v-model="formData.status" placeholder="选择状态" class="w-full">
                <el-option label="配种" value="mating" />
                <el-option label="怀孕" value="pregnant" />
                <el-option label="已产仔" value="delivered" />
                <el-option label="空怀" value="empty" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="notes">
          <el-input
            v-model="formData.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Download, Search } from '@element-plus/icons-vue'
import DataTable from '@/components/DataTable/index.vue'
import StatCard from '@/components/StatCard/index.vue'

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const breedingData = ref([])
const sowList = ref([])
const boarList = ref([])
const formRef = ref()

// 筛选条件
const filter = reactive({
  status: '',
  dateRange: null,
  keyword: ''
})

// 分页配置
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 繁殖统计数据
const breedingStats = reactive({
  matingRecords: 0,
  pregnantSows: 0,
  expectedDelivery: 0,
  monthlyBirth: 0
})

// 表格列配置
const columns = [
  { prop: 'sowNumber', label: '母猪编号', width: 120 },
  { prop: 'boarNumber', label: '公猪编号', width: 120 },
  { prop: 'matingDate', label: '配种日期', width: 120 },
  { prop: 'matingMethod', label: '配种方式', width: 100 },
  { prop: 'expectedDate', label: '预产期', width: 120 },
  { prop: 'status', label: '状态', width: 100, slot: 'status' },
  { prop: 'notes', label: '备注', minWidth: 150 },
  { prop: 'actions', label: '操作', width: 200, slot: 'actions', fixed: 'right' }
]

// 表单数据
const formData = reactive({
  id: null,
  sowId: '',
  boarId: '',
  matingDate: '',
  matingMethod: '',
  expectedDate: '',
  status: 'mating',
  notes: ''
})

// 表单验证规则
const formRules = {
  sowId: [{ required: true, message: '请选择母猪', trigger: 'change' }],
  boarId: [{ required: true, message: '请选择公猪', trigger: 'change' }],
  matingDate: [{ required: true, message: '请选择配种日期', trigger: 'change' }],
  matingMethod: [{ required: true, message: '请选择配种方式', trigger: 'change' }],
  status: [{ required: true, message: '请选择繁殖状态', trigger: 'change' }]
}

// 计算属性
const dialogTitle = computed(() => {
  return formData.id ? '编辑繁殖记录' : '新增繁殖记录'
})

// 获取状态类型
const getStatusType = (status: string) => {
  const statusMap = {
    mating: 'info',
    pregnant: 'warning',
    delivered: 'success',
    empty: 'danger'
  }
  return statusMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap = {
    mating: '配种',
    pregnant: '怀孕',
    delivered: '已产仔',
    empty: '空怀'
  }
  return statusMap[status] || status
}

// 事件处理
const handleAddRecord = () => {
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleViewDetail = (row: any) => {
  ElMessage.info('查看详情功能开发中...')
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除这条繁殖记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('删除成功')
    loadBreedingData()
  } catch {
    ElMessage.info('已取消删除')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    ElMessage.success(formData.id ? '更新成功' : '创建成功')
    dialogVisible.value = false
    loadBreedingData()
  } catch {
    ElMessage.error('请检查表单数据')
  }
}

const handleSearch = () => {
  pagination.current = 1
  loadBreedingData()
}

const handleExport = () => {
  ElMessage.info('导出功能开发中...')
}

const handlePageChange = (page: number) => {
  pagination.current = page
  loadBreedingData()
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.current = 1
  loadBreedingData()
}

const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  Object.assign(formData, {
    id: null,
    sowId: '',
    boarId: '',
    matingDate: '',
    matingMethod: '',
    expectedDate: '',
    status: 'mating',
    notes: ''
  })
}

// 数据加载
const loadBreedingData = async () => {
  loading.value = true
  try {
    // 模拟数据
    await new Promise(resolve => setTimeout(resolve, 500))
    
    breedingData.value = [
      {
        id: 1,
        sowNumber: 'SW001',
        boarNumber: 'BR001',
        matingDate: '2024-01-15',
        matingMethod: '人工授精',
        expectedDate: '2024-05-15',
        status: 'pregnant',
        notes: '第二胎，状态良好'
      },
      {
        id: 2,
        sowNumber: 'SW002',
        boarNumber: 'BR002',
        matingDate: '2024-01-20',
        matingMethod: '自然交配',
        expectedDate: '2024-05-20',
        status: 'pregnant',
        notes: '初产母猪'
      }
    ]
    
    pagination.total = breedingData.value.length
    
    // 更新统计数据
    breedingStats.matingRecords = 25
    breedingStats.pregnantSows = 18
    breedingStats.expectedDelivery = 8
    breedingStats.monthlyBirth = 12
    
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const loadPigData = async () => {
  try {
    // 模拟获取母猪和公猪数据
    sowList.value = [
      { id: 1, pigNumber: 'SW001' },
      { id: 2, pigNumber: 'SW002' },
      { id: 3, pigNumber: 'SW003' }
    ]
    
    boarList.value = [
      { id: 1, pigNumber: 'BR001' },
      { id: 2, pigNumber: 'BR002' },
      { id: 3, pigNumber: 'BR003' }
    ]
  } catch (error) {
    ElMessage.error('加载猪只数据失败')
  }
}

// 生命周期
onMounted(() => {
  loadBreedingData()
  loadPigData()
})
</script>

<style scoped>
.breeding-management {
  padding: 24px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #1f2937;
}

.toolbar {
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>