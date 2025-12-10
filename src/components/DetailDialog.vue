<template>
  <el-dialog
    v-model:visible="localVisible"
    :title="dialogTitle"
    :width="dialogWidth"
    :modal="true"
    :close-on-click-modal="true"
    :close-on-press-escape="true"
    :show-close="true"
    @close="handleClose"
  >
    <div v-if="loading" class="loading-container">
      <el-icon size="48" color="#5470c6" class="loading-icon">
        <Loading />
      </el-icon>
      <p class="loading-text">{{ loadingText }}</p>
    </div>

    <div v-else-if="error" class="error-container">
      <el-icon size="48" color="#ee6666" class="error-icon">
        <CircleClose />
      </el-icon>
      <p class="error-text">{{ error }}</p>
      <el-button type="primary" size="small" @click="loadData">
        重新加载
      </el-button>
    </div>

    <div v-else class="dialog-content">
      <!-- 生命周期详情 -->
      <div v-if="detailType === 'lifecycle'" class="lifecycle-detail">
        <div class="detail-header">
          <div class="detail-icon">
            <el-icon size="32" color="#5470c6">
              <Document />
            </el-icon>
          </div>
          <div class="detail-title">
            <h3>{{ detailData.category }} - {{ detailData.status }}</h3>
            <p class="detail-subtitle">
              档案数量: {{ detailData.count.toLocaleString() }} |
              占比: {{ ((detailData.count / detailData.total) * 100).toFixed(2) }}%
            </p>
          </div>
        </div>

        <div class="detail-stats">
          <div class="stat-card">
            <div class="stat-card-title">档案总数</div>
            <div class="stat-card-value">{{ detailData.total.toLocaleString() }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-title">当前状态数量</div>
            <div class="stat-card-value highlight">{{ detailData.count.toLocaleString() }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-title">其他状态数量</div>
            <div class="stat-card-value">{{ (detailData.total - detailData.count).toLocaleString() }}</div>
          </div>
        </div>

        <div class="detail-table-section">
          <h4 class="section-title">状态分布详情</h4>
          <el-table :data="statusDistributionData" :border="false" size="small" class="detail-table">
            <el-table-column prop="status" label="生命周期状态" width="150">
              <template #default="{ row }">
                <div class="status-cell">
                  <span
                    class="status-badge"
                    :style="{ backgroundColor: getStatusColor(row.status) }"
                  ></span>
                  {{ row.status }}
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="count" label="数量" width="120" align="right">
              <template #default="{ row }">
                <span class="number-text">{{ row.count.toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="percentage" label="占比" width="100" align="center">
              <template #default="{ row }">
                <span class="percentage-text">{{ row.percentage }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="trend" label="趋势" width="100" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="getTrendType(row.trend)">
                  {{ row.trend }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 操作行为详情 -->
      <div v-if="detailType === 'action'" class="action-detail">
        <div class="detail-header">
          <div class="detail-icon">
            <el-icon size="32" color="#91cc75">
              <Operation />
            </el-icon>
          </div>
          <div class="detail-title">
            <h3>{{ detailData.name }} - {{ getActionTypeLabel(detailData.type) }}</h3>
            <p class="detail-subtitle">
              操作次数: {{ detailData.count.toLocaleString() }} |
              占比: {{ detailData.percentage }}%
            </p>
          </div>
        </div>

        <div class="detail-stats">
          <div class="stat-card">
            <div class="stat-card-title">总操作次数</div>
            <div class="stat-card-value">{{ detailData.total.toLocaleString() }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-title">当前操作次数</div>
            <div class="stat-card-value highlight">{{ detailData.count.toLocaleString() }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-title">操作占比</div>
            <div class="stat-card-value">{{ detailData.percentage }}%</div>
          </div>
        </div>

        <div class="detail-chart-section">
          <h4 class="section-title">操作趋势分析</h4>
          <div ref="trendChartRef" class="trend-chart" style="height: 250px;"></div>
        </div>

        <div class="detail-table-section">
          <h4 class="section-title">详细操作记录</h4>
          <el-table :data="operationRecordsData" :border="false" size="small" class="detail-table">
            <el-table-column prop="date" label="日期" width="120">
              <template #default="{ row }">
                <span class="date-text">{{ row.date }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="operator" label="操作人员" width="120">
              <template #default="{ row }">
                <span class="operator-text">{{ row.operator }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="operation" label="操作内容" width="200">
              <template #default="{ row }">
                <span class="operation-text">{{ row.operation }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="80" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="getStatusTagType(row.status)">
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button size="small" @click="handleClose">关闭</el-button>
        <el-button type="primary" size="small" @click="handleExport">导出数据</el-button>
        <el-button size="small" @click="handleViewMore">查看更多</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, watch, nextTick, computed } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { Loading, CircleClose, Document, Operation } from '@element-plus/icons-vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  detailType: {
    type: String,
    default: 'lifecycle',
    validator: (value) => {
      return ['lifecycle', 'action'].includes(value)
    }
  },
  detailData: {
    type: Object,
    default: () => ({})
  },
  width: {
    type: String,
    default: '800px'
  }
})

const emit = defineEmits(['close', 'update:visible', 'export', 'view-more'])

const dialogWidth = ref(props.width)
const localVisible = ref(props.visible) // 本地可见性状态
const loading = ref(false)
const loadingText = ref('加载详情数据中...')
const error = ref('')
const trendChartRef = ref(null)
let trendChartInstance = null

// 监听props.visible变化，更新localVisible
watch(
  () => props.visible,
  (newVisible) => {
    localVisible.value = newVisible
  }
)

// 监听localVisible变化，通知父组件
watch(
  localVisible,
  (newVisible) => {
    if (newVisible !== props.visible) {
      emit('update:visible', newVisible)
    }
  }
)

// 状态颜色映射
const statusColorMap = {
  '待归档': '#ee6666',
  '在库': '#91cc75',
  '借阅中': '#fac858',
  '超期未还': '#ff6b6b',
  '已销毁': '#737373'
}

// 获取对话框标题
const dialogTitle = computed(() => {
  if (props.detailType === 'lifecycle') {
    return `${props.detailData.category} - ${props.detailData.status} 详情`
  } else if (props.detailType === 'action') {
    return `${props.detailData.name} - ${getActionTypeLabel(props.detailData.type)} 详情`
  }
  return '详情'
})

// 获取操作类型标签
const getActionTypeLabel = (type) => {
  const typeMap = {
    'operation': '操作类型',
    'department': '部门',
    'user': '人员'
  }
  return typeMap[type] || type
}

// 获取状态颜色
const getStatusColor = (status) => {
  return statusColorMap[status] || '#515a6e'
}

// 获取趋势类型
const getTrendType = (trend) => {
  if (trend === '上升') return 'success'
  if (trend === '下降') return 'danger'
  return 'info'
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  if (status === '成功') return 'success'
  if (status === '失败') return 'danger'
  if (status === '进行中') return 'warning'
  return 'info'
}

// 生成模拟数据
const generateMockData = () => {
  // 生成状态分布数据
  const statusDistributionData = Object.keys(statusColorMap).map(status => ({
    status,
    count: Math.floor(Math.random() * 5000) + 100,
    percentage: (Math.random() * 40 + 5).toFixed(2),
    trend: Math.random() > 0.5 ? '上升' : '下降'
  }))

  // 生成操作记录数据
  const operationRecordsData = Array.from({ length: 15 }, (_, i) => {
    const date = new Date(Date.now() - i * 86400000).toLocaleDateString()
    const operators = ['张三', '李四', '王五', '赵六', '钱七']
    const operations = ['档案查询', '档案借阅', '档案归还', '档案下载', '档案打印']
    const statuses = ['成功', '失败', '进行中']

    return {
      date,
      operator: operators[Math.floor(Math.random() * operators.length)],
      operation: operations[Math.floor(Math.random() * operations.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)]
    }
  })

  return {
    statusDistributionData,
    operationRecordsData
  }
}

// 状态分布数据
const statusDistributionData = ref([])
// 操作记录数据
const operationRecordsData = ref([])

// 加载数据
const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    // 模拟API请求延迟
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 生成模拟数据
    const mockData = generateMockData()
    statusDistributionData.value = mockData.statusDistributionData
    operationRecordsData.value = mockData.operationRecordsData

    // 如果是操作详情，初始化趋势图
    if (props.detailType === 'action') {
      await nextTick()
      initTrendChart()
    }

  } catch (err) {
    error.value = '数据加载失败，请稍后重试'
    console.error('DetailDialog loadData error:', err)
  } finally {
    loading.value = false
  }
}

// 初始化趋势图
const initTrendChart = () => {
  if (!trendChartRef.value) return

  // 销毁已有实例
  if (trendChartInstance) {
    trendChartInstance.dispose()
  }

  // 创建新实例
  trendChartInstance = echarts.init(trendChartRef.value)

  // 生成模拟趋势数据
  const trendData = Array.from({ length: 12 }, (_, i) => {
    return {
      month: `${i + 1}月`,
      count: Math.floor(Math.random() * 3000) + 500
    }
  })

  // 设置图表配置
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      borderColor: 'rgba(255, 255, 255, 0.2)',
      textStyle: {
        color: '#fff'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: trendData.map(item => item.month),
      axisLabel: {
        color: 'rgba(255, 255, 255, 0.7)'
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: 'rgba(255, 255, 255, 0.7)'
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.05)'
        }
      }
    },
    series: [
      {
        name: '操作次数',
        type: 'line',
        smooth: true,
        data: trendData.map(item => item.count),
        lineStyle: {
          color: '#91cc75',
          width: 2
        },
        itemStyle: {
          color: '#91cc75'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0, color: 'rgba(145, 204, 117, 0.3)'
            }, {
              offset: 1, color: 'rgba(145, 204, 117, 0.05)'
            }]
          }
        }
      }
    ]
  }

  trendChartInstance.setOption(option)

  // 监听窗口大小变化
  const handleResize = () => {
    if (trendChartInstance) {
      trendChartInstance.resize()
    }
  }

  window.addEventListener('resize', handleResize)

  // 组件销毁时清理
  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    if (trendChartInstance) {
      trendChartInstance.dispose()
      trendChartInstance = null
    }
  })
}

