<template>
  <ChartContainer
    :title="title"
    :height="height"
    :options="chartOptions"
    @chart-click="handleChartClick"
  >
    <template #legend>
      <div class="legend-controls">
        <div class="metric-selector">
          <el-select
            v-model="selectedMetric"
            @change="handleMetricChange"
            placeholder="选择指标"
            size="small"
            class="metric-select"
          >
            <el-option
              v-for="metric in metrics"
              :key="metric.key"
              :label="metric.name"
              :value="metric.key"
            ></el-option>
          </el-select>
        </div>
        <div class="heatmap-legend" ref="legendRef"></div>
      </div>
    </template>
  </ChartContainer>
</template>

<script setup>
import { computed, ref, watch, onMounted, nextTick } from 'vue'
import ChartContainer from './ChartContainer.vue'
import * as echarts from 'echarts'

const props = defineProps({
  title: {
    type: String,
    default: '区域档案分布热力图'
  },
  data: {
    type: Array,
    default: () => []
  },
  height: {
    type: [String, Number],
    default: '450px'
  },
  showDataLabels: {
    type: Boolean,
    default: true
  },
  showHeatmapLegend: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['region-click', 'metric-change'])

const regionData = ref(props.data)

// 可选择的指标
const metrics = [
  { key: 'totalRecords', name: '总档案数', unit: '件', color: ['#e0f7fa', '#0097a7'] },
  { key: 'digitizationRate', name: '数字化率', unit: '%', color: ['#f3e5f5', '#7b1fa2'] },
  { key: 'accessCount', name: '访问量', unit: '次', color: ['#e8f5e9', '#2e7d32'] }
]

const selectedMetric = ref('totalRecords')
const legendRef = ref(null)
let heatmapLegend = null

// 监听数据变化
watch(
  () => props.data,
  (newData) => {
    regionData.value = newData
  },
  { deep: true }
)

// 处理指标变化
const handleMetricChange = (value) => {
  emit('metric-change', value)
  // 重新渲染图例
  nextTick(() => {
    updateHeatmapLegend()
  })
}

// 计算图表配置
const chartOptions = computed(() => {
  const currentMetric = metrics.find(m => m.key === selectedMetric.value)

  // 处理地图数据，将区域数据转换为热力图点
  const geoData = regionData.value.map(item => {
    const value = item[selectedMetric.value]

    return {
      name: item.name,
      value: [item.coordinates[0], item.coordinates[1], value],
      totalRecords: item.totalRecords,
      digitizationRate: item.digitizationRate,
      accessCount: item.accessCount
    }
  })

  // 计算最大值和最小值，用于颜色映射
  const values = geoData.map(item => item.value[2])
  const maxValue = Math.max(...values)
  const minValue = Math.min(...values)

  return {
    tooltip: {
      trigger: 'item',
      formatter: (params) => {
        const data = params.data
        if (!data) return ''

        return `
          <div style="padding: 12px; min-width: 200px; max-width: 300px;">
            <div style="font-weight: 600; font-size: 16px; margin-bottom: 8px; color: #fff;">${data.name}</div>
            <div style="border-top: 1px solid rgba(255, 255, 255, 0.2); padding-top: 8px; margin-bottom: 8px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                <span style="color: rgba(255, 255, 255, 0.7);">总档案数：</span>
                <span style="font-weight: 500; color: #fff;">${data.totalRecords.toLocaleString()}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                <span style="color: rgba(255, 255, 255, 0.7);">数字化率：</span>
                <span style="font-weight: 500; color: #fff;">${data.digitizationRate}%</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: rgba(255, 255, 255, 0.7);">访问量：</span>
                <span style="font-weight: 500; color: #fff;">${data.accessCount.toLocaleString()}</span>
              </div>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, 0.2);">
              <span style="color: rgba(255, 255, 255, 0.9); font-weight: 500;">${currentMetric.name}：</span>
              <span style="font-weight: 600; font-size: 18px; color: ${currentMetric.color[1]};">
                ${data.value[2].toLocaleString()} ${currentMetric.unit}
              </span>
            </div>
          </div>
        `
      },
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: 'rgba(255, 255, 255, 0.3)',
      textStyle: {
        color: '#fff'
      },
      extraCssText: 'box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4); border-radius: 8px;'
    },
    xAxis: {
      type: 'category',
      data: geoData.map(item => item.name),
      axisLine: {
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.3)'
        }
      },
      axisLabel: {
        rotate: 45,
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 10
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
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.1)',
          type: 'dashed'
        }
      }
    },
    series: [
      {
        name: currentMetric.name,
        type: 'bar',
        data: geoData.map(item => {
          // 根据数值大小调整颜色
          const ratio = (item.value[2] - minValue) / (maxValue - minValue);
          const r = Math.round(84 + (238 - 84) * ratio);
          const g = Math.round(112 + (102 - 112) * ratio);
          const b = Math.round(198 + (102 - 198) * ratio);
          const color = `rgb(${r}, ${g}, ${b})`;

          return {
            value: item.value[2],
            name: item.name,
            itemStyle: {
              color: color,
              borderRadius: [4, 4, 0, 0]
            }
          };
        }),
        barWidth: '60%',
        label: {
          show: props.showDataLabels,
          position: 'top',
          color: 'rgba(255, 255, 255, 0.8)',
          fontSize: 10,
          formatter: '{c}'
        }
      }
    ]
  }
})

