<template>
  <div class="chart-container">
    <div v-if="title" class="chart-header">
      <h3 class="chart-title">{{ title }}</h3>
      <div v-if="showLegend !== false" class="chart-legend">
        <!-- 图例内容将由子组件提供 -->
        <slot name="legend"></slot>
      </div>
    </div>

    <!-- 工具栏插槽 -->
    <div v-if="$slots.toolbar" class="chart-toolbar">
      <slot name="toolbar"></slot>
    </div>

    <div
      ref="chartRef"
      class="chart-body"
      :style="{ height: height || '300px' }"
    ></div>

    <div v-if="subtitle" class="chart-footer">
      {{ subtitle }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  },
  height: {
    type: [String, Number],
    default: '300px'
  },
  showLegend: {
    type: Boolean,
    default: true
  },
  options: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['chart-click', 'chart-ready'])

const chartRef = ref(null)
let chartInstance = null

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return

  // 销毁已有实例
  if (chartInstance) {
    chartInstance.dispose()
  }

  // 创建新实例
  chartInstance = echarts.init(chartRef.value)

  // 设置事件监听
  chartInstance.on('click', (params) => {
    emit('chart-click', params)
  })

  // 监听窗口大小变化，自动调整图表
  const handleResize = () => {
    if (chartInstance && !chartInstance.isDisposed()) {
      // 使用 nextTick 确保在 DOM 更新完成后调用 resize
      nextTick(() => {
        chartInstance.resize()
      })
    }
  }

  window.addEventListener('resize', handleResize)

  // 在组件销毁前移除事件监听
  onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
    if (chartInstance) {
      chartInstance.dispose()
      chartInstance = null
    }
  })

  emit('chart-ready', chartInstance)
}

// 更新图表配置
const updateChart = (options) => {
  if (!chartInstance) return

  // 合并默认配置和用户配置
  const defaultOptions = {
    backgroundColor: 'transparent',
    textStyle: {
      color: 'rgba(255, 255, 255, 0.8)'
    },
    tooltip: {
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      borderColor: 'rgba(255, 255, 255, 0.2)',
      textStyle: {
        color: '#fff'
      }
    },
    legend: {
      textStyle: {
        color: 'rgba(255, 255, 255, 0.7)'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    }
  }

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    tooltip: {
      ...defaultOptions.tooltip,
      ...options.tooltip
    },
    legend: {
      ...defaultOptions.legend,
      ...options.legend
    },
    grid: {
      ...defaultOptions.grid,
      ...options.grid
    }
  }

  chartInstance.setOption(mergedOptions, true)
}

// 监听 options 变化，自动更新图表
watch(
  () => props.options,
  (newOptions) => {
    updateChart(newOptions)
  },
  { deep: true }
)

onMounted(() => {
  initChart()

  // 如果有初始 options，设置图表
  if (props.options && Object.keys(props.options).length > 0) {
    updateChart(props.options)
  }
})

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})

// 对外暴露方法
defineExpose({
  updateChart,
  getInstance: () => chartInstance,
  resize: () => chartInstance && chartInstance.resize()
})
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px 0;
  margin-bottom: 12px;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin: 0;
}

.chart-legend {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  align-items: center;
}

.chart-toolbar {
  padding: 0 20px 12px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.chart-body {
  flex: 1;
  width: 100%;
  min-height: 200px;
  position: relative;
}

.chart-footer {
  padding: 12px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chart-container {
    padding: 8px;
  }

  .chart-header {
    padding: 12px 16px 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .chart-title {
    font-size: 14px;
  }

  .chart-legend {
    gap: 12px;
  }

  .chart-footer {
    padding: 8px 16px;
    font-size: 11px;
  }
}
</style>