// 处理关闭
const handleClose = () => {
  emit('close')
}

// 处理导出
const handleExport = () => {
  emit('export', {
    type: props.detailType,
    data: props.detailData
  })
  ElMessage.success('数据导出功能开发中')
}

// 处理查看更多
const handleViewMore = () => {
  emit('view-more', {
    type: props.detailType,
    data: props.detailData
  })
  ElMessage.info('查看更多功能开发中')
}

// 监听可见性变化
watch(
  () => props.visible,
  (newVisible) => {
    if (newVisible) {
      loadData()
    } else {
      // 清理数据
      statusDistributionData.value = []
      operationRecordsData.value = []
      if (trendChartInstance) {
        trendChartInstance.dispose()
        trendChartInstance = null
      }
    }
  }
)

// 监听详情数据变化
watch(
  () => props.detailData,
  (newData) => {
    if (props.visible && newData) {
      loadData()
    }
  },
  { deep: true }
)

onMounted(() => {
  if (props.visible) {
    loadData()
  }
})

onUnmounted(() => {
  if (trendChartInstance) {
    trendChartInstance.dispose()
    trendChartInstance = null
  }
})
</script>

<style scoped>
.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.loading-icon,
.error-icon {
  margin-bottom: 16px;
}

.loading-text,
.error-text {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 16px;
}

