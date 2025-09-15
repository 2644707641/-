// 用户相关类型
export interface User {
  id: string
  username: string
  email: string
  role: 'admin' | 'manager' | 'staff'
  avatar?: string
  createdAt: Date
  lastLoginAt?: Date
}

export interface LoginForm {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
  permissions: string[]
}

// 猪只相关类型
export interface Pig {
  id: string
  earTag: string  // 耳标号
  breed: string   // 品种
  gender: 'male' | 'female' | 'castrated'
  birthDate: Date
  weight: number
  healthStatus: 'healthy' | 'sick' | 'quarantine'
  location: string  // 圈舍位置
  parentId?: string  // 父母ID
  createdAt: Date
  updatedAt: Date
}

export interface CreatePigForm {
  earTag: string
  breed: string
  gender: 'male' | 'female' | 'castrated'
  birthDate: Date
  weight: number
  location: string
  parentId?: string
}

export interface UpdatePigForm extends Partial<CreatePigForm> {}

export interface PigSearchFilters {
  keyword?: string
  breed?: string
  healthStatus?: string
  location?: string
  dateRange?: [Date, Date]
}

// 饲料相关类型
export interface Feed {
  id: string
  name: string
  type: string
  brand: string
  unitPrice: number
  stock: number
  unit: string  // kg, 吨等
  expiryDate: Date
  supplier: string
  createdAt: Date
}

export interface FeedingRecord {
  id: string
  pigId: string
  feedId: string
  amount: number
  feedTime: Date
  notes?: string
  operatorId: string
}

// 健康相关类型
export interface VaccineRecord {
  id: string
  pigId: string
  vaccineName: string
  vaccineDate: Date
  nextDueDate?: Date
  veterinarianId: string
  notes?: string
}

export interface HealthCheck {
  id: string
  pigId: string
  checkDate: Date
  temperature: number
  weight: number
  healthStatus: 'healthy' | 'sick' | 'quarantine'
  symptoms?: string
  treatment?: string
  veterinarianId: string
}

// 财务相关类型
export interface FinanceRecord {
  id: string
  type: 'income' | 'expense'
  category: string
  amount: number
  description: string
  date: Date
  relatedPigId?: string
  relatedFeedId?: string
  operatorId: string
}

// 通用类型
export interface PaginationConfig {
  current: number
  pageSize: number
  total: number
}

export interface TableColumn {
  key: string
  title: string
  width?: number
  sortable?: boolean
  formatter?: (value: any, row: any) => string
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface ListResponse<T = any> {
  list: T[]
  total: number
  current: number
  pageSize: number
}