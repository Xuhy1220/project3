<template>
  <div class="system-controls">
    <div class="control-group">
      <label class="control-label">自动刷新</label>
      <div class="control-content">
        <el-switch
          v-model="autoRefresh.enabled"
          @change="handleAutoRefreshChange"
          active-color="#13ce66"
          inactive-color="#a0a0a0"
        >
          <template #default="{ value }">
            <span class="switch-label">{{ value ? '开启' : '关闭' }}</span>
          </template>
        </el-switch>
        <el-select
          v-model="autoRefresh.interval"
          @change="handleIntervalChange"
          placeholder="选择间隔"
          size="small"
          class="interval-select"
          :disabled="!autoRefresh.enabled"
        >
          <el-option label="30秒" value="30"></el-option>
          <el-option label="1分钟" value="60"></el-option>
          <el-option label="3分钟" value="180"></el-option>
          <el-option label="5分钟" value="300"></el-option>
          <el-option label="10分钟" value="600"></el-option>
          <el-option label="30分钟" value="1800"></el-option>
          <el-option label="1小时" value="3600"></el-option>
        </el-select>
      </div>
    </div>

    <div class="control-group">
      <label class="control-label">手动刷新</label>
      <div class="control-content">
        <el-button
          type="primary"
          size="small"
          icon="Refresh"
          @click="handleManualRefresh"
          :loading="manualRefresh.loading"
          class="refresh-button"
        >
          刷新数据
        </el-button>
        <span class="last-refresh" v-if="manualRefresh.lastTime">
          上次刷新: {{ formatTime(manualRefresh.lastTime) }}
        </span>
      </div>
    </div>

    <div class="control-group">
      <label class="control-label">视图模式</label>
      <div class="control-content">
        <el-select
          v-model="viewMode"
          @change="handleViewModeChange"
          placeholder="选择视图模式"
          size="small"
          class="view-mode-select"
        >
          <el-option label="标准视图" value="standard"></el-option>
          <el-option label="大屏视图" value="fullscreen"></el-option>
          <el-option label="简洁视图" value="simple"></el-option>
        </el-select>
        <el-button
          size="small"
          text
          :icon="isFullscreen ? 'ArrowLeft' : 'FullScreen'"
          @click="handleFullscreenToggle"
          class="fullscreen-button"
        >
          {{ isFullscreen ? '退出全屏' : '全屏模式' }}
        </el-button>
      </div>
    </div>

    <div class="control-group">
      <label class="control-label">数据导出</label>
      <div class="control-content">
        <el-button
          size="small"
          icon="Download"
          @click="handleExportAll"
          class="export-button"
        >
          导出全部
        </el-button>
        <el-dropdown @command="handleExportCommand" class="export-dropdown">
          <el-button size="small" icon="More">
            选择性导出
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="metrics">核心指标</el-dropdown-item>
              <el-dropdown-item command="categories">分类数据</el-dropdown-item>
              <el-dropdown-item command="trend">趋势数据</el-dropdown-item>
              <el-dropdown-item command="regions">区域数据</el-dropdown-item>
              <el-dropdown-item command="access">访问排行</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <div class="control-group">
      <label class="control-label">系统状态</label>
      <div class="control-content">
        <div class="status-indicators">
          <div class="status-item">
            <span class="status-dot" :class="systemStatus.data ? 'active' : 'inactive'"></span>
            <span class="status-text">数据状态</span>
          </div>
          <div class="status-item">
            <span class="status-dot" :class="systemStatus.network ? 'active' : 'inactive'"></span>
            <span class="status-text">网络状态</span>
          </div>
          <div class="status-item">
            <span class="status-dot" :class="systemStatus.server ? 'active' : 'inactive'"></span>
            <span class="status-text">服务器状态</span>
          </div>
        </div>
        <el-button
          size="small"
          text
          icon="Setting"
          @click="handleSystemSettings"
          class="settings-button"
        >
          系统设置
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const emit = defineEmits([
  'refresh',
  'auto-refresh-change',
  'view-mode-change',
  'fullscreen-toggle',
  'export',
  'settings'
])

