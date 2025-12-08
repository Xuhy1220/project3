# 档案数据可视化大屏系统

## 项目概述

基于 Vue3 + Element Plus + ECharts 开发的档案数据可视化大屏系统，支持多维度数据展示、筛选联动、自动刷新等功能。

## 技术栈

### 前端框架
- Vue 3.4+ (Composition API)
- Vite 6.4+

### UI 组件库
- Element Plus 2.5+

### 数据可视化
- ECharts 5.4+

### 其他
- TypeScript (类型定义)
- Mock.js (数据模拟)

## 核心功能

### 1. 数据展示
- **核心指标卡**：总档案数、数字化率、年度增长率、总访问量
- **多维度图表**：
  - 档案分类占比环形图
  - 年度趋势分析折线图
  - 区域档案分布热力图
  - 高频访问档案排行表格

### 2. 交互功能
- **筛选控制**：时间范围、档案类型、区域、数字化状态、访问量范围、搜索关键词
- **自动刷新**：可配置的自动刷新间隔（30秒-1小时）
- **手动刷新**：支持一键刷新所有数据
- **全屏模式**：支持全屏显示，优化大屏体验
- **视图模式**：标准视图、大屏视图、简洁视图

### 3. 系统功能
- **数据导出**：支持全部数据或选择性导出
- **状态监控**：系统状态、网络状态、服务器状态监控
- **响应式设计**：适配 1920×1080 及以上大屏分辨率
- **数据缓存**：支持数据本地缓存，提高加载速度

## 项目结构

```
project3/
├─ public/                # 静态资源文件
├─ src/                   # 源代码
│  ├─ components/         # 组件库
│  │  ├─ MetricCard.vue          # 核心指标卡组件
│  │  ├─ ChartContainer.vue       # 图表容器组件
│  │  ├─ CategoryPieChart.vue     # 分类占比环形图组件
│  │  ├─ YearlyTrendChart.vue     # 年度趋势折线图组件
│  │  ├─ RegionHeatMap.vue         # 区域热力图组件
│  │  ├─ TopAccessTable.vue        # 高频访问排行表格组件
│  │  ├─ FilterControls.vue         # 筛选控制组件
│  │  └─ SystemControls.vue         # 系统功能组件
│  ├─ hooks/              # 自定义 Hooks
│  │  ├─ useDataFetch.ts        # 数据获取 Hook
│  │  ├─ useFilterState.ts      # 筛选状态管理 Hook
│  │  ├─ useAutoRefresh.ts      # 自动刷新 Hook
│  │  └─ useFullscreen.ts       # 全屏模式 Hook
│  ├─ mock/               # Mock 数据
│  │  └─ index.js         # Mock 数据生成器
│  ├─ utils/               # 工具函数
│  ├─ App.vue              # 根组件
│  ├─ main.js              # 入口文件
│  └─ style.css            # 全局样式
├─ .gitignore              # Git 忽略文件
├─ vite.config.js          # Vite 配置文件
├─ package.json             # 项目依赖
└─ README.md                # 项目文档
```

## 安装与运行

### 1. 安装依赖
```bash
cd project3
npm install
```

### 2. 启动开发服务器
```bash
npm run dev
```

服务器将在 `http://localhost:3000` 启动，如果端口被占用，将自动尝试其他端口。

### 3. 构建生产版本
```bash
npm run build
```

构建产物将生成在 `dist` 目录下。

### 4. 预览生产版本
```bash
npm run preview
```

## 使用说明

### 1. 数据展示
- 页面顶部显示核心指标卡，展示总档案数、数字化率、年度增长率和总访问量
- 页面中部展示多维度图表，包括分类占比、年度趋势、区域分布和高频访问排行
- 所有图表支持交互，包括点击、悬浮提示等

### 2. 筛选控制
- 点击筛选控制区域的"应用筛选"按钮，可以根据选择的条件筛选数据
- 支持时间范围、档案类型、区域、数字化状态、访问量范围和搜索关键词的组合筛选
- 点击"重置筛选"按钮，可以清除所有筛选条件

### 3. 自动刷新
- 在系统功能区域，可以开启或关闭自动刷新功能
- 支持设置自动刷新间隔，范围从30秒到1小时
- 开启自动刷新后，系统将按照设置的间隔自动刷新数据

### 4. 全屏模式
- 点击系统功能区域的"全屏模式"按钮，可以进入全屏显示
- 进入全屏后，系统将隐藏导航栏和工具栏，优化大屏体验
- 可以使用 F11 键快速切换全屏模式

### 5. 数据导出
- 在系统功能区域，可以点击"导出全部"按钮导出所有数据
- 也可以点击"选择性导出"按钮，选择需要导出的数据类型
- 支持导出的数据类型包括：核心指标、分类数据、趋势数据、区域数据和访问排行

## 配置说明

### 1. 数据获取配置
在 `src/hooks/useDataFetch.ts` 中可以配置数据获取的相关参数：

