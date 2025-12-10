<template>
  <div class="app-container" :class="{ 'fullscreen-mode': isFullscreen }">
    <header class="app-header" v-if="!isFullscreen || !fullscreenConfig.hideNavigationInFullscreen">
      <h1>档案数据可视化大屏系统</h1>
      <div class="header-controls">
        <SystemControls
          @refresh="handleDataRefresh"
          @auto-refresh-change="handleAutoRefreshChange"
          @view-mode-change="handleViewModeChange"
          @fullscreen-toggle="handleFullscreenToggle"
          @export="handleDataExport"
          @settings="handleSystemSettings"
        />
      </div> 
    </header>

    <main class="app-main" :style="{ padding: isFullscreen ? '10px' : '20px 40px' }">
      <div class="filter-section" v-if="!isFullscreen || !fullscreenConfig.hideToolbarInFullscreen">
        <FilterControls
          ref="filterControlsRef"
          @search="handleFilterSearch"
          @reset="handleFilterReset"
        />
      </div>

      <div class="metrics-section" :class="{ 'metrics-compact': viewMode === 'simple' }">
        <MetricCard
          title="总档案数"
          :value="metricsData.totalRecords"
          icon="Document"
          color="#5470c6"
          :percentage="metricsData.yearlyGrowthRate"
          subtitle="较去年增长"
          format="number"
        />
        <MetricCard
          title="数字化率"
          :value="metricsData.digitizationRate"
          icon="TrendCharts"
          color="#91cc75"
          subtitle="已完成数字化"
          format="percentage"
        />
        <MetricCard
          title="年度增长率"
          :value="metricsData.yearlyGrowthRate"
          icon="SortUp"
          color="#fac858"
          subtitle="档案总量增长率"
          format="percentage"
        />
        <MetricCard
          title="总访问量"
          :value="metricsData.totalAccesses"
          icon="View"
          color="#ee6666"
          subtitle="系统累计访问"
          format="number"
        />
      </div>

      <div class="charts-section" :class="{ 'charts-compact': viewMode === 'simple' }">
        <div class="chart-row">
          <div class="chart-item" :class="{ 'chart-hidden': viewMode === 'simple' }">
            <CategoryPieChart
              :data="categoryData"
              title="档案分类占比"
              height="380px"
              @item-click="handleCategoryClick"
              @legend-click="handleLegendClick"
            />
          </div>
          <div class="chart-item">
            <YearlyTrendChart
              :data="trendData"
              title="年度趋势分析"
              height="380px"
              @data-click="handleTrendDataClick"
            />
          </div>
        </div>

        <div class="chart-row">
          <div class="chart-item full-width">
            <RegionHeatMap
              :data="regionData"
              title="区域档案分布热力图"
              height="450px"
              @region-click="handleRegionClick"
              @metric-change="handleMetricChange"
            />
          </div>
        </div>

        <div class="chart-row">
          <div class="chart-item full-width">
            <TopAccessTable
              :data="topAccessData"
              title="高频访问档案排行"
              height="500px"
              :loading="topAccessLoading"
              @refresh="handleTopAccessRefresh"
              @view="handleViewRecord"
              @download="handleDownloadRecord"
              @sort="handleSortRecord"
              @export="handleExportRecord"
            />
          </div>
        </div>

        <div class="chart-row">
          <div class="chart-item">
            <LifecycleMonitor
              :data="lifecycleData"
              title="档案生命周期状态监控"
              height="450px"
              @item-click="handleLifecycleClick"
            />
          </div>
          <div class="chart-item">
            <ActionTopChart
              :data="actionTopData"
              title="操作行为TOP统计"
              height="450px"
              @item-click="handleActionTopClick"
            />
          </div>
        </div>

        <div class="chart-row">
          <div class="chart-item full-width">
            <ComplianceMonitor
              :data="complianceHeatmapData"
              :violations="complianceViolationsData"
              title="档案安全合规监控区"
              height="500px"
            />
          </div>
        </div>
      </div>
    </main>

    <footer class="app-footer" v-if="!isFullscreen || !fullscreenConfig.hideNavigationInFullscreen">
      <p>数据更新时间：{{ lastUpdateTime }}</p>
      <p v-if="hasActiveFilters && activeFilterCount > 0" class="filter-summary">
        活跃筛选条件：{{ activeFilterCount }}个
      </p>
    </footer>

    <!-- 详情对话框 -->
    <DetailDialog
      v-model:visible="detailDialogVisible"
      :detail-type="detailDialogType"
      :detail-data="detailDialogData"
      width="900px"
      @close="handleDetailDialogClose"
      @export="handleDetailDialogExport"
      @view-more="handleDetailDialogViewMore"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import MetricCard from './components/MetricCard.vue'
