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
          v-for="status in statusList"
          :key="status.name"
          class="legend-item"
          @mouseenter="handleLegendHover(status.name, true)"
          @mouseleave="handleLegendHover(status.name, false)"
        >
          <div
            class="legend-color"
            :style="{ backgroundColor: status.color }"
          ></div>
          <span class="legend-name">{{ status.name }}</span>
        </div>
      </div>
    </template>
    <template #toolbar>
      <div class="toolbar-controls">
        <el-button
          type="text"
          size="small"
          :class="{ active: filterType === 'all' }"
          @click="filterType = 'all'"
        >
          全部档案
        </el-button>
        <el-button
          type="text"
          size="small"
          :class="{ active: filterType === 'document' }"
          @click="filterType = 'document'"
        >
          文书档案
        </el-button>
        <el-button
          type="text"
          size="small"
          :class="{ active: filterType === 'technical' }"
          @click="filterType = 'technical'"
        >
          科技档案
        </el-button>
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
    default: '档案生命周期状态监控'
  },
  data: {
    type: Array,
    default: () => []
  },
  height: {
    type: [String, Number],
    default: '400px'
  }
})

const emit = defineEmits(['item-click', 'status-filter'])

const filterType = ref('all')

// 状态列表
const statusList = [
  { name: '待归档', color: '#ee6666' },
  { name: '在库', color: '#91cc75' },
  { name: '借阅中', color: '#fac858' },
  { name: '超期未还', color: '#ff6b6b' },
  { name: '已销毁', color: '#737373' }
]

// 过滤后的数据
const filteredData = computed(() => {
  if (filterType.value === 'all') {
    return props.data
  }

  const categoryMap = {
    'document': '文书档案',
    'technical': '科技档案'
  }

  return props.data.filter(item => item.category === categoryMap[filterType.value])
})

// 图表配置
const chartOptions = computed(() => {
  const categoryNames = filteredData.value.map(item => item.category)
  const series = statusList.map(status => ({
    name: status.name,
    type: 'bar',
    stack: 'total',
    barWidth: '60%',
    itemStyle: {
      color: status.color,
      borderRadius: [0, 4, 4, 0]
    },
    emphasis: {
      itemStyle: {
        opacity: 0.8
      }
    },
    data: filteredData.value.map(item => item.statuses[status.name] || 0)
  }))

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: (params) => {
        const category = params[0].axisValue
        const categoryData = filteredData.value.find(item => item.category === category)

        if (!categoryData) return ''

        let result = `<div style="padding: 8px; min-width: 200px;">`
        result += `<div style="font-weight: 600; margin-bottom: 6px;">${category}</div>`

        params.forEach(param => {
          const value = param.value
          const percentage = ((value / categoryData.total) * 100).toFixed(2)

          result += `
            <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
              <span style="display: flex; align-items: center; gap: 6px;">
                <span style="display: inline-block; width: 10px; height: 10px; background-color: ${param.color}; border-radius: 2px;"></span>
                ${param.seriesName}:
              </span>
              <span style="font-weight: 500;">${value.toLocaleString()} (${percentage}%)</span>
            </div>
          `
        })

        result += `
          <div style="margin-top: 4px; padding-top: 4px; border-top: 1px solid rgba(255, 255, 255, 0.2);">
            <div style="display: flex; justify-content: space-between;">
              <span>总计:</span>
              <span style="font-weight: 600;">${categoryData.total.toLocaleString()}</span>
            </div>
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
      data: categoryNames,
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
    series: series
  }
})

// 处理图表点击事件
const handleChartClick = (params) => {
  if (params.data) {
    const category = params.name
    const categoryData = filteredData.value.find(item => item.category === category)

    if (categoryData) {
      emit('item-click', {
        category: categoryData.category,
        status: params.seriesName,
        count: params.value,
        total: categoryData.total,
        data: categoryData
      })
    }
  }
}

// 处理图例悬停事件
const handleLegendHover = (statusName, isHovering) => {
  // 这里可以添加悬停效果逻辑
  emit('status-filter', { status: statusName, active: isHovering })
}

// 监听筛选类型变化
watch(
  filterType,
  (newType) => {
    console.log('Filter type changed:', newType)
  }
)
</script>

<style scoped>
.legend-container {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 8px;
  max-height: 80px;
  overflow-y: auto;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  background: rgba(255, 255, 255, 0.05);
  user-select: none;
}

.legend-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-1px);
  color: rgba(255, 255, 255, 0.9);
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.legend-name {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

.toolbar-controls {
  display: flex;
  gap: 8px;
  padding: 8px;
}

.toolbar-controls .el-button {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  padding: 5px 12px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.toolbar-controls .el-button:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
}

.toolbar-controls .el-button.active {
  background: rgba(145, 204, 117, 0.2);
  border-color: rgba(145, 204, 117, 0.3);
  color: rgba(145, 204, 117, 0.9);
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
