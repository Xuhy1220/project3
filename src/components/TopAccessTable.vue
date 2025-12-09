<template>
  <div class="top-access-table">
    <div class="table-header">
      <h3 class="table-title">{{ title }}</h3>
      <div class="table-controls">
        <el-input
          v-model="searchText"
          placeholder="搜索档案标题..."
          size="small"
          prefix-icon="Search"
          class="search-input"
        />
        <el-button
          type="primary"
          size="small"
          icon="Refresh"
          @click="handleRefresh"
          :loading="loading"
        >
          刷新
        </el-button>
        <el-button
          size="small"
          icon="Download"
          @click="handleExport"
        >
          导出
        </el-button>
      </div>
    </div>

    <div class="table-body">
      <el-table
        v-loading="loading"
        :data="filteredData"
        :height="tableHeight"
        border
        stripe
        :default-sort="{ prop: 'accessCount', order: 'descending' }"
        class="access-table"
      >
        <el-table-column
          type="index"
          label="排名"
          width="80"
          align="center"
          fixed="left"
        >
          <template #default="{ $index }">
            <div class="rank-badge" :class="getRankClass($index)">
              {{ $index + 1 }}
            </div>
          </template>
        </el-table-column>

        <el-table-column
          prop="title"
          label="档案标题"
          min-width="250"
          sortable="custom"
        >
          <template #default="{ row }">
            <div class="title-cell">
              <span class="title-text" :title="row.title">{{ row.title }}</span>
              <el-tag
                v-if="row.digitized"
                size="small"
                type="success"
                effect="light"
              >
                已数字化
              </el-tag>
              <el-tag
                v-else
                size="small"
                type="info"
                effect="light"
              >
                未数字化
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column
          prop="category"
          label="档案分类"
          width="120"
          sortable="custom"
        >
          <template #default="{ row }">
            <el-tag size="small" :type="getCategoryTagType(row.category)">
              {{ row.category }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column
          prop="accessCount"
          label="访问次数"
          width="120"
          align="center"
          sortable="custom"
        >
          <template #default="{ row }">
            <div class="access-count">
              <span class="count-number">{{ row.accessCount.toLocaleString() }}</span>
              <span class="count-unit">次</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column
          prop="lastAccessed"
          label="最后访问时间"
          width="180"
          align="center"
          sortable="custom"
        >
          <template #default="{ row }">
            <span class="time-text" :title="row.lastAccessed">{{
              formatTime(row.lastAccessed)
            }}</span>
          </template>
        </el-table-column>

        <el-table-column
          label="操作"
          width="120"
          align="center"
          fixed="right"
        >
          <template #default="{ row }">
            <el-button
              size="small"
              text
              icon="View"
              @click="handleView(row)"
              title="查看详情"
            />
            <el-button
              size="small"
              text
              icon="Document"
              @click="handleDownload(row)"
              title="下载"
              :disabled="!row.digitized"
            />
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer" v-if="total > 0">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          background
          small
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  title: {
    type: String,
    default: '高频访问档案排行'
  },
  data: {
    type: Array,
    default: () => []
  },
  height: {
    type: [String, Number],
    default: '500px'
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['refresh', 'view', 'download', 'sort', 'export'])

const accessData = ref(props.data)

// 分页和搜索
const currentPage = ref(1)
const pageSize = ref(20)
const searchText = ref('')

// 监听数据变化
watch(
  () => props.data,
  (newData) => {
    accessData.value = newData
    currentPage.value = 1 // 数据更新后回到第一页
  },
  { deep: true }
)

// 计算筛选后的数据
const filteredData = computed(() => {
  let data = [...accessData.value]

  // 搜索筛选
  if (searchText.value) {
    const keyword = searchText.value.toLowerCase()
    data = data.filter(item =>
      item.title.toLowerCase().includes(keyword) ||
      item.category.toLowerCase().includes(keyword)
    )
  }

  // 分页
  const startIndex = (currentPage.value - 1) * pageSize.value
  const endIndex = startIndex + pageSize.value
  return data.slice(startIndex, endIndex)
})

// 计算总数
const total = computed(() => {
  let data = [...accessData.value]

  // 搜索筛选
  if (searchText.value) {
    const keyword = searchText.value.toLowerCase()
    data = data.filter(item =>
      item.title.toLowerCase().includes(keyword) ||
      item.category.toLowerCase().includes(keyword)
    )
  }

  return data.length
})

// 计算表格高度
const tableHeight = computed(() => {
  if (typeof props.height === 'number') {
    return props.height - 100 // 减去头部和底部的高度
  } else if (typeof props.height === 'string') {
    const heightNum = parseInt(props.height)
    if (!isNaN(heightNum)) {
      return heightNum - 100
    }
  }
  return 400
})

// 获取排名样式
const getRankClass = (index) => {
  if (index === 0) return 'rank-first'
  if (index === 1) return 'rank-second'
  if (index === 2) return 'rank-third'
  return 'rank-normal'
}

// 获取分类标签类型
const getCategoryTagType = (category) => {
  const categoryMap = {
    '文书档案': 'primary',
    '科技档案': 'success',
    '会计档案': 'warning',
    '基建档案': 'danger',
    '声像档案': 'info',
    '实物档案': 'purple',
    '电子档案': 'cyan',
    '专业档案': 'orange'
  }
  return categoryMap[category] || 'info'
}

// 格式化时间
const formatTime = (timeString) => {
  try {
    const date = new Date(timeString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (e) {
    return timeString
  }
}

// 处理刷新
const handleRefresh = () => {
  emit('refresh')
}

// 处理导出
const handleExport = () => {
  emit('export')
  ElMessage.success('数据导出成功')
}

// 处理查看
const handleView = (row) => {
  emit('view', row)
}

// 处理下载
const handleDownload = (row) => {
  emit('download', row)
  ElMessage.success('档案下载成功')
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1 // 分页大小变化后回到第一页
}

// 处理当前页变化
const handleCurrentChange = (page) => {
  currentPage.value = page
}
</script>

<style scoped>
.top-access-table {
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin: 0;
}

.table-controls {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  width: 250px;
}

.table-body {
  flex: 1;
  padding: 12px 20px 20px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.access-table {
  flex: 1;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  overflow: hidden;
}

:deep(.el-table) {
  background: transparent;
}

:deep(.el-table__header) {
  background: rgba(255, 255, 255, 0.08) !important;
}

:deep(.el-table__header th) {
  background: transparent !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15) !important;
  color: rgba(255, 255, 255, 0.9) !important;
  font-weight: 600;
  font-size: 13px;
}

:deep(.el-table__body tr) {
  background: rgba(0, 0, 0, 0.15) !important;
  transition: all 0.3s ease;
}

:deep(.el-table__body tr:hover) {
  background: rgba(84, 112, 198, 0.2) !important;
  transform: scale(1.001);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}

:deep(.el-table__body td) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
  color: rgba(255, 255, 255, 0.8) !important;
  font-size: 13px;
}

:deep(.el-table--striped .el-table__body tr.el-table__row--striped) {
  background: rgba(255, 255, 255, 0.05) !important;
}

:deep(.el-table--enable-row-transition .el-table__body tr) {
  transition: all 0.3s ease;
}

:deep(.el-table__fixed) {
  background: rgba(0, 0, 0, 0.2);
}

:deep(.el-table__fixed-right) {
  background: rgba(0, 0, 0, 0.2);
}

.rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-weight: 600;
  font-size: 14px;
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.rank-first {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  color: #8b6914;
  font-size: 16px;
}

.rank-second {
  background: linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%);
  color: #555555;
  font-size: 15px;
}

.rank-third {
  background: linear-gradient(135deg, #cd7f32 0%, #e9b872 100%);
  color: #5a3a1a;
  font-size: 15px;
}

.rank-normal {
  background: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
}

.title-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.title-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
}

.access-count {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
}

.count-number {
  font-size: 16px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

.count-unit {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.time-text {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

.table-footer {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px 20px 0;
  margin-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.el-pagination) {
  color: rgba(255, 255, 255, 0.7);
}

:deep(.el-pagination button) {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.7);
}

:deep(.el-pagination button:hover) {
  background: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-pagination .btn-next),
:deep(.el-pagination .btn-prev) {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
}

:deep(.el-pagination .btn-next:hover),
:deep(.el-pagination .btn-prev:hover) {
  background: rgba(255, 255, 255, 0.2);
}

:deep(.el-pagination__sizes .el-input .el-input__inner) {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.7);
}

:deep(.el-pagination__jump .el-input .el-input__inner) {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.7);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .table-controls {
    width: 100%;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }

  .search-input {
    width: 100%;
    max-width: 250px;
  }

  :deep(.el-table__header th) {
    font-size: 12px;
  }

  :deep(.el-table__body td) {
    font-size: 12px;
  }

  .rank-badge {
    width: 28px;
    height: 28px;
    font-size: 12px;
  }

  .rank-first {
    font-size: 14px;
  }

  .rank-second,
  .rank-third {
    font-size: 13px;
  }

  .count-number {
    font-size: 14px;
  }
}

@media (max-width: 768px) {
  .table-header {
    padding: 12px 16px 8px;
  }

  .table-title {
    font-size: 14px;
  }

  .table-body {
    padding: 8px 12px 16px;
  }

  .table-footer {
    padding: 12px 16px 0;
  }

  .search-input {
    max-width: none;
  }

  .table-controls {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
}
</style>