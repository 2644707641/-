# 养猪场管理系统

一个基于Vue3 + TypeScript + Element Plus的现代化养猪场管理系统，提供猪只管理、饲料管理、健康管理、财务管理等功能。

## ✨ 特性

- 🚀 **现代化技术栈**: Vue 3 + TypeScript + Vite
- 🎨 **优雅UI**: Element Plus + Tailwind CSS
- 📱 **响应式设计**: 支持桌面端和移动端
- 🔧 **类型安全**: 完整的TypeScript支持
- 🧪 **单元测试**: Vitest + Vue Test Utils
- 📦 **组件化**: 可复用的业务组件
- 🔐 **权限管理**: 基于角色的访问控制
- 🐳 **容器化**: Docker支持
- 🔄 **CI/CD**: GitHub Actions自动化部署

## 🏗️ 技术架构

### 前端技术栈

- **框架**: Vue 3.5+ (Composition API)
- **开发语言**: TypeScript 5.8+
- **构建工具**: Vite 7.0+
- **UI框架**: Element Plus 2.11+
- **CSS框架**: Tailwind CSS 4.1+
- **状态管理**: Pinia 3.0+
- **路由管理**: Vue Router 4.5+
- **HTTP客户端**: Axios 1.12+
- **图表库**: ECharts 6.0+
- **工具库**: VueUse, Day.js, Lodash-es

### 开发工具

- **代码规范**: ESLint + Prettier
- **测试框架**: Vitest + Vue Test Utils
- **类型检查**: Vue TSC
- **包管理器**: npm/pnpm
- **容器化**: Docker + Docker Compose
- **CI/CD**: GitHub Actions

## 📁 项目结构

```
src/
├── api/                 # API接口定义
│   ├── auth.ts         # 认证相关API
│   └── pig.ts          # 猪只管理API
├── assets/             # 静态资源
│   └── main.css        # 全局样式
├── components/         # 公共组件
│   ├── DataTable/      # 数据表格组件
│   ├── FormBuilder/    # 表单构建器
│   └── StatCard/       # 统计卡片
├── hooks/              # 组合式函数
├── layout/             # 布局组件
│   ├── components/     # 布局子组件
│   └── index.vue       # 主布局
├── router/             # 路由配置
│   └── index.ts        # 路由定义
├── stores/             # 状态管理
│   ├── user.ts         # 用户状态
│   └── pig.ts          # 猪只状态
├── types/              # 类型定义
│   └── index.ts        # 全局类型
├── utils/              # 工具函数
│   └── request.ts      # HTTP请求封装
├── views/              # 页面组件
│   ├── Dashboard/      # 仪表盘
│   ├── PigManagement/  # 猪只管理
│   ├── FeedManagement/ # 饲料管理
│   ├── HealthManagement/ # 健康管理
│   ├── FinanceManagement/ # 财务管理
│   └── Login/          # 登录页面
├── App.vue             # 根组件
└── main.ts             # 应用入口
```

## 🚀 快速开始

### 环境要求

- Node.js 20.19.0+ 或 22.12.0+
- npm 9.0+ 或 pnpm 8.0+

### 安装依赖

```bash
# 使用npm
npm install

# 或使用pnpm
pnpm install
```

### 开发模式

```bash
npm run dev
```

访问 [http://localhost:5173](http://localhost:5173)

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 🧪 测试

### 运行单元测试

```bash
npm run test:unit
```

### 生成测试覆盖率报告

```bash
npm run test:coverage
```

### 代码检查和格式化

```bash
# 代码检查
npm run lint

# 代码格式化
npm run format

# 类型检查
npm run type-check
```

## 🐳 Docker部署

### 构建Docker镜像

```bash
npm run docker:build
```

### 运行Docker容器

```bash
npm run docker:run
```

### 使用Docker Compose

```bash
# 启动所有服务
docker-compose up -d

# 停止所有服务
docker-compose down
```

### 一键部署

```bash
npm run deploy
```

## 🔐 默认登录信息

- **用户名**: admin
- **密码**: 123456

## 📋 功能模块

### 🏠 仪表盘
- 数据概览统计
- 实时数据展示
- 快速操作入口
- 最近活动记录

### 🐷 猪只管理
- 猪只信息管理（耳标、品种、体重等）
- 繁殖记录管理
- 健康状态跟踪
- 圈舍位置管理

### 🌾 饲料管理
- 饲料库存管理
- 喂食计划制定
- 饲料消耗统计
- 低库存预警

### 💊 健康管理
- 疫苗接种记录
- 健康检查记录
- 疾病诊断治疗
- 疫苗到期提醒

### 💰 财务管理
- 收支记录管理
- 成本分析统计
- 盈亏分析报表
- 财务数据导出

## 🛠️ 开发指南

### 组件开发

项目提供了丰富的基础组件：

- `DataTable`: 数据表格组件，支持搜索、分页、排序等功能
- `FormBuilder`: 表单构建器，支持动态表单生成
- `StatCard`: 统计卡片组件，支持趋势显示

### 状态管理

使用Pinia进行状态管理，主要Store包括：

- `useUserStore`: 用户认证和权限管理
- `usePigStore`: 猪只数据管理

### API调用

使用Axios进行HTTP请求，已配置：

- 请求/响应拦截器
- 统一错误处理
- Token自动注入

### 样式开发

- 使用Tailwind CSS进行样式开发
- 支持响应式设计
- 预定义的设计系统

## 📝 贡献指南

1. Fork本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

### 代码规范

- 遵循ESLint配置
- 使用Prettier格式化代码
- 编写有意义的提交信息
- 为新功能编写测试用例

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🤝 支持

如果这个项目对你有帮助，请给个⭐️

## 📞 联系我们

- 问题反馈：[GitHub Issues](https://github.com/your-username/pig-farm-management/issues)
- 功能建议：[GitHub Discussions](https://github.com/your-username/pig-farm-management/discussions)

---

**养猪场管理系统** - 让养殖管理更智能、更高效！
