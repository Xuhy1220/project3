<template>
  <div class="metric-card" :style="{ borderColor: color }">
    <div class="metric-header">
      <div class="metric-icon" :style="{ backgroundColor: color + '20' }">
        <component :is="icon" :style="{ color: color }" />
      </div>
      <div class="metric-title">{{ title }}</div>
    </div>

    <div class="metric-body">
      <div class="metric-value" :style="{ color: color }">
        {{ displayValue }}
      </div>
      <div v-if="percentage !== undefined && percentage !== null" class="metric-percentage">
        {{ percentage >= 0 ? '+' : '' }}{{ percentage.toFixed(1) }}%
      </div>
    </div>

    <div v-if="subtitle" class="metric-footer">
      {{ subtitle }}
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import {
  Document,
  TrendCharts,
  SortUp,
  View,
  Clock
} from '@element-plus/icons-vue'

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  value: {
    type: [Number, String],
    required: true
  },
  icon: {
    type: String,
    default: 'Document'
  },
  color: {
    type: String,
    default: '#5470c6'
  },
  unit: {
    type: String,
    default: ''
  },
  percentage: {
    type: Number,
    default: undefined
  },
  subtitle: {
    type: String,
    default: ''
  },
  format: {
    type: String,
    default: 'number' // number, percentage, currency, date
  }
})

const iconComponents = {
  Document,
  TrendCharts,
  SortUp,
  View,
  Clock
}

// 计算显示值
const displayValue = computed(() => {
  const value = props.value

  // 处理undefined或null的情况
  if (value === undefined || value === null) {
    return '0'
  }

  if (typeof value === 'string') {
    return value
  }

  switch (props.format) {
    case 'percentage':
      return `${value.toFixed(1)}%`
    case 'currency':
      return `¥${value.toLocaleString()}`
    case 'number':
      // 数字格式化：大于1000时显示千分位
      if (value >= 1000) {
        return value.toLocaleString()
      }
      return value.toString()
    default:
      return value.toString()
  }
})

// 百分比颜色
const percentageColor = computed(() => {
  if (props.percentage === undefined) return ''
  return props.percentage >= 0 ? '#91cc75' : '#ee6666'
})
</script>

<style scoped>
.metric-card {
  padding: 24px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.metric-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--color) 0%, transparent 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  border-color: var(--color);
}

.metric-card:hover::before {
  opacity: 1;
}

.metric-header {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  transition: all 0.3s ease;
}

.metric-card:hover .metric-icon {
  transform: scale(1.1) rotate(5deg);
}

.metric-icon svg {
  width: 24px;
  height: 24px;
}

.metric-title {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.7);
}

.metric-body {
  margin-bottom: 12px;
}

.metric-value {
  font-size: 32px;
  font-weight: 600;
  line-height: 1;
  margin-bottom: 8px;
  transition: all 0.3s ease;
}

.metric-card:hover .metric-value {
  transform: scale(1.05);
}

.metric-percentage {
  display: inline-block;
  padding: 4px 12px;
  background: rgba(145, 204, 117, 0.2);
  color: #91cc75;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.metric-percentage.negative {
  background: rgba(238, 102, 102, 0.2);
  color: #ee6666;
}

.metric-card:hover .metric-percentage {
  transform: scale(1.05);
}

.metric-footer {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .metric-card {
    padding: 16px;
  }

  .metric-icon {
    width: 40px;
    height: 40px;
  }

  .metric-icon svg {
    width: 20px;
    height: 20px;
  }

  .metric-value {
    font-size: 24px;
  }

  .metric-title {
    font-size: 13px;
  }

  .metric-percentage {
    font-size: 11px;
    padding: 3px 10px;
  }

  .metric-footer {
    font-size: 11px;
  }
}
</style>