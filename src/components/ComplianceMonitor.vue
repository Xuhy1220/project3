<template>
  <div class="compliance-monitor">
    <h3 class="monitor-title">{{ title }}</h3>

    <div class="monitor-content">
      <!-- 左侧：档案分布热力图 -->
      <div class="heatmap-section">
        <h4 class="section-title">档案分布热力图</h4>
        <div class="heatmap-container" ref="heatmapRef">
          <div class="heatmap-legend">
            <span class="legend-label">档案数量</span>
            <div class="legend-colors">
              <div class="legend-item" v-for="(color, index) in colorScale" :key="index">
                <div class="legend-color" :style="{ backgroundColor: color }"></div>
                <span class="legend-text">{{ index * (maxValue / (colorScale.length - 1)) | number }}</span>
              </div>
            </div>
          </div>

          <div class="heatmap-grid">
            <!-- 表头：部门名称 -->
            <div class="grid-header">
              <div class="grid-cell header-cell"></div>
              <div
                class="grid-cell header-cell department-cell"
                v-for="department in departments"
                :key="department"
              >
                {{ department }}
              </div>
            </div>

            <!-- 热力图行：每个保密级别一行 -->
            <div
              class="grid-row"
              v-for="level in securityLevels"
              :key="level"
            >
              <div class="grid-cell level-cell">{{ level }}</div>
              <div
                class="grid-cell data-cell"
                v-for="department in departments"
                :key="`${department}-${level}`"
                :style="{ backgroundColor: getCellColor(department, level) }"
                @click="handleCellClick(department, level)"
              >
                <span class="cell-count">{{ getCellCount(department, level) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：违规操作记录 -->
      <div class="violations-section">
        <h4 class="section-title">近7天违规操作记录</h4>
        <div class="violations-container">
          <div
            class="violation-item"
            v-for="violation in violations"
            :key="violation.id"
            :class="`violation-${violation.severity}`"
            @click="handleViolationClick(violation)"
          >
            <div class="violation-header">
              <span class="violation-type">{{ violation.type }}</span>
              <span class="violation-time">{{ violation.time }}</span>
            </div>
            <div class="violation-details">
              <div class="detail-item">
                <span class="detail-label">档案编号:</span>
                <span class="detail-value">{{ violation.recordId }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">操作人:</span>
                <span class="detail-value">{{ violation.user }} ({{ violation.department }})</span>
              </div>
            </div>
          </div>

          <div v-if="violations.length === 0" class="no-violations">
            <span>最近7天无违规操作记录</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 详情对话框 -->
    <div
      class="violation-detail-dialog"
      v-if="selectedViolation"
      @click.self="closeDetailDialog"
    >
      <div class="dialog-content">
        <div class="dialog-header">
          <h4>违规操作详情</h4>
          <button class="close-btn" @click="closeDetailDialog">×</button>
        </div>
        <div class="dialog-body">
          <div class="detail-row">
            <span class="detail-label">违规类型:</span>
            <span class="detail-value" :class="`severity-${selectedViolation.severity}`">{{ selectedViolation.type }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">档案编号:</span>
            <span class="detail-value">{{ selectedViolation.recordId }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">操作人:</span>
            <span class="detail-value">{{ selectedViolation.user }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">所属部门:</span>
            <span class="detail-value">{{ selectedViolation.department }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">操作时间:</span>
            <span class="detail-value">{{ selectedViolation.time }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">违规原因:</span>
            <span class="detail-value">{{ selectedViolation.reason }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">处理状态:</span>
            <span class="detail-value">{{ selectedViolation.status }}</span>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="close-btn" @click="closeDetailDialog">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';

// Props
const props = defineProps({
  data: {
    type: Object,
    required: true
  },
  violations: {
    type: Array,
    required: true
  },
  title: {
    type: String,
    default: '档案安全合规监控区'
  },
  height: {
    type: String,
    default: '500px'
  }
});

// Refs
const heatmapRef = ref(null);
const selectedViolation = ref(null);

// Computed properties
const departments = computed(() => props.data.departments || []);
const securityLevels = computed(() => props.data.securityLevels || []);
const heatmapData = computed(() => props.data.data || []);

// 计算颜色比例尺
const colorScale = [
  '#e0f2fe', // 浅蓝色（少）
  '#bae6fd',
  '#7dd3fc',
  '#38bdf8',
  '#0ea5e9',
  '#0284c7', // 深蓝色（多）
  '#0369a1'
];

// 计算最大值用于颜色映射
const maxValue = computed(() => {
  const counts = heatmapData.value.map(item => item.count);
  return Math.max(...counts, 1);
});

// 方法：根据数量获取颜色
const getColorByCount = (count) => {
  if (count === 0) return '#f8fafc'; // 接近白色的背景

  const ratio = count / maxValue.value;
  const index = Math.floor(ratio * (colorScale.length - 1));

  return colorScale[Math.min(index, colorScale.length - 1)];
};

// 方法：获取单元格颜色
const getCellColor = (department, level) => {
  const item = heatmapData.value.find(
    data => data.department === department && data.securityLevel === level
  );

  return getColorByCount(item ? item.count : 0);
};

// 方法：获取单元格数量
const getCellCount = (department, level) => {
  const item = heatmapData.value.find(
    data => data.department === department && data.securityLevel === level
  );

  return item ? item.count : 0;
};

// 方法：处理单元格点击
const handleCellClick = (department, level) => {
  const count = getCellCount(department, level);
  console.log(`点击了${department}的${level}档案，数量：${count}`);

  // 可以在这里触发详情显示或其他操作
};

// 方法：处理违规记录点击
const handleViolationClick = (violation) => {
  selectedViolation.value = violation;
};

// 方法：关闭详情对话框
const closeDetailDialog = () => {
  selectedViolation.value = null;
};

// 监听数据变化，更新颜色映射
watch(
  [heatmapData, maxValue],
  () => {
    // 如果需要重新计算颜色映射，可以在这里处理
  },
  { deep: true }
);

// 组件挂载
onMounted(() => {
  console.log('ComplianceMonitor mounted');
  console.log('Heatmap data:', heatmapData.value);
  console.log('Violations data:', props.violations);
});
</script>

<style scoped>
.compliance-monitor {
  width: 100%;
  height: 100%;
  min-height: 500px;
  display: flex;
  flex-direction: column;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  padding: 20px;
}

.monitor-title {
  margin: 0 0 20px 0;
  font-size: 22px;
  font-weight: 600;
  color: #fff;
  text-align: center;
}

.monitor-content {
  flex: 1;
  display: flex;
  gap: 20px;
  overflow: hidden;
}

/* 热力图部分 */
.heatmap-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.section-title {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
}

.heatmap-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  padding: 15px;
}

.heatmap-legend {
  margin-bottom: 15px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
}

.legend-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.legend-colors {
  display: flex;
  align-items: center;
  gap: 5px;
  overflow-x: auto;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 60px;
}

.legend-color {
  width: 20px;
  height: 20px;
  border-radius: 3px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.legend-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  white-space: nowrap;
}

.heatmap-grid {
  flex: 1;
  overflow: auto;
  border-radius: 6px;
}

.grid-header {
  display: flex;
  background: rgba(255, 255, 255, 0.1);
  border-bottom: 2px solid rgba(255, 255, 255, 0.2);
  position: sticky;
  top: 0;
  z-index: 10;
}

.grid-row {
  display: flex;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.grid-row:hover {
  background: rgba(255, 255, 255, 0.03);
}

.grid-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
  min-width: 80px;
  word-break: keep-all;
}

.grid-cell:last-child {
  border-right: none;
}

.header-cell {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.1);
}

.department-cell {
  min-width: 100px;
  font-size: 13px;
}

.level-cell {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.08);
  min-width: 80px;
  position: sticky;
  left: 0;
  z-index: 5;
  border-right: 2px solid rgba(255, 255, 255, 0.2);
}

.data-cell {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.3s ease;
}

.data-cell:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  z-index: 1;
}

.cell-count {
  font-weight: 500;
}

/* 违规记录部分 */
.violations-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.violations-container {
  flex: 1;
  overflow-y: auto;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  padding: 10px;
}

.violation-item {
  padding: 12px;
  margin-bottom: 10px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  border-left: 4px solid #64748b;
  cursor: pointer;
  transition: all 0.3s ease;
}

.violation-item:hover {
  background: rgba(255, 255, 255, 0.12);
  transform: translateX(5px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

/* 不同严重程度的样式 */
.violation-high {
  border-left-color: #ee6666; /* 红色 */
  background: rgba(238, 102, 102, 0.08);
}

.violation-high:hover {
  background: rgba(238, 102, 102, 0.12);
}

.violation-medium {
  border-left-color: #fac858; /* 黄色 */
  background: rgba(250, 200, 88, 0.08);
}

.violation-medium:hover {
  background: rgba(250, 200, 88, 0.12);
}

.violation-low {
  border-left-color: #91cc75; /* 绿色 */
  background: rgba(145, 204, 117, 0.08);
}

.violation-low:hover {
  background: rgba(145, 204, 117, 0.12);
}

.violation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.violation-type {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
}

.violation-time {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  white-space: nowrap;
}

.violation-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item {
  display: flex;
  gap: 4px;
  font-size: 13px;
}

.detail-label {
  color: rgba(255, 255, 255, 0.7);
  font-weight: 400;
  min-width: 60px;
}

.detail-value {
  color: rgba(255, 255, 255, 0.8);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.no-violations {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

/* 详情对话框 */
.violation-detail-dialog {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.dialog-content {
  background: rgba(0, 0, 0, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  width: 100%;
  max-width: 600px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
}

.dialog-header h4 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  font-weight: 300;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.dialog-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.detail-row:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.detail-row .detail-label {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
  min-width: 80px;
  flex-shrink: 0;
  padding-top: 2px;
}

.detail-row .detail-value {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  flex: 1;
  line-height: 1.6;
  word-break: break-word;
  white-space: normal;
}

.severity-high {
  color: #ee6666;
  font-weight: 500;
}

.severity-medium {
  color: #fac858;
  font-weight: 500;
}

.severity-low {
  color: #91cc75;
  font-weight: 500;
}

.dialog-footer {
  padding: 15px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  display: flex;
  justify-content: flex-end;
}

.dialog-footer .close-btn {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  padding: 8px 16px;
  width: auto;
  height: auto;
}

.dialog-footer .close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* 滚动条样式 */
.heatmap-grid::-webkit-scrollbar,
.violations-container::-webkit-scrollbar,
.dialog-body::-webkit-scrollbar,
.legend-colors::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.heatmap-grid::-webkit-scrollbar-track,
.violations-container::-webkit-scrollbar-track,
.dialog-body::-webkit-scrollbar-track,
.legend-colors::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

.heatmap-grid::-webkit-scrollbar-thumb,
.violations-container::-webkit-scrollbar-thumb,
.dialog-body::-webkit-scrollbar-thumb,
.legend-colors::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.heatmap-grid::-webkit-scrollbar-thumb:hover,
.violations-container::-webkit-scrollbar-thumb:hover,
.dialog-body::-webkit-scrollbar-thumb:hover,
.legend-colors::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .monitor-content {
    flex-direction: column;
  }

  .heatmap-section,
  .violations-section {
    min-height: 300px;
  }
}

@media (max-width: 768px) {
  .compliance-monitor {
    padding: 12px;
  }

  .monitor-title {
    font-size: 18px;
    margin-bottom: 15px;
  }

  .section-title {
    font-size: 14px;
    margin-bottom: 12px;
  }

  .heatmap-container,
  .violations-container {
    padding: 10px;
  }

  .grid-cell {
    padding: 8px;
    min-width: 60px;
    font-size: 12px;
  }

  .department-cell {
    min-width: 80px;
    font-size: 11px;
  }

  .level-cell {
    min-width: 60px;
    font-size: 12px;
  }

  .violation-item {
    padding: 10px;
  }

  .violation-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    margin-bottom: 6px;
  }

  .violation-time {
    font-size: 11px;
  }

  .detail-item {
    font-size: 12px;
  }

  .detail-label {
    min-width: 50px;
    font-size: 11px;
  }

  .violation-detail-dialog {
    padding: 10px;
  }

  .dialog-content {
    max-width: 100%;
    max-height: 90vh;
  }

  .dialog-header,
  .dialog-body,
  .dialog-footer {
    padding: 15px;
  }

  .detail-row {
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
    padding-bottom: 12px;
  }

  .detail-row .detail-label {
    min-width: auto;
    padding-top: 0;
  }
}
</style>