import CategoryPieChart from './components/CategoryPieChart.vue'
import YearlyTrendChart from './components/YearlyTrendChart.vue'
import RegionHeatMap from './components/RegionHeatMap.vue'
import TopAccessTable from './components/TopAccessTable.vue'
import LifecycleMonitor from './components/LifecycleMonitor.vue'
import ActionTopChart from './components/ActionTopChart.vue'
import ComplianceMonitor from './components/ComplianceMonitor.vue'
import DetailDialog from './components/DetailDialog.vue'
import FilterControls from './components/FilterControls.vue'
import SystemControls from './components/SystemControls.vue'
import { api } from './mock/index.js'
import { useDataFetch, useBatchDataFetch } from './hooks/useDataFetch.ts'
import { useFilterState } from './hooks/useFilterState.ts'
import { useAutoRefresh } from './hooks/useAutoRefresh.ts'
import { useFullscreen } from './hooks/useFullscreen.ts'

// 组件引用
const filterControlsRef = ref(null)

// 详情对话框状态
const detailDialogVisible = ref(false)
const detailDialogType = ref('lifecycle')
const detailDialogData = ref({})

// 视图模式
const viewMode = ref('standard')

// 全屏状态管理
const {
  isFullscreen,
  enterFullscreen,
  exitFullscreen,
  toggleFullscreen,
  setConfig: setFullscreenConfig
} = useFullscreen({
  initialConfig: {
    enableKeyboardShortcuts: true,
    hideNavigationInFullscreen: true,
    hideToolbarInFullscreen: true,
    autoAdjustLayoutInFullscreen: true
  },
  onEnterFullscreen: (element) => {
    console.log('Entered fullscreen mode for element:', element)
  },
  onExitFullscreen: (element) => {
    console.log('Exited fullscreen mode for element:', element)
  }
})

// 全屏配置
const fullscreenConfig = reactive({
  hideNavigationInFullscreen: true,
  hideToolbarInFullscreen: true
})

// 数据获取管理
const {
  results,
  fetchAll,
  refreshAll,
  getStatusByKey
} = useBatchDataFetch({
  metrics: api.getMetrics,
  categories: api.getCategories,
  trend: api.getYearlyTrend,
  regions: api.getRegions,
  topAccess: api.getTopAccess,
  lifecycle: api.getLifecycleData,
  actionTop: api.getActionTopData,
  complianceHeatmap: api.getComplianceHeatmap,
  complianceViolations: api.getComplianceViolations
}, {
  immediate: true,
  cache: true,
  refreshInterval: 0 // 初始不自动刷新，由用户设置
})

// 数据状态
const metricsData = computed(() => (results.metrics && results.metrics.data) || {})
const categoryData = computed(() => (results.categories && results.categories.data) || [])
const trendData = computed(() => (results.trend && results.trend.data) || [])
const regionData = computed(() => (results.regions && results.regions.data) || [])
const topAccessData = computed(() => (results.topAccess && results.topAccess.data) || [])
const lifecycleData = computed(() => (results.lifecycle && results.lifecycle.data) || [])
const actionTopData = computed(() => {
  const baseData = (results.actionTop && results.actionTop.data) || []
  return {
    operation: baseData,
    department: api.getActionTopData('department'),
    user: api.getActionTopData('user')
  }
})
const complianceHeatmapData = computed(() => (results.complianceHeatmap && results.complianceHeatmap.data) || {})
const complianceViolationsData = computed(() => (results.complianceViolations && results.complianceViolations.data) || [])
const topAccessLoading = computed(() => {
  const status = getStatusByKey('topAccess')
  return status && status.loading
})

// 最后更新时间
const lastUpdateTime = ref(new Date().toLocaleString())

// 自动刷新管理
const autoRefresh = useAutoRefresh({
  initialConfig: {
    enabled: false,
    interval: 60, // 1分钟
    refreshOnMount: false
  },
  refreshFn: async () => {
    await refreshAll()
    lastUpdateTime.value = new Date().toLocaleString()
    return { success: true }
  },
  onSuccess: (data) => {
    console.log('Auto refresh successful:', data)
  },
  onError: (error) => {
    console.error('Auto refresh failed:', error)
  }
})

