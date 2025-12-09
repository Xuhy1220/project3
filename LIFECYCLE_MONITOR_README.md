# 档案生命周期状态监控 + 操作行为 TOP 统计模块

## 模块概述

该模块是档案数据可视化大屏系统的新增功能，包含两个核心组件：

1. **档案生命周期状态监控组件**：以横向堆叠柱状图展示各类型档案在不同生命周期状态的分布情况。

2. **操作行为 TOP 统计组件**：以水平条形图展示高频操作类型、部门和人员的排行情况。

## 核心功能

### 1. 档案生命周期状态监控

#### 功能特点
- 横向堆叠柱状图展示各类型档案的生命周期状态分布
- 支持"待归档、在库、借阅中、超期未还、已销毁"五种状态
- 提供筛选功能，可按档案类型筛选（全部档案、文书档案、科技档案）
- 点击图表区域可查看详细数据信息
- 悬停时显示详细的统计信息和百分比

#### 数据结构
```javascript
{
  category: '文书档案',           // 档案类型
  total: 15000,                   // 该类型档案总数
  statuses: {                      // 各生命周期状态的数量
    '待归档': 1500,
    '在库': 9000,
    '借阅中': 3000,
    '超期未还': 750,
    '已销毁': 750
  },
  statusColors: {                  // 各状态对应的颜色配置
    '待归档': '#ee6666',
    '在库': '#91cc75',
    '借阅中': '#fac858',
    '超期未还': '#ff6b6b',
    '已销毁': '#737373'
  }
}
```

### 2. 操作行为 TOP 统计

#### 功能特点
- 水平条形图展示操作行为排行
- 支持三种排行类型切换：
  - 操作类型排行（档案查询、借阅、归还等）
  - 部门排行（技术部、市场部、运营部等）
  - 人员排行（具体操作人员的操作次数排行）
- 显示TOP N条记录（默认为TOP 10）
- 点击图表或图例可查看详细数据
- 条形图右侧显示具体操作次数

#### 数据结构
```javascript
{
  operation: [                     // 操作类型排行数据
    { name: '档案查询', count: 2500, percentage: 35.21 },
    // ...更多记录
  ],
  department: [                     // 部门排行数据
    { name: '技术部', count: 2200, percentage: 28.95 },
    // ...更多记录
  ],
  user: [                            // 人员排行数据
    { name: '张三', count: 850, percentage: 14.17 },
    // ...更多记录
  ]
}
```

## 技术实现

### 技术栈
- Vue 3 + Composition API
- ECharts 5.x 可视化库
- Element Plus UI组件库
- Vite 构建工具

### 组件设计
1. **LifecycleMonitor.vue**：档案生命周期状态监控主组件
2. **ActionTopChart.vue**：操作行为TOP统计主组件
3. **ChartContainer.vue**：图表容器组件（已扩展支持工具栏）

### 关键实现细节

#### 1. 横向堆叠柱状图实现
```javascript
// ECharts 配置
series: [
  {
    name: '待归档',
    type: 'bar',
    stack: 'total',
    itemStyle: {
      color: '#ee6666',
      borderRadius: [0, 4, 4, 0]
    },
    data: [1500, 1000, ...]
  },
  // 其他状态的配置...
]
```

#### 2. 水平条形图实现
```javascript
// ECharts 配置
series: [
  {
    name: '操作次数',
    type: 'bar',
    barWidth: '60%',
    itemStyle: {
      color: (params) => dataColors[params.dataIndex],
      borderRadius: [4, 0, 0, 4]
    },
    label: {
      show: true,
      position: 'right',
      formatter: '{c}'
    },
    data: [2500, 1800, ...]
  }
]
```

#### 3. 交互式筛选功能
```vue
<!-- 工具栏筛选按钮 -->
<el-button
  type="text"
  size="small"
  :class="{ active: filterType === 'all' }"
  @click="filterType = 'all'"
>
  全部档案
</el-button>
```

#### 4. 点击事件处理
```javascript
// 处理图表点击事件
const handleChartClick = (params) => {
  if (params.data) {
    emit('item-click', {
      category: params.name,
      status: params.seriesName,
      count: params.value,
      data: params.data
    });
  }
};
```

## 系统集成

### 1. 数据集成
在 `src/mock/index.js` 中新增了两个数据生成函数：
- `getLifecycleData()`：生成档案生命周期数据
- `getActionTopData(type)`：生成操作行为TOP统计数据

### 2. 组件注册
在 `src/App.vue` 中注册了新组件：
```javascript
import LifecycleMonitor from './components/LifecycleMonitor.vue'
import ActionTopChart from './components/ActionTopChart.vue'
```

### 3. 布局集成
在主页面布局中新增了一行图表布局：
```vue
<div class="chart-row">
  <div class="chart-item">
    <LifecycleMonitor ... />
  </div>
  <div class="chart-item">
    <ActionTopChart ... />
  </div>
</div>
```

## 使用说明

### 1. 访问方式
启动开发服务器后，访问 `http://localhost:3000/` 即可看到新增的模块。

### 2. 操作指南

#### 档案生命周期状态监控
- **筛选功能**：点击工具栏中的筛选按钮，可按档案类型筛选数据
- **查看详情**：点击图表中的任意区域，可查看该区域的详细数据信息
- **悬停查看**：鼠标悬停在图表上时，会显示详细的统计信息和百分比

#### 操作行为 TOP 统计
- **类型切换**：点击工具栏中的单选按钮，可切换操作类型、部门或人员排行
- **查看详情**：点击图表或图例中的任意项，可查看该项的详细数据信息
- **自动排序**：数据会自动按操作次数从高到低排序显示

### 3. 响应式设计
模块支持响应式设计，在不同屏幕尺寸下会自动调整布局和显示效果：
- 大屏幕：两个组件并排显示
- 中等屏幕：自动调整为垂直排列
- 小屏幕：进一步优化布局，确保在移动设备上的良好显示效果

## 性能优化

### 1. 数据懒加载
组件使用了 `useBatchDataFetch` 钩子进行数据获取，支持并发请求和缓存机制。

### 2. 图表渲染优化
使用了 ECharts 的性能优化特性：
- 合理设置图表的 `animation` 选项
- 优化数据更新时的渲染效率
- 使用 `resize` 事件确保图表在窗口大小变化时正确显示

### 3. 内存管理
在组件销毁时正确清理图表实例，避免内存泄漏：
```javascript
onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})
```

## 未来扩展计划

### 1. 功能增强
- 添加更多筛选条件（时间范围、档案状态等）
- 支持数据导出功能（Excel、CSV等格式）
- 增加图表类型切换功能（柱状图、折线图等）

### 2. 性能优化
- 实现虚拟滚动，支持大量数据的高效展示
- 优化图表渲染性能，支持实时数据更新
- 增加数据缓存机制，提高数据加载速度

### 3. 用户体验提升
- 增加图表的动画效果，提升视觉体验
- 优化交互设计，提供更直观的数据探索方式
- 增加数据钻取功能，支持从汇总数据到详细数据的深入分析

## 总结

档案生命周期状态监控 + 操作行为 TOP 统计模块为档案管理系统提供了直观、高效的数据可视化分析功能。通过横向堆叠柱状图和水平条形图的结合使用，用户可以快速了解各类型档案的生命周期状态分布情况以及系统的操作行为统计信息。

模块具有良好的可扩展性和定制性，可以根据实际需求进行功能扩展和样式调整。同时，模块也考虑了性能优化和用户体验的提升，确保在提供丰富功能的同时保持系统的高效运行。
