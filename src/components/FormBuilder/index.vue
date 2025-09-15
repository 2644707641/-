<template>
  <el-form
    ref="formRef"
    :model="formData"
    :rules="formRules"
    :label-width="labelWidth"
    :label-position="labelPosition"
    v-bind="$attrs"
    class="form-builder"
  >
    <el-row :gutter="gutter">
      <el-col
        v-for="field in formFields"
        :key="field.key"
        :span="field.span || defaultSpan"
        :xs="field.xs"
        :sm="field.sm"
        :md="field.md"
        :lg="field.lg"
        :xl="field.xl"
      >
        <el-form-item
          :label="field.label"
          :prop="field.key"
          :required="field.required"
        >
          <!-- 输入框 -->
          <el-input
            v-if="field.type === 'input'"
            v-model="formData[field.key]"
            :placeholder="field.placeholder"
            :disabled="field.disabled"
            :readonly="field.readonly"
            :clearable="field.clearable !== false"
            v-bind="field.attrs"
          />

          <!-- 密码框 -->
          <el-input
            v-else-if="field.type === 'password'"
            v-model="formData[field.key]"
            type="password"
            :placeholder="field.placeholder"
            :disabled="field.disabled"
            :readonly="field.readonly"
            :show-password="field.showPassword !== false"
            :clearable="field.clearable !== false"
            v-bind="field.attrs"
          />

          <!-- 数字输入框 -->
          <el-input-number
            v-else-if="field.type === 'number'"
            v-model="formData[field.key]"
            :placeholder="field.placeholder"
            :disabled="field.disabled"
            :readonly="field.readonly"
            :min="field.min"
            :max="field.max"
            :step="field.step"
            :precision="field.precision"
            v-bind="field.attrs"
            class="w-full"
          />

          <!-- 文本域 -->
          <el-input
            v-else-if="field.type === 'textarea'"
            v-model="formData[field.key]"
            type="textarea"
            :placeholder="field.placeholder"
            :disabled="field.disabled"
            :readonly="field.readonly"
            :rows="field.rows || 3"
            :autosize="field.autosize"
            v-bind="field.attrs"
          />

          <!-- 选择器 -->
          <el-select
            v-else-if="field.type === 'select'"
            v-model="formData[field.key]"
            :placeholder="field.placeholder"
            :disabled="field.disabled"
            :clearable="field.clearable !== false"
            :multiple="field.multiple"
            :filterable="field.filterable"
            v-bind="field.attrs"
            class="w-full"
          >
            <el-option
              v-for="option in field.options"
              :key="option.value"
              :label="option.label"
              :value="option.value"
              :disabled="option.disabled"
            />
          </el-select>

          <!-- 单选框组 -->
          <el-radio-group
            v-else-if="field.type === 'radio'"
            v-model="formData[field.key]"
            :disabled="field.disabled"
            v-bind="field.attrs"
          >
            <el-radio
              v-for="option in field.options"
              :key="option.value"
              :label="option.value"
              :disabled="option.disabled"
            >
              {{ option.label }}
            </el-radio>
          </el-radio-group>

          <!-- 复选框组 -->
          <el-checkbox-group
            v-else-if="field.type === 'checkbox'"
            v-model="formData[field.key]"
            :disabled="field.disabled"
            v-bind="field.attrs"
          >
            <el-checkbox
              v-for="option in field.options"
              :key="option.value"
              :label="option.value"
              :disabled="option.disabled"
            >
              {{ option.label }}
            </el-checkbox>
          </el-checkbox-group>

          <!-- 日期选择器 -->
          <el-date-picker
            v-else-if="field.type === 'date'"
            v-model="formData[field.key]"
            type="date"
            :placeholder="field.placeholder"
            :disabled="field.disabled"
            :readonly="field.readonly"
            :clearable="field.clearable !== false"
            :format="field.format"
            :value-format="field.valueFormat"
            v-bind="field.attrs"
            class="w-full"
          />

          <!-- 日期时间选择器 -->
          <el-date-picker
            v-else-if="field.type === 'datetime'"
            v-model="formData[field.key]"
            type="datetime"
            :placeholder="field.placeholder"
            :disabled="field.disabled"
            :readonly="field.readonly"
            :clearable="field.clearable !== false"
            :format="field.format"
            :value-format="field.valueFormat"
            v-bind="field.attrs"
            class="w-full"
          />

          <!-- 开关 -->
          <el-switch
            v-else-if="field.type === 'switch'"
            v-model="formData[field.key]"
            :disabled="field.disabled"
            :active-text="field.activeText"
            :inactive-text="field.inactiveText"
            :active-value="field.activeValue"
            :inactive-value="field.inactiveValue"
            v-bind="field.attrs"
          />

          <!-- 自定义插槽 -->
          <slot
            v-else-if="field.type === 'slot'"
            :name="field.key"
            :field="field"
            :form-data="formData"
          />
        </el-form-item>
      </el-col>
    </el-row>

    <!-- 表单操作按钮 -->
    <el-form-item v-if="showActions" class="form-actions">
      <slot name="actions">
        <el-button @click="handleReset">重置</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          {{ submitText }}
        </el-button>
      </slot>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'