// 筛选状态管理
const {
  state: filterState,
  setFilters,
  resetFilters,
  hasActiveFilters,
  activeFilterCount,
  getActiveFiltersSummary
} = useFilterState({
  initialState: {
    dateRange: [],
    categories: [],
    regions: [],
    digitized: null,
    accessRange: [null, null],
    keyword: ''
  },
  persistent: true,
  storageKey: 'archive_dashboard_filter_state',
  onChange: (state) => {
    console.log('Filter state changed:', state)
    // 筛选条件变化时，可以在这里根据需要重新获取数据
  }
})

// 处理数据刷新
const handleDataRefresh = async () => {
  try {
    await refreshAll()
    lastUpdateTime.value = new Date().toLocaleString()
    ElMessage.success('数据刷新成功')
  } catch (error) {
    ElMessage.error('数据刷新失败')
  }
}

// 处理自动刷新变化
const handleAutoRefreshChange = (config) => {
  autoRefresh.setConfig({
    enabled: config.enabled,
    interval: parseInt(config.interval)
  })
}

// 处理视图模式变化
const handleViewModeChange = (mode) => {
  viewMode.value = mode
  ElMessage.info(`已切换到${mode === 'standard' ? '标准' : mode === 'fullscreen' ? '全屏' : '简洁'}视图`)
}

// 处理全屏模式切换
const handleFullscreenToggle = (isFull) => {
  if (isFull) {
    enterFullscreen()
  } else {
    exitFullscreen()
  }
}

// 处理数据导出
const handleDataExport = (type) => {
  console.log('Exporting data type:', type)
  ElMessage.success(`数据导出成功，类型：${type}`)
}

// 处理系统设置
const handleSystemSettings = () => {
  console.log('Opening system settings')
  ElMessage.info('系统设置功能开发中')
}

// 处理筛选搜索
const handleFilterSearch = (formData) => {
  console.log('Applying filter:', formData)
  setFilters(formData)

  // 这里可以根据筛选条件重新获取数据
  // 目前我们使用 Mock 数据，所以暂时不需要重新获取
  ElMessage.success(`已应用筛选条件（${Object.keys(formData).filter(key => formData[key] !== '' && formData[key] !== null && !Array.isArray(formData[key]) || (Array.isArray(formData[key]) && formData[key].length > 0)).length}个）`)
}

// 处理筛选重置
const handleFilterReset = () => {
  console.log('Resetting filter')
  resetFilters()
  ElMessage.info('已重置筛选条件')
}

// 处理分类点击
const handleCategoryClick = (item) => {
  console.log('Category clicked:', item)
  ElMessage.info(`点击了分类：${item.name}（${item.count}件档案，占比${item.percentage}%）`)
}

// 处理图例点击
const handleLegendClick = (item) => {
  console.log('Legend clicked:', item)
  ElMessage.info(`点击了图例：${item.name}`)
}

// 处理趋势数据点击
const handleTrendDataClick = (data) => {
  console.log('Trend data clicked:', data)
  ElMessage.info(`点击了${data.year}年的${data.metric}数据：${data.value}`)
}

// 处理区域点击
const handleRegionClick = (data) => {
  console.log('Region clicked:', data)
  ElMessage.info(`点击了区域：${data.region.name}（${data.value}${data.metric === 'totalRecords' ? '件档案' : data.metric === 'digitizationRate' ? '%数字化率' : '次访问'}）`)
}

// 处理指标变化
const handleMetricChange = (metric) => {
  console.log('Metric changed:', metric)
  ElMessage.info(`已切换到${metric === 'totalRecords' ? '总档案数' : metric === 'digitizationRate' ? '数字化率' : '访问量'}指标`)
}

// 处理高频访问表格刷新
const handleTopAccessRefresh = async () => {
  try {
    await refreshAll()
    ElMessage.success('高频访问数据刷新成功')
  } catch (error) {
    ElMessage.error('高频访问数据刷新失败')
  }
}

// 处理查看档案
const handleViewRecord = (row) => {
  console.log('Viewing record:', row)
  ElMessage.info(`查看档案：${row.title}（${row.id}）`)
}

// 处理下载档案
const handleDownloadRecord = (row) => {
  console.log('Downloading record:', row)
  ElMessage.info(`下载档案：${row.title}（${row.id}）`)
}

