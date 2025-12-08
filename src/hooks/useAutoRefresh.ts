// 自动刷新 Hook，用于统一管理自动刷新的定时器、状态和配置等

import { ref, reactive, watch, computed, onUnmounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'

// 定义自动刷新配置接口
export interface AutoRefreshConfig {
  // 是否启用自动刷新
  enabled: boolean;
  // 刷新间隔（秒）
  interval: number;
  // 最大刷新次数（0 表示无限制）
  maxRefreshCount?: number;
  // 是否在组件挂载时立即刷新
  refreshOnMount?: boolean;
  // 刷新时是否显示加载状态
  showLoading?: boolean;
  // 刷新成功时的提示消息
  successMessage?: string;
  // 刷新失败时的提示消息
  errorMessage?: string;
}

// 定义自动刷新状态接口
export interface AutoRefreshState {
  // 刷新次数
  refreshCount: number;
  // 最后一次刷新时间
  lastRefreshTime: Date | null;
  // 下一次刷新时间
  nextRefreshTime: Date | null;
  // 是否正在刷新
  isRefreshing: boolean;
  // 刷新错误信息
  error: string | null;
}

// 定义自动刷新 Hook 选项接口
interface AutoRefreshOptions {
  // 初始配置
  initialConfig?: Partial<AutoRefreshConfig>;
  // 刷新数据的函数
  refreshFn: () => Promise<any>;
  // 刷新成功时的回调函数
  onSuccess?: (data: any) => void;
  // 刷新失败时的回调函数
  onError?: (error: any) => void;
  // 刷新开始时的回调函数
  onStart?: () => void;
  // 刷新结束时的回调函数
  onEnd?: () => void;
  // 配置变化时的回调函数
  onConfigChange?: (config: AutoRefreshConfig) => void;
}

// 定义自动刷新 Hook 返回结果接口
export interface AutoRefreshResult {
  // 自动刷新配置
  config: AutoRefreshConfig;
  // 自动刷新状态
  state: AutoRefreshState;
  // 是否可以刷新（配置检查）
  canRefresh: computed<boolean>;
  // 剩余时间（秒）
  remainingTime: computed<number>;
  // 设置配置
  setConfig: (config: Partial<AutoRefreshConfig>) => void;
  // 切换自动刷新状态
  toggleAutoRefresh: () => void;
  // 设置刷新间隔
  setInterval: (interval: number) => void;
  // 手动触发刷新
  manualRefresh: () => Promise<void>;
  // 启动自动刷新
  startAutoRefresh: () => void;
  // 停止自动刷新
  stopAutoRefresh: () => void;
  // 重置自动刷新状态
  resetState: () => void;
  // 计算下一次刷新时间
  calculateNextRefreshTime: () => Date | null;
  // 格式化剩余时间
  formatRemainingTime: () => string;
}

// 自动刷新 Hook
export function useAutoRefresh(options: AutoRefreshOptions): AutoRefreshResult {
  // 解构选项并设置默认值
  const {
    initialConfig = {},
    refreshFn,
    onSuccess,
    onError,
    onStart,
    onEnd,
    onConfigChange
  } = options

  // 定义默认配置
  const defaultConfig: AutoRefreshConfig = {
    enabled: false,
    interval: 60, // 默认1分钟
    maxRefreshCount: 0, // 无限制
    refreshOnMount: false,
    showLoading: true,
    successMessage: '数据刷新成功',
    errorMessage: '数据刷新失败'
  }

  // 合并初始配置和默认配置
  const mergeInitialConfig = (): AutoRefreshConfig => {
    return {
      ...defaultConfig,
      ...initialConfig
    }
  }

  // 自动刷新配置
  const config = reactive<AutoRefreshConfig>(mergeInitialConfig())

  // 自动刷新状态
  const state = reactive<AutoRefreshState>({
    refreshCount: 0,
    lastRefreshTime: null,
    nextRefreshTime: null,
    isRefreshing: false,
    error: null
  })

  // 定时器引用
  let refreshTimer: number | null = null

  // 检查是否可以刷新
  const canRefresh = computed<boolean>(() => {
    // 如果已经达到最大刷新次数，并且最大刷新次数大于0，则不能刷新
    if (config.maxRefreshCount > 0 && state.refreshCount >= config.maxRefreshCount) {
      return false
    }

    // 如果正在刷新，则不能刷新
    if (state.isRefreshing) {
      return false
    }

    return true
  })

  // 计算剩余时间（秒）
  const remainingTime = computed<number>(() => {
    if (!state.nextRefreshTime) return 0

    const now = new Date()
    const remaining = state.nextRefreshTime.getTime() - now.getTime()

    return Math.max(0, Math.floor(remaining / 1000))
  })

  // 格式化剩余时间
  const formatRemainingTime = (): string => {
    const time = remainingTime.value

    if (time <= 0) {
      return '立即刷新'
    }

    // 转换为分钟和秒
    const minutes = Math.floor(time / 60)
    const seconds = time % 60

    if (minutes > 0) {
      return `${minutes}分${seconds}秒后刷新`
    } else {
      return `${seconds}秒后刷新`
    }
  }

  // 计算下一次刷新时间
  const calculateNextRefreshTime = (): Date | null => {
    if (!config.enabled) return null

    const now = new Date()
    return new Date(now.getTime() + config.interval * 1000)
  }

  // 实际执行刷新的函数
  const performRefresh = async (isManual: boolean = false) => {
    // 检查是否可以刷新
    if (!canRefresh.value) {
      if (config.maxRefreshCount > 0 && state.refreshCount >= config.maxRefreshCount) {
        ElMessage.info('已达到最大刷新次数，自动刷新已停止')
        stopAutoRefresh()
      }
      return
    }

    // 设置刷新状态
    state.isRefreshing = true
    state.error = null

    // 如果有刷新开始回调函数，调用它
    if (onStart) {
      onStart()
    }

    try {
      // 调用刷新数据函数
      const result = await refreshFn()

      // 增加刷新次数
      state.refreshCount++

      // 更新最后刷新时间
      state.lastRefreshTime = new Date()

      // 如果是自动刷新，更新下一次刷新时间
      if (!isManual && config.enabled) {
        state.nextRefreshTime = calculateNextRefreshTime()
      }

      // 如果有成功消息，显示成功消息
      if (config.successMessage && !isManual) {
        ElMessage.success(config.successMessage)
      }

      // 如果有成功回调函数，调用它
      if (onSuccess) {
        onSuccess(result)
      }

      return result
    } catch (error: any) {
      console.error('Auto refresh failed:', error)

      // 设置错误信息
      state.error = error.message || '刷新失败'

      // 如果有错误消息，显示错误消息
      if (config.errorMessage) {
        ElMessage.error(config.errorMessage)
      }

      // 如果有错误回调函数，调用它
      if (onError) {
        onError(error)
      }

      throw error
    } finally {
      // 结束刷新状态
      state.isRefreshing = false

      // 如果有刷新结束回调函数，调用它
      if (onEnd) {
        onEnd()
      }
    }
  }

  // 手动触发刷新
  const manualRefresh = async () => {
    return performRefresh(true)
  }

  // 启动自动刷新
  const startAutoRefresh = () => {
    // 如果已经在运行，直接返回
    if (refreshTimer) return

    // 设置下一次刷新时间
    state.nextRefreshTime = calculateNextRefreshTime()

    // 创建定时器
    refreshTimer = window.setInterval(() => {
      // 检查是否可以刷新
      if (!canRefresh.value) {
        stopAutoRefresh()
        return
      }

      // 执行刷新
      performRefresh()
    }, config.interval * 1000)
  }

  // 停止自动刷新
  const stopAutoRefresh = () => {
    // 清除定时器
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }

    // 重置下一次刷新时间
    state.nextRefreshTime = null
  }

  // 设置配置
  const setConfig = (newConfig: Partial<AutoRefreshConfig>) => {
    // 合并配置
    Object.assign(config, newConfig)

    // 如果配置变化回调函数，调用它
    if (onConfigChange) {
      onConfigChange({ ...config })
    }

    // 如果启用了自动刷新，启动定时器
    if (config.enabled) {
      // 如果已经在运行，先停止再启动（以更新配置）
      if (refreshTimer) {
        stopAutoRefresh()
        startAutoRefresh()
      } else {
        startAutoRefresh()
      }
    } else {
      // 如果禁用了自动刷新，停止定时器
      stopAutoRefresh()
    }
  }

  // 切换自动刷新状态
  const toggleAutoRefresh = () => {
    config.enabled = !config.enabled
  }

  // 设置刷新间隔
  const setInterval = (interval: number) => {
    if (interval < 1) {
      ElMessage.warning('刷新间隔不能小于1秒')
      return
    }

    config.interval = interval
  }

  // 重置自动刷新状态
  const resetState = () => {
    state.refreshCount = 0
    state.lastRefreshTime = null
    state.nextRefreshTime = null
    state.isRefreshing = false
    state.error = null
  }

  // 监听配置变化，自动更新定时器
  watch(
    () => ({ ...config }), // 深度监听配置变化
    (newConfig) => {
      if (newConfig.enabled) {
        // 如果启用了自动刷新，启动定时器
        if (!refreshTimer) {
          startAutoRefresh()
        }
      } else {
        // 如果禁用了自动刷新，停止定时器
        stopAutoRefresh()
      }

      // 如果刷新间隔变化，更新定时器
      if (refreshTimer && newConfig.interval > 0) {
        stopAutoRefresh()
        startAutoRefresh()
      }

      // 如果配置变化回调函数，调用它
      if (onConfigChange) {
        onConfigChange(newConfig)
      }
    },
    { deep: true }
  )

  // 组件挂载时的处理
  const init = () => {
    // 如果配置了在组件挂载时立即刷新，执行刷新
    if (config.refreshOnMount) {
      // 使用 nextTick 确保组件已经挂载完成
      nextTick(() => {
        performRefresh(true) // 手动刷新（不显示自动刷新消息）
      })
    }

    // 如果配置了启用自动刷新，启动定时器
    if (config.enabled) {
      startAutoRefresh()
    }
  }

  init()

  // 组件卸载时的处理
  onUnmounted(() => {
    // 停止自动刷新
    stopAutoRefresh()

    // 重置状态
    resetState()
  })

  // 返回结果
  return {
    config,
    state,
    canRefresh,
    remainingTime,
    setConfig,
    toggleAutoRefresh,
    setInterval,
    manualRefresh,
    startAutoRefresh,
    stopAutoRefresh,
    resetState,
    calculateNextRefreshTime,
    formatRemainingTime
  }
}