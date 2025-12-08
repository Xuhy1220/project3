<template>
  <ChartContainer
    :title="title"
    :height="height"
    :options="chartOptions"
    @chart-click="handleChartClick"
  >
    <template #legend>
      <div
        v-for="(item, index) in categoryData"
        :key="index"
        class="legend-item"
        @click="handleLegendClick(item)"
      >
        <div
          class="legend-color"
          :style="{ backgroundColor: item.color }"
        ></div>
        <span class="legend-name">{{ item.name }}</span>
        <span class="legend-value">{{ item.percentage }}%</span>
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
    default: '档案分类占比'
  },
  data: {
    type: Array,
    default: () => []
  },
  height: {
    type: [String, Number],
    default: '350px'
  },
  showPercentage: {
    type: Boolean,
    default: true
  },
  showTotal: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['item-click', 'legend-click'])

const categoryData = ref(props.data)

// 监听数据变化
watch(
  () => props.data,
  (newData) => {
    categoryData.value = newData
  },
  { deep: true }
)

// 计算总数量
const totalCount = computed(() => {
  return categoryData.value.reduce((sum, item) => sum + item.count, 0)
})

// 图表配置
const chartOptions = computed(() => {
  const seriesData = categoryData.value.map(item => ({
    value: item.count,
    name: item.name,
    itemStyle: {
      color: item.color,
      borderWidth: 2,
      borderColor: 'rgba(255, 255, 255, 0.2)'
    }
  }))

  return {
    tooltip: {
      trigger: 'item',
      formatter: (params) => {
        const item = categoryData.value.find(i => i.name === params.name)
        if (!item) return ''

        return `
          <div style="padding: 8px; min-width: 120px;">
            <div style="font-weight: 600; margin-bottom: 4px;">${params.name}</div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
              <span>数量：</span>
              <span style="font-weight: 500;">${params.value.toLocaleString()}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>占比：</span>
              <span style="font-weight: 500; color: ${item.color};">${item.percentage}%</span>
            </div>
          </div>
        `
      }
    },
    series: [
      {
        name: '档案分类',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '55%'],
        data: seriesData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          show: props.showPercentage,
          formatter: (params) => {
            const item = categoryData.value.find(i => i.name === params.name)
            return item ? `${item.percentage}%` : ''
          },
          color: '#fff',
          fontSize: 12,
          fontWeight: 500
        },
        labelLine: {
          show: true,
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.3)'
          }
        },
        // 饼图中心的总计显示
        ...(props.showTotal && totalCount.value > 0
          ? {
              title: {
                text: `总计\n${totalCount.value.toLocaleString()}`,
                left: '50%',
                top: '50%',
                textAlign: 'center',
                textStyle: {
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#fff',
                  lineHeight: 1.5
                }
              }
            }
          : {})
      }
    ]
  }
})

// 处理图表点击事件
const handleChartClick = (params) => {
  if (params.data) {
    const item = categoryData.value.find(i => i.name === params.name)
    if (item) {
      emit('item-click', item)
    }
  }
}

// 处理图例点击事件
const handleLegendClick = (item) => {
  emit('legend-click', item)
}
</script>

<style scoped>
.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  user-select: none;
}

.legend-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateX(2px);
  color: rgba(255, 255, 255, 0.9);
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.legend-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.legend-value {
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .legend-item {
    font-size: 11px;
    padding: 3px 6px;
    gap: 4px;
  }

  .legend-color {
    width: 10px;
    height: 10px;
  }
}
</style>