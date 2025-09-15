<template>
  <div class="login-container">
    <div class="login-card">
      <!-- 头部标题 -->
      <div class="login-header">
        <div class="logo">
          <el-icon size="48" color="#409EFF">
            <Farm />
          </el-icon>
        </div>
        <h1 class="title">养猪场管理系统</h1>
        <p class="subtitle">专业的养猪场数字化管理平台</p>
      </div>
      
      <!-- 登录表单 -->
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        size="large"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            prefix-icon="User"
            clearable
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="Lock"
            show-password
            clearable
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        
        <el-form-item>
          <div class="login-options">
            <el-checkbox v-model="rememberMe">记住密码</el-checkbox>
            <el-link type="primary" :underline="false">忘记密码？</el-link>
          </div>
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            class="login-btn"
            :loading="loading"
            @click="handleLogin"
          >
            {{ loading ? '登录中...' : '登录' }}
          </el-button>
        </el-form-item>
      </el-form>
      
      <!-- 底部信息 -->
      <div class="login-footer">
        <p class="copyright">© 2024 养猪场管理系统. All rights reserved.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

// 表单引用
const loginFormRef = ref<FormInstance>()

// 表单数据
const loginForm = reactive({
  username: 'admin',
  password: '123456'
})

// 记住密码
const rememberMe = ref(false)

// 加载状态
const loading = ref(false)

// 表单验证规则
const loginRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

// 处理登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    await loginFormRef.value.validate()
    loading.value = true
    
    // 模拟登录API调用
    // 实际项目中这里会调用真实的登录接口
    await simulateLogin()
    
    ElMessage.success('登录成功')
    router.push('/')
  } catch (error) {
    console.error('登录失败:', error)
    ElMessage.error('登录失败，请检查用户名和密码')
  } finally {
    loading.value = false
  }
}

// 模拟登录API
const simulateLogin = async () => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (loginForm.username === 'admin' && loginForm.password === '123456') {
        // 模拟登录成功的响应
        const mockUser = {
          id: '1',
          username: 'admin',
          email: 'admin@example.com',
          role: 'admin' as const,
          avatar: '',
          createdAt: new Date(),
          lastLoginAt: new Date()
        }
        
        const mockToken = 'mock-jwt-token-' + Date.now()
        
        // 设置用户状态
        userStore.setToken(mockToken)
        userStore.setUser(mockUser)
        userStore.setPermissions(['all'])
        
        resolve(true)
      } else {
        reject(new Error('用户名或密码错误'))
      }
    }, 1000)
  })
}
</script>

<style scoped>
.login-container {
  @apply min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100;
  background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><polygon fill="%23ffffff08" points="0,1000 1000,0 1000,1000"/></svg>');
}

.login-card {
  @apply bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md;
}

.login-header {
  @apply text-center mb-8;
}

.logo {
  @apply mb-4;
}

.title {
  @apply text-2xl font-bold text-gray-800 mb-2;
}

.subtitle {
  @apply text-gray-600 text-sm;
}

.login-form {
  @apply mb-6;
}

.login-options {
  @apply flex justify-between items-center w-full;
}

.login-btn {
  @apply w-full h-12;
}

.login-footer {
  @apply text-center;
}

.copyright {
  @apply text-xs text-gray-500;
}

:deep(.el-form-item) {
  @apply mb-6;
}

:deep(.el-input__wrapper) {
  @apply rounded-lg;
}

:deep(.el-button) {
  @apply rounded-lg;
}
</style>