// 生成热力图图例
const updateHeatmapLegend = () => {
  if (!legendRef.value || !props.showHeatmapLegend) return

  const currentMetric = metrics.find(m => m.key === selectedMetric.value)
  const values = regionData.value.map(item => item[selectedMetric.value])
  const maxValue = Math.max(...values)
  const minValue = Math.min(...values)

  // 创建颜色渐变
  const canvas = document.createElement('canvas')
  canvas.width = 200
  canvas.height = 20

  const ctx = canvas.getContext('2d')
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0)

  // 添加颜色停止点
  gradient.addColorStop(0, currentMetric.color[0])
  gradient.addColorStop(1, currentMetric.color[1])

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // 创建图例 HTML
  const legendHTML = `
    <div style="display: flex; align-items: center; gap: 12px;">
      <img src="${canvas.toDataURL()}" alt="heatmap legend" style="width: 200px; height: 20px; border-radius: 4px;">
      <div style="display: flex; gap: 60px; font-size: 12px; color: rgba(255, 255, 255, 0.7);">
        <span>低：${minValue.toLocaleString()}</span>
        <span>高：${maxValue.toLocaleString()}</span>
      </div>
    </div>
  `

  legendRef.value.innerHTML = legendHTML
}

// 处理图表点击事件
const handleChartClick = (params) => {
  if (params.data) {
    const region = regionData.value.find(r => r.name === params.data.name)
    if (region) {
      emit('region-click', {
        region: region,
        metric: selectedMetric.value,
        value: params.data.value[2]
      })
    }
  }
}

onMounted(() => {
  // 确保地图已经加载
  nextTick(() => {
    updateHeatmapLegend()
  })
})

// 监听数据变化，更新图例
watch(
  [() => regionData.value, () => selectedMetric.value],
  () => {
    nextTick(() => {
      updateHeatmapLegend()
    })
  },
  { deep: true }
)
</script>

<style scoped>
.legend-controls {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.metric-selector {
  flex: 1;
  min-width: 200px;
  max-width: 300px;
}

.metric-select {
  width: 100%;
}

:deep(.el-select) {
  width: 100%;
}

:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-input__inner) {
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-select-dropdown) {
  background: rgba(0, 0, 0, 0.8);
  border-color: rgba(255, 255, 255, 0.2);
}

:deep(.el-select-dropdown__item) {
  color: rgba(255, 255, 255, 0.7);
}

:deep(.el-select-dropdown__item:hover) {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-select-dropdown__item.selected) {
  background: rgba(84, 112, 198, 0.3);
  color: rgba(255, 255, 255, 0.9);
}

.heatmap-legend {
  flex: 2;
  min-width: 350px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .legend-controls {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .metric-selector {
    width: 100%;
    max-width: none;
  }

  .heatmap-legend {
    width: 100%;
    max-width: none;
    justify-content: flex-start;
  }
}

@media (max-width: 768px) {
  .heatmap-legend {
    min-width: auto;
  }

  .heatmap-legend img {
    width: 150px !important;
  }

  .heatmap-legend div {
    gap: 30px !important;
  }
}
</style>