// 处理档案排序
const handleSortRecord = (options) => {
  console.log('Sorting records:', options)
}

// 处理档案导出
const handleExportRecord = () => {
  console.log('Exporting records')
  ElMessage.success('档案数据导出成功')
}

// 处理生命周期数据点击
const handleLifecycleClick = (data) => {
  console.log('Lifecycle data clicked:', data)
  detailDialogType.value = 'lifecycle'
  detailDialogData.value = {
    ...data,
    total: data.total // 确保total字段存在
  }
  detailDialogVisible.value = true
}

// 处理操作行为数据点击
const handleActionTopClick = (data) => {
  console.log('Action top data clicked:', data)
  detailDialogType.value = 'action'
  detailDialogData.value = {
    ...data,
    total: data.count * Math.floor(Math.random() * 10) + 20 // 模拟总操作次数
  }
  detailDialogVisible.value = true
}

// 处理详情对话框关闭
const handleDetailDialogClose = () => {
  detailDialogVisible.value = false
  detailDialogData.value = {}
}

// 处理详情对话框导出
const handleDetailDialogExport = (data) => {
  console.log('Exporting detail data:', data)
  ElMessage.success('详情数据导出成功')
}

// 处理详情对话框查看更多
const handleDetailDialogViewMore = (data) => {
  console.log('Viewing more detail data:', data)
  ElMessage.info('查看更多详情功能开发中')
}

// 组件挂载时的处理
onMounted(() => {
  console.log('Dashboard mounted successfully')
  console.log('Initial data:', {
    metrics: metricsData.value,
    categories: categoryData.value,
    trend: trendData.value,
    regions: regionData.value,
    topAccess: topAccessData.value
  })
})

// 监听数据变化，更新最后更新时间
watch(
  [metricsData, categoryData, trendData, regionData, topAccessData],
  () => {
    lastUpdateTime.value = new Date().toLocaleString()
  },
  { deep: true }
)

// 监听全屏状态变化
watch(
  isFullscreen,
  (newIsFullscreen) => {
    console.log('Fullscreen state changed:', newIsFullscreen)
  }
)

// 监听视图模式变化
watch(
  viewMode,
  (newViewMode) => {
    console.log('View mode changed:', newViewMode)
    // 在视图模式变化后，需要重新计算布局
    nextTick(() => {
      window.dispatchEvent(new Event('resize'))
    })
  }
)
</script>

<style scoped>
.app-container {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
}

.app-container.fullscreen-mode {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.app-header {
  height: 80px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 40px;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.app-header h1 {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
}

.header-controls {
  display: flex;
  gap: 16px;
}

.app-main {
  flex: 1;
  padding: 20px 40px;
  overflow-y: auto;
  transition: all 0.3s ease;
}

.filter-section {
  margin-bottom: 20px;
  padding: 20px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.metrics-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.metrics-section.metrics-compact {
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}

.charts-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
  transition: all 0.3s ease;
}

.charts-section.charts-compact {
  gap: 12px;
}

.chart-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  transition: all 0.3s ease;
}

.charts-section.charts-compact .chart-row {
  gap: 12px;
}

.chart-item {
  padding: 20px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  min-height: 300px;
  transition: all 0.3s ease;
}

.chart-item.chart-hidden {
  display: none;
}

.charts-section.charts-compact .chart-item {
  padding: 12px;
  min-height: 250px;
}

.chart-item.full-width {
  grid-column: 1 / -1;
}

.app-footer {
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.app-footer p {
  margin: 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.filter-summary {
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

/* 滚动条样式 */
.app-main::-webkit-scrollbar {
  width: 6px;
}

.app-main::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
}

.app-main::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.app-main::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .chart-row {
    grid-template-columns: 1fr;
  }

  .chart-item.chart-hidden {
    display: block;
  }
}

@media (max-width: 768px) {
  .app-header {
    height: 70px;
    padding: 0 20px;
  }

  .app-header h1 {
    font-size: 22px;
  }

  .app-main {
    padding: 12px 20px;
  }

  .filter-section {
    padding: 12px;
    margin-bottom: 12px;
  }

  .metrics-section {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 12px;
  }

  .chart-item {
    padding: 12px;
    min-height: 250px;
  }

  .app-footer {
    height: 40px;
    flex-direction: column;
    gap: 8px;
    padding: 8px;
  }

  .app-footer p {
    font-size: 12px;
  }
}
</style>