// 自动刷新配置
const autoRefresh = reactive({
  enabled: false,
  interval: '60' // 默认1分钟
})

// 手动刷新状态
const manualRefresh = reactive({
  loading: false,
  lastTime: null
})

// 视图模式
const viewMode = ref('standard')

// 全屏状态
const isFullscreen = ref(false)

// 系统状态
const systemStatus = reactive({
  data: true,
  network: true,
  server: true
})

// 定时器
let refreshTimer = null

// 初始化系统状态检查
const initSystemStatus = () => {
  // 模拟系统状态检查
  checkSystemStatus()
  setInterval(checkSystemStatus, 30000) // 每30秒检查一次
}

// 检查系统状态
const checkSystemStatus = () => {
  // 模拟网络状态检查
  systemStatus.network = Math.random() > 0.05 // 95% 网络正常

  // 模拟服务器状态检查
  systemStatus.server = Math.random() > 0.02 // 98% 服务器正常

  // 数据状态通常与服务器状态一致
  systemStatus.data = systemStatus.server

  // 如果有任何状态异常，显示警告
  if (!systemStatus.data || !systemStatus.network || !systemStatus.server) {
    ElMessage.warning('部分系统服务异常，请检查系统状态')
  }
}

// 处理自动刷新开关
const handleAutoRefreshChange = (value) => {
  if (value) {
    startAutoRefresh()
    ElMessage.success('自动刷新已开启')
  } else {
    stopAutoRefresh()
    ElMessage.info('自动刷新已关闭')
  }

  emit('auto-refresh-change', { enabled: value, interval: autoRefresh.interval })
}

// 处理自动刷新间隔变化
const handleIntervalChange = (value) => {
  if (autoRefresh.enabled) {
    stopAutoRefresh()
    startAutoRefresh()
  }
}

// 开始自动刷新
const startAutoRefresh = () => {
  stopAutoRefresh() // 先停止已有定时器

  const interval = parseInt(autoRefresh.interval) * 1000
  refreshTimer = setInterval(() => {
    performRefresh()
  }, interval)
}

// 停止自动刷新
const stopAutoRefresh = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
}

// 处理手动刷新
const handleManualRefresh = () => {
  performRefresh()
}

// 执行刷新
const performRefresh = () => {
  manualRefresh.loading = true

  // 模拟刷新延迟
  setTimeout(() => {
    manualRefresh.loading = false
    manualRefresh.lastTime = new Date()

    ElMessage.success('数据刷新成功')
    emit('refresh')
  }, 1500)
}

// 处理视图模式变化
const handleViewModeChange = (value) => {
  emit('view-mode-change', value)

  // 根据视图模式调整布局
  switch (value) {
    case 'standard':
      ElMessage.info('切换到标准视图')
      break
    case 'fullscreen':
      ElMessage.info('切换到大屏视图')
      // 自动进入全屏模式
      handleFullscreenToggle()
      break
    case 'simple':
      ElMessage.info('切换到简洁视图')
      break
  }
}

// 处理全屏模式切换
const handleFullscreenToggle = () => {
  if (!document.fullscreenEnabled) {
    ElMessage.error('您的浏览器不支持全屏模式')
    return
  }

  if (!isFullscreen.value) {
    // 进入全屏
    document.documentElement.requestFullscreen().then(() => {
      isFullscreen.value = true
      ElMessage.success('已进入全屏模式')
    }).catch(err => {
      ElMessage.error(`全屏模式失败: ${err.message}`)
    })
  } else {
    // 退出全屏
    document.exitFullscreen().then(() => {
      isFullscreen.value = false
      ElMessage.info('已退出全屏模式')
    }).catch(err => {
      ElMessage.error(`退出全屏失败: ${err.message}`)
    })
  }

  emit('fullscreen-toggle', isFullscreen.value)
}

// 监听全屏变化事件
const onFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement
}

// 处理全部导出
const handleExportAll = () => {
  ElMessageBox.confirm(
    '确定要导出全部数据吗？这可能需要一些时间。',
    '导出数据',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    performExport('all')
  }).catch(() => {
    // 用户取消导出
  })
}

