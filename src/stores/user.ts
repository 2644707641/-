import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authAPI } from '@/api/auth'
import type { User, LoginForm } from '@/types'

export const useUserStore = defineStore('user', () => {
  // 状态
  const user = ref<User | null>(null)
  const token = ref<string>('')
  const permissions = ref<string[]>([])

  // 计算属性
  const isAuthenticated = computed(() => !!token.value)
  const userRole = computed(() => user.value?.role || '')

  // 方法
  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUser = (newUser: User) => {
    user.value = newUser
  }

  const setPermissions = (newPermissions: string[]) => {
    permissions.value = newPermissions
  }

  // 登录
  const login = async (credentials: LoginForm) => {
    try {
      const response = await authAPI.login(credentials)
      const { token: newToken, user: newUser, permissions: newPermissions } = response.data
      
      setToken(newToken)
      setUser(newUser)
      setPermissions(newPermissions)
      
      return response
    } catch (error) {
      throw new Error('登录失败')
    }
  }

  // 获取用户信息
  const getUserInfo = async () => {
    try {
      const response = await authAPI.getUserInfo()
      setUser(response.data)
      return response
    } catch (error) {
      throw new Error('获取用户信息失败')
    }
  }

  // 登出
  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.warn('登出请求失败:', error)
    } finally {
      // 无论请求是否成功，都清除本地状态
      user.value = null
      token.value = ''
      permissions.value = []
      localStorage.removeItem('token')
    }
  }

  // 初始化用户状态（从localStorage恢复）
  const initUserState = () => {
    const savedToken = localStorage.getItem('token')
    if (savedToken) {
      token.value = savedToken
      // 可以在这里调用getUserInfo获取用户信息
    }
  }

  // 检查用户是否有特定权限
  const hasPermission = (permission: string) => {
    return permissions.value.includes(permission)
  }

  // 检查用户是否有特定角色
  const hasRole = (role: string) => {
    return user.value?.role === role
  }

  return {
    // 状态
    user: computed(() => user.value),
    token: computed(() => token.value),
    permissions: computed(() => permissions.value),
    
    // 计算属性
    isAuthenticated,
    userRole,
    
    // 方法
    login,
    logout,
    getUserInfo,
    initUserState,
    hasPermission,
    hasRole,
    setToken,
    setUser,
    setPermissions
  }
})