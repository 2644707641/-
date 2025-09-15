import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { pigAPI } from '@/api/pig'
import type { Pig, CreatePigForm, UpdatePigForm, PigSearchFilters } from '@/types'

export const usePigStore = defineStore('pig', () => {
  // 状态
  const pigs = ref<Pig[]>([])
  const loading = ref(false)
  const currentPig = ref<Pig | null>(null)
  const statistics = ref({
    total: 0,
    healthy: 0,
    sick: 0,
    quarantine: 0,
    maleCount: 0,
    femaleCount: 0,
    castratedCount: 0
  })

  // 搜索过滤条件
  const searchFilters = ref<PigSearchFilters>({
    keyword: '',
    breed: '',
    healthStatus: '',
    location: ''
  })

  // 分页信息
  const pagination = ref({
    current: 1,
    pageSize: 20,
    total: 0
  })

  // 计算属性
  const filteredPigs = computed(() => {
    return pigs.value.filter(pig => {
      const filters = searchFilters.value
      
      // 关键词搜索（耳标号）
      if (filters.keyword && !pig.earTag.toLowerCase().includes(filters.keyword.toLowerCase())) {
        return false
      }
      
      // 品种筛选
      if (filters.breed && pig.breed !== filters.breed) {
        return false
      }
      
      // 健康状态筛选
      if (filters.healthStatus && pig.healthStatus !== filters.healthStatus) {
        return false
      }
      
      // 位置筛选
      if (filters.location && pig.location !== filters.location) {
        return false
      }
      
      return true
    })
  })

  // 获取猪只列表
  const fetchPigs = async (params?: { page?: number; pageSize?: number }) => {
    loading.value = true
    try {
      const requestParams = {
        ...searchFilters.value,
        page: params?.page || pagination.value.current,
        pageSize: params?.pageSize || pagination.value.pageSize
      }
      
      const response = await pigAPI.getList(requestParams)
      pigs.value = response.data.list
      pagination.value.total = response.data.total
      pagination.value.current = response.data.current
      pagination.value.pageSize = response.data.pageSize
      
      return response
    } catch (error) {
      console.error('获取猪只列表失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 获取猪只详情
  const fetchPigById = async (id: string) => {
    try {
      const response = await pigAPI.getById(id)
      currentPig.value = response.data
      return response
    } catch (error) {
      console.error('获取猪只详情失败:', error)
      throw error
    }
  }

  // 添加猪只
  const addPig = async (pigData: CreatePigForm) => {
    try {
      const response = await pigAPI.create(pigData)
      pigs.value.unshift(response.data) // 添加到列表开头
      pagination.value.total++
      return response
    } catch (error) {
      console.error('添加猪只失败:', error)
      throw error
    }
  }

  // 更新猪只信息
  const updatePig = async (id: string, pigData: UpdatePigForm) => {
    try {
      const response = await pigAPI.update(id, pigData)
      const index = pigs.value.findIndex(pig => pig.id === id)
      if (index !== -1) {
        pigs.value[index] = response.data
      }
      if (currentPig.value?.id === id) {
        currentPig.value = response.data
      }
      return response
    } catch (error) {
      console.error('更新猪只信息失败:', error)
      throw error
    }
  }

  // 删除猪只
  const deletePig = async (id: string) => {
    try {
      await pigAPI.delete(id)
      const index = pigs.value.findIndex(pig => pig.id === id)
      if (index !== -1) {
        pigs.value.splice(index, 1)
        pagination.value.total--
      }
      if (currentPig.value?.id === id) {
        currentPig.value = null
      }
    } catch (error) {
      console.error('删除猪只失败:', error)
      throw error
    }
  }

  // 批量删除猪只
  const batchDeletePigs = async (ids: string[]) => {
    try {
      await pigAPI.batchDelete(ids)
      pigs.value = pigs.value.filter(pig => !ids.includes(pig.id))
      pagination.value.total -= ids.length
    } catch (error) {
      console.error('批量删除猪只失败:', error)
      throw error
    }
  }

  // 获取统计信息
  const fetchStatistics = async () => {
    try {
      const response = await pigAPI.getStatistics()
      statistics.value = response.data
      return response
    } catch (error) {
      console.error('获取统计信息失败:', error)
      throw error
    }
  }

  // 设置搜索过滤条件
  const setSearchFilters = (filters: Partial<PigSearchFilters>) => {
    searchFilters.value = { ...searchFilters.value, ...filters }
  }

  // 重置搜索条件
  const resetSearchFilters = () => {
    searchFilters.value = {
      keyword: '',
      breed: '',
      healthStatus: '',
      location: ''
    }
  }

  // 设置当前猪只
  const setCurrentPig = (pig: Pig | null) => {
    currentPig.value = pig
  }

  return {
    // 状态
    pigs: computed(() => pigs.value),
    loading: computed(() => loading.value),
    currentPig: computed(() => currentPig.value),
    statistics: computed(() => statistics.value),
    searchFilters: computed(() => searchFilters.value),
    pagination: computed(() => pagination.value),
    
    // 计算属性
    filteredPigs,
    
    // 方法
    fetchPigs,
    fetchPigById,
    addPig,
    updatePig,
    deletePig,
    batchDeletePigs,
    fetchStatistics,
    setSearchFilters,
    resetSearchFilters,
    setCurrentPig
  }
})