// 处理选择性导出
const handleExportCommand = (command) => {
  const exportTypes = {
    metrics: '核心指标数据',
    categories: '分类数据',
    trend: '趋势数据',
    regions: '区域数据',
    access: '访问排行数据'
  }

  ElMessageBox.confirm(
    `确定要导出${exportTypes[command]}吗？`,
    '导出数据',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    performExport(command)
  }).catch(() => {
    // 用户取消导出
  })
}

// 执行导出
const performExport = (type) => {
  // 模拟导出过程
  ElMessage.info(`正在导出${type === 'all' ? '全部' : '部分'}数据...`)

  setTimeout(() => {
    ElMessage.success(`数据导出成功！类型: ${type}`)
    emit('export', type)
  }, 2000)
}

// 处理系统设置
const handleSystemSettings = () => {
  ElMessage.info('打开系统设置面板')
  emit('settings')
}

// 格式化时间
const formatTime = (time) => {
  try {
    const date = new Date(time)
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch (e) {
    return time
  }
}

onMounted(() => {
  // 初始化系统状态检查
  initSystemStatus()

  // 监听全屏变化事件
  document.addEventListener('fullscreenchange', onFullscreenChange)

  // 如果配置了自动刷新，启动定时器
  if (autoRefresh.enabled) {
    startAutoRefresh()
  }
})

onBeforeUnmount(() => {
  // 清理定时器
  stopAutoRefresh()

  // 移除事件监听
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})

// 监听自动刷新配置变化
watch(
  autoRefresh,
  (newValue) => {
    if (newValue.enabled) {
      startAutoRefresh()
    } else {
      stopAutoRefresh()
    }
  },
  { deep: true }
)
</script>

<style scoped>
.system-controls {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.control-group {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
  z-index: 1000;
}

.control-label {
  font-size: 13px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
  width: 100px;
  text-align: right;
  padding-top: 4px;
  flex-shrink: 0;
}

.control-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.switch-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
}

.interval-select,
.view-mode-select {
  min-width: 120px;
}

.refresh-button,
.export-button,
.settings-button,
.fullscreen-button {
  flex-shrink: 0;
}

.last-refresh {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  font-style: italic;
}

.export-dropdown {
  flex-shrink: 0;
}

.status-indicators {
  display: flex;
  gap: 20px;
  align-items: center;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #a0a0a0;
  box-shadow: 0 0 4px rgba(160, 160, 160, 0.5);
  transition: all 0.3s ease;
}

.status-dot.active {
  background: #13ce66;
  box-shadow: 0 0 8px rgba(19, 206, 102, 0.8);
}

.status-dot.inactive {
  background: #ff4d4f;
  box-shadow: 0 0 8px rgba(255, 77, 79, 0.8);
}

.status-text {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
}

/* 自定义Element Plus组件样式 */
:deep(.el-switch) {
  --el-switch-on-color: #13ce66;
  --el-switch-off-color: #a0a0a0;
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

:deep(.el-button) {
  border-radius: 6px;
}

:deep(.el-button--primary) {
  background: rgba(84, 112, 198, 0.9);
  border-color: rgba(84, 112, 198, 0.8);
}

:deep(.el-button--primary:hover) {
  background: rgba(84, 112, 198, 1);
  border-color: rgba(84, 112, 198, 0.9);
}

:deep(.el-button--text) {
  color: rgba(255, 255, 255, 0.7);
}

:deep(.el-button--text:hover) {
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.1);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .control-group {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .control-label {
    text-align: left;
    width: auto;
    padding-top: 0;
  }

  .control-content {
    width: 100%;
  }

  .status-indicators {
    width: 100%;
    justify-content: space-between;
  }
}

@media (max-width: 768px) {
  .system-controls {
    gap: 12px;
  }

  .control-group {
    padding: 12px;
  }

  .control-content {
    gap: 12px;
  }

  .interval-select,
  .view-mode-select {
    width: 100%;
    max-width: 150px;
  }

  .status-indicators {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .status-item {
    width: 100%;
    justify-content: space-between;
  }
}
</style>