- `refreshInterval`：自动刷新间隔，默认为0（不自动刷新）
- `immediate`：是否立即获取数据，默认为true
- `cache`：是否启用缓存，默认为false
- `cacheKey`：缓存键，用于 localStorage 存储
- `onError`：错误处理函数
- `transform`：数据转换函数

### 2. 筛选状态配置
在 `src/hooks/useFilterState.ts` 中可以配置筛选状态的相关参数：

- `initialState`：初始筛选条件
- `persistent`：是否启用本地存储持久化，默认为true
- `storageKey`：本地存储的键名，默认为 'archive_dashboard_filter_state'
- `onChange`：筛选条件变化时的回调函数

### 3. 自动刷新配置
在 `src/hooks/useAutoRefresh.ts` 中可以配置自动刷新的相关参数：

- `enabled`：是否启用自动刷新，默认为false
- `interval`：刷新间隔（秒），默认为60
- `maxRefreshCount`：最大刷新次数，默认为0（无限制）
- `refreshOnMount`：是否在组件挂载时立即刷新，默认为false
- `showLoading`：刷新时是否显示加载状态，默认为true
- `successMessage`：刷新成功时的提示消息
- `errorMessage`：刷新失败时的提示消息

### 4. 全屏模式配置
在 `src/hooks/useFullscreen.ts` 中可以配置全屏模式的相关参数：

- `enableKeyboardShortcuts`：是否启用键盘快捷键（默认：F11），默认为true
- `hideNavigationInFullscreen`：是否在全屏模式下隐藏导航栏，默认为true
- `hideToolbarInFullscreen`：是否在全屏模式下隐藏工具栏，默认为true
- `autoAdjustLayoutInFullscreen`：是否在全屏模式下自动调整布局，默认为true
- `enterFullscreenMessage`：进入全屏模式时的提示消息
- `exitFullscreenMessage`：退出全屏模式时的提示消息

## 开发说明

### 1. 组件开发规范
- 所有组件采用 Vue 3 Composition API 开发
- 组件命名采用 PascalCase 命名法，文件名与组件名保持一致
- 组件内部样式使用 `<style scoped>` 进行隔离
- 组件接口定义清晰，使用 `defineProps` 和 `defineEmits` 进行类型定义

### 2. Hook 开发规范
- 所有自定义 Hook 采用 TypeScript 开发
- Hook 命名采用 `useXXX` 命名法
- Hook 内部状态使用 `ref` 或 `reactive` 进行管理
- Hook 对外暴露的接口清晰，使用 `return` 返回需要暴露的内容

### 3. 数据模拟规范
- 所有 Mock 数据在 `src/mock/index.js` 中定义
- Mock 数据生成器函数命名采用 `getXXXData` 命名法
- Mock 数据应该尽量接近真实数据，包含合理的字段和值
- Mock 数据支持随机生成，以模拟不同的场景

## 部署说明

### 1. 开发环境部署
- 确保安装了 Node.js 18+ 和 npm
- 克隆项目代码到本地
- 运行 `npm install` 安装依赖
- 运行 `npm run dev` 启动开发服务器

### 2. 生产环境部署
- 运行 `npm run build` 构建生产版本
- 将 `dist` 目录下的文件上传到服务器的 web 目录
- 配置 Nginx 或其他 web 服务器，将域名指向 `dist` 目录
- 确保服务器安装了 Node.js 或支持静态文件访问

### 3. Docker 部署
- 创建 Dockerfile 文件，定义镜像构建规则
- 创建 docker-compose.yml 文件，定义服务配置
- 运行 `docker-compose up -d` 启动服务
- 访问服务器 IP 地址或域名，即可访问系统

## 性能优化

### 1. 数据缓存策略
- 对不经常变化的数据进行本地缓存
- 使用 sessionStorage 或 localStorage 存储缓存数据
- 设置合理的缓存过期时间
- 提供手动清除缓存的功能

### 2. 图表渲染优化
- 使用 ECharts 的 lazyUpdate 选项
- 合并多次数据更新操作
- 避免在短时间内频繁更新图表
- 对大型数据集进行分页或抽样处理

### 3. 组件渲染优化
- 使用 Vue 的 `<Teleport>` 组件优化 Portal 渲染
- 使用 `v-memo` 指令缓存组件的渲染结果
- 避免在模板中使用复杂的表达式
- 对长列表数据使用虚拟滚动技术

### 4. 资源加载优化
- 使用 Vite 的按需加载功能
- 对第三方库进行代码分割
- 压缩和优化静态资源
- 使用 CDN 加速资源加载

## 浏览器支持

### 1. 现代浏览器
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### 2. 移动浏览器
- iOS Safari 14+
- Chrome Mobile 90+
- Samsung Internet 14+

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

如有任何问题或建议，请通过以下方式联系：

- Email: example@example.com
- GitHub: https://github.com/example/project3

---

© 2025 档案数据可视化大屏系统. All rights reserved.