<template>
  <ChartContainer
    :title="title"
    :height="height"
    :options="chartOptions"
    @chart-click="handleChartClick"
  >
    <template #legend>
      <div class="legend-controls">
        <el-checkbox-group v-model="selectedMetrics" class="metric-checkboxes">
          <el-checkbox
            v-for="metric in metrics"
            :key="metric.key"
            :label="metric.key"
            class="metric-checkbox"
          >
            <span :style="{ color: metric.color }">{{ metric.name }}</span>
          </el-checkbox>
        </el-checkbox-group>
      </div>
    </template>
  </ChartContainer>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import ChartContainer from './ChartContainer.vue'

const props = defineProps({
  title: {
    type: String,
    default: '年度趋势分析'
  },
  data: {
    type: Array,
    default: () => []
  },
  height: {
    type: [String, Number],
    default: '350px'
  },
  showAverage: {
    type: Boolean,
    default: false
  },
  showDataPoints: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['data-click'])

const trendData = ref(props.data)

// 可选择的指标
const metrics = [
  { key: 'totalRecords', name: '总档案数', color: '#5470c6', unit: '件' },
  { key: 'digitizedRecords', name: '数字化档案', color: '#91cc75', unit: '件' },
  { key: 'accessCount', name: '访问量', color: '#fac858', unit: '次' }
]

const selectedMetrics = ref(['totalRecords', 'digitizedRecords', 'accessCount'])

// 监听数据变化
watch(
  () => props.data,
  (newData) => {
    trendData.value = newData
  },
  { deep: true }
)

// 计算图表配置
const chartOptions = computed(() => {
  const years = trendData.value.map(item => item.year)

  // 构建系列数据
  const series = selectedMetrics.value.map(metricKey => {
    const metric = metrics.find(m => m.key === metricKey)
    const data = trendData.value.map(item => item[metricKey])

    // 计算平均值（如果需要）
    let averageLine = null
    if (props.showAverage && data.length > 0) {
      const average = data.reduce((sum, val) => sum + val, 0) / data.length
      averageLine = {
        name: `${metric.name}平均值`,
        type: 'line',
        data: new Array(data.length).fill(average),
        lineStyle: {
          type: 'dashed',
          color: metric.color,
          opacity: 0.6
        },
        symbol: 'none',
        tooltip: {
          formatter: () => `${metric.name}平均值: ${average.toLocaleString()}`
        }
      }
    }

    return {
      name: metric.name,
      type: 'line',
      smooth: true,
      symbol: props.showDataPoints ? 'circle' : 'none',
      symbolSize: 8,
      lineStyle: {
        width: 3,
        color: metric.color
      },
      itemStyle: {
        color: metric.color,
        borderWidth: 2,
        borderColor: '#fff'
      },
      emphasis: {
        itemStyle: {
          borderWidth: 3,
          borderColor: '#fff',
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowOffsetY: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      data: data,
      tooltip: {
        valueFormatter: (value) => `${value.toLocaleString()} ${metric.unit}`
      }
    }
  })

  // 添加平均值线（如果需要）
  if (props.showAverage) {
    selectedMetrics.value.forEach(metricKey => {
      const metric = metrics.find(m => m.key === metricKey)
      const data = trendData.value.map(item => item[metricKey])
      if (data.length > 0) {
        const average = data.reduce((sum, val) => sum + val, 0) / data.length
        series.push({
          name: `${metric.name}平均值`,
          type: 'line',
          data: new Array(data.length).fill(average),
          lineStyle: {
            type: 'dashed',
            color: metric.color,
            opacity: 0.6
          },
          symbol: 'none',
          tooltip: {
            formatter: () => `${metric.name}平均值: ${average.toLocaleString()}`
          }
        })
      }
    })
  }

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: 'rgba(0, 0, 0, 0.7)'
        }
      },
      formatter: (params) => {
        let result = `<div style="padding: 8px; min-width: 200px;">
          <div style="font-weight: 600; margin-bottom: 6px;">${params[0].axisValue}年</div>`

        params.forEach(param => {
          const metric = metrics.find(m => m.key === param.seriesName) || { unit: '' }
          result += `
            <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
              <span style="display: inline-block; width: 12px; height: 12px; border-radius: 2px; background: ${param.color}; margin-right: 8px;"></span>
              <span>${param.seriesName}</span>
              <span style="font-weight: 500;">${param.value.toLocaleString()} ${metric.unit}</span>
            </div>`
        })

        result += '</div>'
        return result
      }
    },
    xAxis: {
      type: 'category',
      data: years,
      axisLine: {
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.3)'
        }
      },
      axisLabel: {
        color: 'rgba(255, 255, 255, 0.7)',
        formatter: '{value}年'
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.1)',
          type: 'dashed'
        }
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.3)'
        }
      },
      axisLabel: {
        color: 'rgba(255, 255, 255, 0.7)',
        formatter: '{value}'
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.1)',
          type: 'dashed'
        }
      }
    },
    series: series
  }
})

// 处理图表点击事件
const handleChartClick = (params) => {
  if (params.data) {
    const yearData = trendData.value.find(item => item.year === params.axisValue)
    if (yearData) {
      emit('data-click', {
        year: params.axisValue,
        metric: params.seriesName,
        value: params.value,
        fullData: yearData
      })
    }
  }
}
</script>

<style scoped>
.legend-controls {
  width: 100%;
}

.metric-checkboxes {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.metric-checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  border: 1px solid transparent;
}

.metric-checkbox:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.metric-checkbox.is-checked {
  background: rgba(84, 112, 198, 0.2);
  border-color: rgba(84, 112, 198, 0.4);
  color: rgba(255, 255, 255, 0.9);
}

/* 隐藏Element Plus默认的checkbox样式 */
:deep(.el-checkbox__input) {
  display: none;
}

:deep(.el-checkbox__label) {
  margin: 0;
  cursor: pointer;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .metric-checkboxes {
    gap: 12px;
  }

  .metric-checkbox {
    font-size: 12px;
    padding: 5px 10px;
    gap: 4px;
  }
}
</style>