interface FormField {
  key: string
  label: string
  type: 'input' | 'password' | 'number' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'date' | 'datetime' | 'switch' | 'slot'
  placeholder?: string
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  clearable?: boolean
  span?: number
  xs?: number
  sm?: number
  md?: number
  lg?: number
  xl?: number
  // 特定类型的属性
  options?: { label: string; value: any; disabled?: boolean }[]
  min?: number
  max?: number
  step?: number
  precision?: number
  rows?: number
  autosize?: boolean
  multiple?: boolean
  filterable?: boolean
  showPassword?: boolean
  format?: string
  valueFormat?: string
  activeText?: string
  inactiveText?: string
  activeValue?: any
  inactiveValue?: any
  attrs?: Record<string, any>
}

interface Props {
  fields: FormField[]
  modelValue: Record<string, any>
  rules?: FormRules
  labelWidth?: string
  labelPosition?: 'left' | 'right' | 'top'
  gutter?: number
  defaultSpan?: number
  showActions?: boolean
  submitText?: string
  submitting?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  fields: () => [],
  modelValue: () => ({}),
  rules: () => ({}),
  labelWidth: '100px',
  labelPosition: 'right',
  gutter: 20,
  defaultSpan: 24,
  showActions: true,
  submitText: '提交',
  submitting: false
})

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, any>]
  submit: [data: Record<string, any>]
  reset: []
}>()

const formRef = ref<FormInstance>()
const formData = reactive({ ...props.modelValue })

// 监听modelValue变化
watch(() => props.modelValue, (newValue) => {
  Object.assign(formData, newValue)
}, { deep: true })

// 监听formData变化
watch(formData, (newValue) => {
  emit('update:modelValue', { ...newValue })
}, { deep: true })

// 生成表单验证规则
const formRules = computed(() => {
  const rules: FormRules = { ...props.rules }
  
  props.fields.forEach(field => {
    if (field.required && !rules[field.key]) {
      rules[field.key] = [
        { required: true, message: `请输入${field.label}`, trigger: 'blur' }
      ]
    }
  })
  
  return rules
})

// 表单字段配置
const formFields = computed(() => props.fields)

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    emit('submit', { ...formData })
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 重置表单
const handleReset = () => {
  if (!formRef.value) return
  
  formRef.value.resetFields()
  emit('reset')
}

// 验证表单
const validate = () => {
  return formRef.value?.validate()
}

// 验证指定字段
const validateField = (prop: string) => {
  return formRef.value?.validateField(prop)
}

// 清除验证
const clearValidate = (props?: string | string[]) => {
  formRef.value?.clearValidate(props)
}

// 暴露方法
defineExpose({
  validate,
  validateField,
  clearValidate,
  formRef
})
</script>

<style scoped>
.form-builder {
  @apply w-full;
}

.form-actions {
  @apply text-center pt-4 border-t border-gray-200 mt-6;
}

:deep(.el-form-item__label) {
  @apply text-gray-700 font-medium;
}
</style>