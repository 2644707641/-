import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUserStore } from '../user'
import type { User, LoginForm } from '@/types'

// Mock API
vi.mock('@/api/auth', () => ({
  authAPI: {
    login: vi.fn(),
    getUserInfo: vi.fn(),
    logout: vi.fn()
  }
}))

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
}
vi.stubGlobal('localStorage', localStorageMock)

describe('User Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('应该初始化为未认证状态', () => {
    const store = useUserStore()
    
    expect(store.user).toBeNull()
    expect(store.token).toBe('')
    expect(store.isAuthenticated).toBe(false)
    expect(store.permissions).toEqual([])
  })

  it('应该正确设置token', () => {
    const store = useUserStore()
    const testToken = 'test-token-123'
    
    store.setToken(testToken)
    
    expect(store.token).toBe(testToken)
    expect(localStorageMock.setItem).toHaveBeenCalledWith('token', testToken)
  })

  it('应该正确设置用户信息', () => {
    const store = useUserStore()
    const testUser: User = {
      id: '1',
      username: 'testuser',
      email: 'test@example.com',
      role: 'admin',
      createdAt: new Date(),
      lastLoginAt: new Date()
    }
    
    store.setUser(testUser)
    
    expect(store.user).toEqual(testUser)
    expect(store.userRole).toBe('admin')
  })

  it('应该正确设置权限', () => {
    const store = useUserStore()
    const testPermissions = ['read', 'write', 'delete']
    
    store.setPermissions(testPermissions)
    
    expect(store.permissions).toEqual(testPermissions)
  })

  it('登录成功后应该更新状态', async () => {
    const { authAPI } = await import('@/api/auth')
    const store = useUserStore()
    
    const mockLoginData: LoginForm = {
      username: 'admin',
      password: '123456'
    }
    
    const mockResponse = {
      data: {
        token: 'mock-token',
        user: {
          id: '1',
          username: 'admin',
          email: 'admin@example.com',
          role: 'admin' as const,
          createdAt: new Date(),
          lastLoginAt: new Date()
        },
        permissions: ['all']
      }
    }
    
    vi.mocked(authAPI.login).mockResolvedValue(mockResponse)
    
    await store.login(mockLoginData)
    
    expect(store.token).toBe('mock-token')
    expect(store.user?.username).toBe('admin')
    expect(store.permissions).toEqual(['all'])
    expect(store.isAuthenticated).toBe(true)
  })

  it('登录失败应该抛出错误', async () => {
    const { authAPI } = await import('@/api/auth')
    const store = useUserStore()
    
    const mockLoginData: LoginForm = {
      username: 'wrong',
      password: 'wrong'
    }
    
    vi.mocked(authAPI.login).mockRejectedValue(new Error('登录失败'))
    
    await expect(store.login(mockLoginData)).rejects.toThrow('登录失败')
  })

  it('登出应该清除所有状态', async () => {
    const { authAPI } = await import('@/api/auth')
    const store = useUserStore()
    
    // 先设置一些状态
    store.setToken('test-token')
    store.setUser({
      id: '1',
      username: 'testuser',
      email: 'test@example.com',
      role: 'admin',
      createdAt: new Date()
    })
    store.setPermissions(['read'])
    
    vi.mocked(authAPI.logout).mockResolvedValue({ data: null })
    
    await store.logout()
    
    expect(store.user).toBeNull()
    expect(store.token).toBe('')
    expect(store.permissions).toEqual([])
    expect(store.isAuthenticated).toBe(false)
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('token')
  })

  it('应该正确检查权限', () => {
    const store = useUserStore()
    
    store.setPermissions(['read', 'write'])
    
    expect(store.hasPermission('read')).toBe(true)
    expect(store.hasPermission('write')).toBe(true)
    expect(store.hasPermission('delete')).toBe(false)
  })

  it('应该正确检查角色', () => {
    const store = useUserStore()
    
    store.setUser({
      id: '1',
      username: 'testuser',
      email: 'test@example.com',
      role: 'admin',
      createdAt: new Date()
    })
    
    expect(store.hasRole('admin')).toBe(true)
    expect(store.hasRole('manager')).toBe(false)
  })

  it('初始化时应该从localStorage恢复token', () => {
    localStorageMock.getItem.mockReturnValue('saved-token')
    
    const store = useUserStore()
    store.initUserState()
    
    expect(store.token).toBe('saved-token')
  })
})