.dialog-content {
  max-height: 600px;
  overflow-y: auto;
}

/* 详情头部 */
.detail-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 24px;
}

.detail-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  background: rgba(84, 112, 198, 0.1);
  border-radius: 50%;
  border: 2px solid rgba(84, 112, 198, 0.3);
}

.detail-title h3 {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 8px 0;
}

.detail-subtitle {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
}

/* 统计卡片 */
.detail-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
}

.stat-card-title {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 8px;
}

.stat-card-value {
  font-size: 24px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

.stat-card-value.highlight {
  color: #91cc75;
}

/* 区域标题 */
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

/* 详情表格 */
.detail-table-section {
  margin-bottom: 24px;
}

.detail-table {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 8px;
  overflow: hidden;
}

.detail-table :deep(.el-table__header) {
  background: rgba(255, 255, 255, 0.05);
}

.detail-table :deep(.el-table__header-wrapper) {
  background: rgba(255, 255, 255, 0.05);
}

.detail-table :deep(.el-table__header tr th) {
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
  font-weight: 600;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.detail-table :deep(.el-table__body tr) {
  background: rgba(255, 255, 255, 0.02);
  transition: background 0.3s ease;
}

.detail-table :deep(.el-table__body tr:hover) {
  background: rgba(255, 255, 255, 0.05);
}

.detail-table :deep(.el-table__body tr td) {
  color: rgba(255, 255, 255, 0.8);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

/* 表格单元格样式 */
.status-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-badge {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.number-text {
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

.percentage-text {
  color: #91cc75;
  font-weight: 500;
}

.date-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.operator-text {
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
}

.operation-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

/* 趋势图 */
.detail-chart-section {
  margin-bottom: 24px;
}

.trend-chart {
  width: 100%;
  height: 250px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 8px;
  padding: 8px;
}

/* 对话框底部 */
.dialog-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

/* 滚动条样式 */
.dialog-content::-webkit-scrollbar {
  width: 6px;
}

.dialog-content::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
}

.dialog-content::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.dialog-content::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .detail-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .detail-icon {
    width: 50px;
    height: 50px;
  }

  .detail-stats {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .stat-card {
    padding: 16px;
  }

  .stat-card-value {
    font-size: 20px;
  }

  .trend-chart {
    height: 200px;
  }

  .dialog-footer {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
