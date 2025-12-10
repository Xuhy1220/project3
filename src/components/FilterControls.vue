<template>
  <div class="filter-controls">
    <div class="filter-header">
      <h3 class="filter-title">{{ title }}</h3>
      <div class="filter-actions">
        <el-button
          size="small"
          text
          icon="RefreshLeft"
          @click="handleReset"
        >
          重置筛选
        </el-button>
        <el-button
          type="primary"
          size="small"
          icon="Search"
          @click="handleSearch"
          :loading="loading"
        >
          应用筛选
        </el-button>
      </div>
    </div>

    <div class="filter-body">
      <el-row :gutter="20">
        <!-- 时间范围筛选 -->
        <el-col :xs="24" :sm="12" :md="8">
          <div class="filter-item">
            <label class="filter-label">时间范围</label>
            <el-date-picker
              v-model="filterForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              size="small"
              class="filter-input"
              unlink-panels
            />
          </div>
        </el-col>

        <!-- 档案类型筛选 -->
        <el-col :xs="24" :sm="12" :md="8">
          <div class="filter-item">
            <label class="filter-label">档案类型</label>
            <el-select
              v-model="filterForm.categories"
              multiple
              placeholder="请选择档案类型"
              size="small"
              class="filter-input"
              collapse-tags
              collapse-tags-tooltip
            >
              <el-option
                v-for="category in categoryOptions"
                :key="category.value"
                :label="category.label"
                :value="category.value"
              ></el-option>
            </el-select>
          </div>
        </el-col>

        <!-- 区域筛选 -->
        <el-col :xs="24" :sm="12" :md="8">
          <div class="filter-item">
            <label class="filter-label">区域筛选</label>
            <el-select
              v-model="filterForm.regions"
              multiple
              placeholder="请选择区域"
              size="small"
              class="filter-input"
              collapse-tags
              collapse-tags-tooltip
            >
              <el-option
                v-for="region in regionOptions"
                :key="region.value"
                :label="region.label"
                :value="region.value"
              ></el-option>
            </el-select>
          </div>
        </el-col>

        <!-- 数字化状态筛选 -->
        <el-col :xs="24" :sm="12" :md="8">
          <div class="filter-item">
            <label class="filter-label">数字化状态</label>
            <el-select
              v-model="filterForm.digitized"
              placeholder="请选择状态"
              size="small"
              class="filter-input"
            >
              <el-option label="全部" value=""></el-option>
              <el-option label="已数字化" value="true"></el-option>
              <el-option label="未数字化" value="false"></el-option>
            </el-select>
          </div>
        </el-col>

        <!-- 访问量范围筛选 -->
        <el-col :xs="24" :sm="12" :md="8">
          <div class="filter-item">
            <label class="filter-label">访问量范围</label>
            <el-input-number
              v-model="filterForm.accessRange[0]"
              :min="0"
              :max="999999"
              size="small"
              placeholder="最小值"
              class="filter-input-number"
            />
            <span class="range-separator">-</span>
            <el-input-number
              v-model="filterForm.accessRange[1]"
              :min="0"
              :max="999999"
              size="small"
              placeholder="最大值"
              class="filter-input-number"
            />
          </div>
        </el-col>

        <!-- 搜索关键词 -->
        <el-col :xs="24" :sm="12" :md="8">
          <div class="filter-item">
            <label class="filter-label">搜索关键词</label>
            <el-input
              v-model="filterForm.keyword"
              placeholder="搜索档案标题或编号"
              size="small"
              prefix-icon="Search"
              class="filter-input"
            />
          </div>
        </el-col>

        <!-- 生命周期状态筛选 -->
        <el-col :xs="24" :sm="12" :md="8">
          <div class="filter-item">
            <label class="filter-label">生命周期状态</label>
            <el-select
              v-model="filterForm.lifecycleStatus"
              multiple
              placeholder="请选择生命周期状态"
              size="small"
              class="filter-input"
              collapse-tags
              collapse-tags-tooltip
            >
              <el-option label="待归档" value="待归档"></el-option>
              <el-option label="在库" value="在库"></el-option>
              <el-option label="借阅中" value="借阅中"></el-option>
              <el-option label="超期未还" value="超期未还"></el-option>
              <el-option label="已销毁" value="已销毁"></el-option>
            </el-select>
          </div>
        </el-col>

        <!-- 操作类型筛选 -->
        <el-col :xs="24" :sm="12" :md="8">
          <div class="filter-item">
            <label class="filter-label">操作类型</label>
            <el-select
              v-model="filterForm.actionType"
              multiple
              placeholder="请选择操作类型"
              size="small"
              class="filter-input"
              collapse-tags
              collapse-tags-tooltip
            >
              <el-option label="档案查询" value="档案查询"></el-option>
              <el-option label="档案借阅" value="档案借阅"></el-option>
              <el-option label="档案归还" value="档案归还"></el-option>
              <el-option label="档案归档" value="档案归档"></el-option>
              <el-option label="档案销毁" value="档案销毁"></el-option>
              <el-option label="档案修改" value="档案修改"></el-option>
              <el-option label="档案下载" value="档案下载"></el-option>
              <el-option label="档案打印" value="档案打印"></el-option>
            </el-select>
          </div>
        </el-col>
      </el-row>
    </div>

    <div class="filter-footer" v-if="showStats && filterStats">
      <div class="filter-stats">
        <div class="stat-item">
          <span class="stat-label">匹配档案数：</span>
          <span class="stat-value">{{ filterStats.totalRecords || 0 }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">数字化率：</span>
          <span class="stat-value">{{ filterStats.digitizationRate || 0 }}%</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">平均访问量：</span>
          <span class="stat-value">{{ filterStats.avgAccessCount || 0 }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  title: {
    type: String,
    default: '筛选控制'
  },
  categoryOptions: {
    type: Array,
    default: () => [
      { label: '文书档案', value: '文书档案' },
      { label: '科技档案', value: '科技档案' },
      { label: '会计档案', value: '会计档案' },
      { label: '基建档案', value: '基建档案' },
      { label: '声像档案', value: '声像档案' },
      { label: '实物档案', value: '实物档案' },
      { label: '电子档案', value: '电子档案' },
      { label: '专业档案', value: '专业档案' }
    ]
  },
  regionOptions: {
    type: Array,
    default: () => [
      { label: '北京', value: '北京' },
      { label: '上海', value: '上海' },
      { label: '广州', value: '广州' },
      { label: '深圳', value: '深圳' },
      { label: '杭州', value: '杭州' },
      { label: '南京', value: '南京' },
      { label: '成都', value: '成都' },
      { label: '重庆', value: '重庆' },
      { label: '武汉', value: '武汉' },
      { label: '西安', value: '西安' },
      { label: '郑州', value: '郑州' },
      { label: '长沙', value: '长沙' },
      { label: '沈阳', value: '沈阳' },
      { label: '青岛', value: '青岛' }
    ]
  },
  showStats: {
    type: Boolean,
    default: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  initialForm: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['search', 'reset'])

// 筛选表单数据
const filterForm = reactive({
  dateRange: [],
  categories: [],
  regions: [],
  digitized: '',
  accessRange: [null, null],
  keyword: '',
  lifecycleStatus: [], // 新增生命周期状态筛选
  actionType: [], // 新增操作类型筛选
  ...props.initialForm
})

// 筛选统计数据
const filterStats = ref(null)

// 处理搜索
const handleSearch = () => {
  // 验证表单数据
  if (filterForm.accessRange[0] !== null && filterForm.accessRange[1] !== null) {
    if (filterForm.accessRange[0] > filterForm.accessRange[1]) {
      ElMessage.warning('访问量最小值不能大于最大值')
      return
    }
  }

  // 格式化表单数据
  const formattedForm = {
    ...filterForm,
    digitized: filterForm.digitized === '' ? null : filterForm.digitized === 'true'
  }

  emit('search', formattedForm)
}

// 处理重置
const handleReset = () => {
  // 重置表单数据
  filterForm.dateRange = []
  filterForm.categories = []
  filterForm.regions = []
  filterForm.digitized = ''
  filterForm.accessRange = [null, null]
  filterForm.keyword = ''
  filterForm.lifecycleStatus = [] // 重置生命周期状态筛选
  filterForm.actionType = [] // 重置操作类型筛选

  // 如果有初始表单数据，使用初始数据
  if (props.initialForm && Object.keys(props.initialForm).length > 0) {
    Object.assign(filterForm, props.initialForm)
  }

  // 重置统计数据
  filterStats.value = null

  emit('reset')
}

// 监听初始表单数据变化
watch(
  () => props.initialForm,
  (newForm) => {
    if (newForm && Object.keys(newForm).length > 0) {
      Object.assign(filterForm, newForm)
    }
  },
  { deep: true, immediate: true }
)

// 监听筛选统计数据变化（由父组件更新）
const updateStats = (stats) => {
  filterStats.value = stats
}

// 获取活跃筛选条件摘要
const getActiveFiltersSummary = () => {
  const activeFilters = []

  // 检查时间范围
  if (filterForm.dateRange && filterForm.dateRange.length > 0) {
    activeFilters.push(`时间范围: ${filterForm.dateRange[0]} 至 ${filterForm.dateRange[1]}`)
  }

  // 检查档案类型
  if (filterForm.categories && filterForm.categories.length > 0) {
    activeFilters.push(`档案类型: ${filterForm.categories.join('、')}`)
  }

  // 检查区域
  if (filterForm.regions && filterForm.regions.length > 0) {
    activeFilters.push(`区域: ${filterForm.regions.join('、')}`)
  }

  // 检查数字化状态
  if (filterForm.digitized !== '') {
    activeFilters.push(`数字化状态: ${filterForm.digitized === 'true' ? '已数字化' : '未数字化'}`)
  }

  // 检查访问量范围
  if (filterForm.accessRange &&
      filterForm.accessRange.length === 2 &&
      (filterForm.accessRange[0] !== null || filterForm.accessRange[1] !== null)) {
    const rangeText = []
    if (filterForm.accessRange[0] !== null) rangeText.push(`≥${filterForm.accessRange[0]}`)
    if (filterForm.accessRange[1] !== null) rangeText.push(`≤${filterForm.accessRange[1]}`)
    activeFilters.push(`访问量范围: ${rangeText.join(' - ')}`)
  }

  // 检查关键词
  if (filterForm.keyword && filterForm.keyword.trim()) {
    activeFilters.push(`关键词: ${filterForm.keyword}`)
  }

  // 检查生命周期状态
  if (filterForm.lifecycleStatus && filterForm.lifecycleStatus.length > 0) {
    activeFilters.push(`生命周期状态: ${filterForm.lifecycleStatus.join('、')}`)
  }

  // 检查操作类型
  if (filterForm.actionType && filterForm.actionType.length > 0) {
    activeFilters.push(`操作类型: ${filterForm.actionType.join('、')}`)
  }

  return activeFilters
}

// 对外暴露方法
defineExpose({
  updateStats,
  getFormData: () => filterForm,
  getActiveFiltersSummary
})
</script>

<style scoped>
.filter-controls {
  width: 100%;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.filter-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin: 0;
}

.filter-actions {
  display: flex;
  gap: 12px;
}

.filter-body {
  padding: 20px;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;
}

.filter-item:last-child {
  margin-bottom: 0;
}

.filter-label {
  font-size: 13px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
}

.filter-input {
  width: 100%;
}

.filter-input-number {
  width: 45%;
}

.range-separator {
  display: inline-block;
  width: 10%;
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
  line-height: 32px;
  vertical-align: middle;
}

.filter-footer {
  padding: 16px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.05);
}

.filter-stats {
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.stat-label {
  color: rgba(255, 255, 255, 0.6);
}

.stat-value {
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

/* 自定义Element Plus组件样式 */
:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-input__inner) {
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-select .el-input__wrapper) {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
}

:deep(.el-select .el-input__inner) {
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-select-dropdown) {
  background: rgba(255, 255, 255, 0.1) !important;
  border-color: rgba(255, 255, 255, 0.2) !important;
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

:deep(.el-date-editor .el-input__wrapper) {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
}

:deep(.el-date-editor .el-input__inner) {
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-date-picker__header) {
  background: rgba(0, 0, 0, 0.6);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.el-date-picker__content) {
  background: rgba(0, 0, 0, 0.7);
}

:deep(.el-date-table th) {
  color: rgba(255, 255, 255, 0.6);
}

:deep(.el-date-table td) {
  color: rgba(255, 255, 255, 0.7);
}

:deep(.el-date-table td.today .el-date-table-cell__text) {
  background: rgba(84, 112, 198, 0.3);
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-date-table td.available:hover .el-date-table-cell__text) {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-picker-panel__footer) {
  background: rgba(0, 0, 0, 0.6);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.el-input-number .el-input__wrapper) {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
}

:deep(.el-input-number .el-input__inner) {
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-input-number__decrease),
:deep(.el-input-number__increase) {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
}

:deep(.el-input-number__decrease:hover),
:deep(.el-input-number__increase:hover) {
  background: rgba(255, 255, 255, 0.1);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .filter-body {
    padding: 16px;
  }

  .filter-item {
    margin-bottom: 16px;
  }

  .filter-stats {
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .filter-header {
    padding: 12px 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .filter-title {
    font-size: 14px;
  }

  .filter-actions {
    width: 100%;
    justify-content: space-between;
  }

  .filter-body {
    padding: 12px;
  }

  .filter-item {
    margin-bottom: 12px;
  }

  .filter-footer {
    padding: 12px 16px;
  }

  .filter-stats {
    flex-direction: column;
    gap: 8px;
  }
}
</style>