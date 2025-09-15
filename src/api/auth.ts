import request from '@/utils/request'
import type { 
  LoginForm, 
  LoginResponse, 
  User,
  ApiResponse 
} from '@/types'

// 认证相关API
export const authAPI = {
  // 用户登录
  login: (data: LoginForm): Promise<ApiResponse<LoginResponse>> => {
    return request.post('/auth/login', data)
  },

  // 获取用户信息
  getUserInfo: (): Promise<ApiResponse<User>> => {
    return request.get('/auth/user-info')
  },

  // 用户登出
  logout: (): Promise<ApiResponse<void>> => {
    return request.post('/auth/logout')
  },

  // 刷新token
  refreshToken: (): Promise<ApiResponse<{ token: string }>> => {
    return request.post('/auth/refresh-token')
  }
}