import request from '@/utils/request'
import type { 
  Pig, 
  CreatePigForm, 
  UpdatePigForm, 
  PigSearchFilters,
  ApiResponse,
  ListResponse 
} from '@/types'

// 猪只管理相关API
export const pigAPI = {
  // 获取猪只列表
  getList: (params?: PigSearchFilters & { page?: number; pageSize?: number }): Promise<ApiResponse<ListResponse<Pig>>> => {
    return request.get('/pigs', { params })
  },

  // 根据ID获取猪只详情
  getById: (id: string): Promise<ApiResponse<Pig>> => {
    return request.get(`/pigs/${id}`)
  },

  // 创建新猪只
  create: (data: CreatePigForm): Promise<ApiResponse<Pig>> => {
    return request.post('/pigs', data)
  },

  // 更新猪只信息
  update: (id: string, data: UpdatePigForm): Promise<ApiResponse<Pig>> => {
    return request.put(`/pigs/${id}`, data)
  },

  // 删除猪只
  delete: (id: string): Promise<ApiResponse<void>> => {
    return request.delete(`/pigs/${id}`)
  },

  // 批量删除猪只
  batchDelete: (ids: string[]): Promise<ApiResponse<void>> => {
    return request.delete('/pigs/batch', { data: { ids } })
  },

  // 获取猪只统计信息
  getStatistics: (): Promise<ApiResponse<{
    total: number
    healthy: number
    sick: number
    quarantine: number
    maleCount: number
    femaleCount: number
    castratedCount: number
  }>> => {
    return request.get('/pigs/statistics')
  }
}