<template>
  <ChartContainer
    :title="title"
    :height="height"
    :options="chartOptions"
    @chart-click="handleChartClick"
  >
    <template #legend>
      <div class="legend-container">
        <div
          v-for="(item, index) in topData"
          :key="index"
          class="legend-item"
          :style="{ borderLeftColor: item.color }"
          @click="handleLegendClick(item)"
        >
          <div class="legend-rank">{{ index + 1 }}</div>
          <div class="legend-content">
            <div class="legend-name">{{ item.name }}</div>
            <div class="legend-value">{{ item.count.toLocaleString() }} ({{ item.percentage }}%)</div>
          </div>
        </div>
      </div>
    </template>
    <template #toolbar>
      <div class="toolbar-controls">
        <el-radio-group v-model="chartType" size="small">
          <el-radio-button label="operation" style="color: rgba(255, 255, 255, 0.7);">
            操作类型
          </el-radio-button>
          <el-radio-button label="department" style="color: rgba(255, 255, 255, 0.7);">
            部门排行
          </el-radio-button>
          <el-radio-button label="user" style="color: rgba(255, 255, 255, 0.7);">
            人员排行
          </el-radio-button>
        </el-radio-group>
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
    default: '操作行为TOP统计'
  },
  data: {
    type: Object,
    default: () => ({
      operation: [],
      department: [],
      user: []
    })
  },
  height: {
    type: [String, Number],
    default: '400px'
  },
  topN: {
    type: Number,
    default: 10
  }
})

const emit = defineEmits(['item-click', 'type-change'])

const chartType = ref('operation')

// 生成颜色的函数
const generateColors = (count) => {
  const baseColors = [
    '#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de',
    '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc', '#515a6e'
  ]
  return Array.from({ length: count }, (_, i) => baseColors[i % baseColors.length])
}

// 当前类型的TOP数据
const topData = computed(() => {
  const data = props.data[chartType.value] || []
  const colors = generateColors(data.length)

  // 添加颜色并限制TOP N
  return data.slice(0, props.topN).map((item, index) => ({
    ...item,
    color: colors[index]
  }))
})

// 图表配置
const chartOptions = computed(() => {
  const dataNames = topData.value.map(item => item.name)
  const dataValues = topData.value.map(item => item.count)
  const dataColors = topData.value.map(item => item.color)

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: (params) => {
        const item = topData.value.find(i => i.name === params[0].axisValue)

        if (!item) return ''

        let result = `<div style="padding: 8px; min-width: 150px;">`
        result += `<div style="font-weight: 600; margin-bottom: 6px;">${item.name}</div>`

        result += `
          <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
            <span>操作次数:</span>
            <span style="font-weight: 500; color: ${item.color};">${item.count.toLocaleString()}</span>
          </div>
        `

        result += `
          <div style="display: flex; justify-content: space-between;">
            <span>占比:</span>
            <span style="font-weight: 500;">${item.percentage}%</span>
          </div>
        `

        result += `</div>`
        return result
      }
    },
    legend: {
      show: false // 自定义图例
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        color: 'rgba(255, 255, 255, 0.7)',
        formatter: '{value}'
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
    yAxis: {
      type: 'category',
      data: dataNames,
      axisLabel: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 12
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      },
      splitLine: {
        show: false
      }
    },
    series: [
      {
        name: '操作次数',
        type: 'bar',
        barWidth: '60%',
        itemStyle: {
          color: (params) => {
            return dataColors[params.dataIndex]
          },
          borderRadius: [4, 0, 0, 4]
        },
        emphasis: {
          itemStyle: {
            opacity: 0.8
          }
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}',
          color: 'rgba(255, 255, 255, 0.8)',
          fontSize: 11,
          fontWeight: 500
        },
        data: dataValues
      }
    ]
  }
})

// 处理图表点击事件
const handleChartClick = (params) => {
  if (params.data) {
    const item = topData.value.find(i => i.name === params.name)

    if (item) {
      emit('item-click', {
        ...item,
        type: chartType.value
      })
    }
  }
}

// 处理图例点击事件
const handleLegendClick = (item) => {
  emit('item-click', {
    ...item,
    type: chartType.value
  })
}

// 监听图表类型变化
watch(
  chartType,
  (newType) => {
    console.log('Chart type changed:', newType)
    emit('type-change', newType)
  }
)
</script>

<style scoped>
.legend-container {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  max-height: 200px;
  overflow-y: auto;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.05);
  border-left: 3px solid transparent;
  user-select: none;
}

.legend-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateX(3px);
}

.legend-rank {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
  font-size: 11px;
  font-weight: 600;
}

.legend-content {
  flex: 1;
  min-width: 0;
}

.legend-name {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.legend-value {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
}

.toolbar-controls {
  padding: 8px;
}

.toolbar-controls .el-radio-group {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
  padding: 2px;
}

.toolbar-controls .el-radio-button__inner {
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  padding: 6px 15px;
  border-radius: 4px;
}

.toolbar-controls .el-radio-button__inner:hover {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.9);
}

.toolbar-controls .el-radio-button.is-active .el-radio-button__inner {
  background: rgba(145, 204, 117, 0.2);
  color: rgba(145, 204, 117, 0.9);
  box-shadow: none;
}

/* 滚动条样式 */
.legend-container::-webkit-scrollbar {
  width: 4px;
}

.legend-container::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
}

.legend-container::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
}

.legend-container::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}
</style>
