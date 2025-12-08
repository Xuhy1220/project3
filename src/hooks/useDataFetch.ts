// 数据获取 Hook，用于统一管理数据获取、加载状态、错误处理等

import { ref, reactive, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'

// 定义数据获取选项接口
interface DataFetchOptions<T> {
  // 数据获取函数
  fetchFn: (...args: any[]) => Promise<T>;
  // 自动刷新间隔（毫秒），0 表示不自动刷新
  refreshInterval?: number;
  // 是否立即获取数据
  immediate?: boolean;
  // 是否启用缓存
  cache?: boolean;
  // 缓存键（用于 localStorage）
  cacheKey?: string;
  // 错误处理函数
  onError?: (error: any) => void;
  // 数据转换函数
  transform?: (data: T) => any;
}

// 定义返回结果接口
interface DataFetchResult<T> {
  // 数据
  data: T | null;
  // 加载状态
  loading: boolean;
  // 错误信息
  error: string | null;
  // 最后更新时间
  lastUpdated: Date | null;
  // 刷新数据
  refresh: (...args: any[]) => Promise<void>;
  // 重置数据
  reset: () => void;
  // 手动设置数据
  setData: (data: T) => void;
}

// 数据获取 Hook
export function useDataFetch<T = any>(options: DataFetchOptions<T>): DataFetchResult<T> {
  // 解构选项并设置默认值
  const {
    fetchFn,
    refreshInterval = 0,
    immediate = true,
    cache = false,
    cacheKey = '',
    onError,
    transform
  } = options

  // 响应式数据
  const data = ref<T | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const lastUpdated = ref<Date | null>(null)

  // 定时器引用
  let refreshTimer = null

  // 从缓存获取数据
  const loadFromCache = () => {
    if (!cache || !cacheKey) return null

    try {
      const cachedData = localStorage.getItem(cacheKey)
      if (cachedData) {
        const parsedData = JSON.parse(cachedData)
        // 检查缓存是否过期（30分钟）
        if (parsedData.timestamp && Date.now() - parsedData.timestamp < 30 * 60 * 1000) {
          return parsedData.data
        }
      }
    } catch (e) {
      console.error('Failed to load data from cache:', e)
      // 如果缓存加载失败，清除缓存
      if (cacheKey) {
        localStorage.removeItem(cacheKey)
      }
    }
    return null
  }

  // 保存数据到缓存
  const saveToCache = (dataToCache: T) => {
    if (!cache || !cacheKey) return

    try {
      const cacheData = {
        data: dataToCache,
        timestamp: Date.now()
      }
      localStorage.setItem(cacheKey, JSON.stringify(cacheData))
    } catch (e) {
      console.error('Failed to save data to cache:', e)
    }
  }

  // 清除缓存
  const clearCache = () => {
    if (!cacheKey) return

    try {
      localStorage.removeItem(cacheKey)
    } catch (e) {
      console.error('Failed to clear cache:', e)
    }
  }

  // 实际获取数据的函数
  const fetchData = async (...args: any[]) => {
    // 如果正在加载，直接返回
    if (loading.value) return

    // 重置错误状态
    error.value = null

    // 开始加载
    loading.value = true

    try {
      // 尝试从缓存获取数据
      const cachedData = loadFromCache()
      if (cachedData !== null) {
        data.value = cachedData
        loading.value = false
        lastUpdated.value = new Date()
        return
      }

      // 调用数据获取函数
      let result = await fetchFn(...args)

      // 如果有数据转换函数，转换数据
      if (transform) {
        result = transform(result)
      }

      // 设置数据
      data.value = result

      // 保存数据到缓存
      saveToCache(result)

      // 更新最后更新时间
      lastUpdated.value = new Date()

      // 显示成功消息
      ElMessage.success('数据获取成功')
    } catch (err: any) {
      console.error('Failed to fetch data:', err)

      // 设置错误信息
      error.value = err.message || '数据获取失败'

      // 如果有自定义错误处理函数，调用它
      if (onError) {
        onError(err)
      } else {
        // 显示错误消息
        ElMessage.error(error.value)
      }

      // 如果有缓存数据，使用缓存数据
      const cachedData = loadFromCache()
      if (cachedData !== null) {
        data.value = cachedData
        ElMessage.info('使用缓存数据')
      }
    } finally {
      // 结束加载
      loading.value = false
    }
  }

  // 刷新数据
  const refresh = async (...args: any[]) => {
    // 清除缓存
    clearCache()
    // 重新获取数据
    await fetchData(...args)
  }

  // 重置数据
  const reset = () => {
    data.value = null
    error.value = null
    lastUpdated.value = null
  }

  // 手动设置数据
  const setData = (newData: T) => {
    data.value = newData
    lastUpdated.value = new Date()
    saveToCache(newData)
  }

  // 启动自动刷新
  const startAutoRefresh = () => {
    stopAutoRefresh() // 先停止已有定时器

    const interval = parseInt(refreshInterval) * 1000
    refreshTimer = window.setInterval(() => {
      fetchData()
    }, interval)
  }

  // 停止自动刷新
  const stopAutoRefresh = () => {
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }
  }

  // 监听自动刷新配置变化
  watch(
    () => refreshInterval,
    (newInterval) => {
      stopAutoRefresh()
      if (newInterval > 0) {
        startAutoRefresh()
      }
    }
  )

  // 组件挂载时的处理
  if (immediate) {
    // 立即获取数据
    fetchData()
    // 如果有自动刷新间隔，启动自动刷新
    if (refreshInterval > 0) {
      startAutoRefresh()
    }
  }

  // 组件卸载时的处理
  onUnmounted(() => {
    stopAutoRefresh()
  })

  // 返回结果
  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
    reset,
    setData
  }
}

// 批量数据获取 Hook
export function useBatchDataFetch<
  T extends Record<string, (...args: any[]) => Promise<any>>
>(
  fetchFunctions: T,
  options: Omit<DataFetchOptions<any>, 'fetchFn'> = {}
) {
  // 解构选项并设置默认值
  const {
    refreshInterval = 0,
    immediate = true,
    cache = false,
    onError,
    transform
  } = options

  // 存储每个数据获取函数的结果
  const results = reactive<{
    [K in keyof T]: {
      data: any;
      loading: boolean;
      error: string | null;
      lastUpdated: Date | null;
    };
  }>({})

  // 存储每个数据获取的 Hook 实例
  const fetchHooks: {
    [K in keyof T]: ReturnType<typeof useDataFetch<any>>;
  } = {}

  // 初始化每个数据获取函数的结果
  Object.keys(fetchFunctions).forEach((key) => {
    const k = key as keyof T
    results[k] = {
      data: null,
      loading: false,
      error: null,
      lastUpdated: null
    }

    // 创建数据获取 Hook 实例
    fetchHooks[k] = useDataFetch<any>({
      fetchFn: fetchFunctions[k],
      refreshInterval: 0, // 批量刷新由外部控制
      immediate: false, // 立即获取由外部控制
      cache: cache,
      cacheKey: `${key}_cache`,
      onError: onError,
      transform: transform
    })

    // 监听 Hook 实例的数据变化
    watch(
      () => fetchHooks[k].data.value,
      (newData) => {
        results[k].data = newData
      }
    )

    watch(
      () => fetchHooks[k].loading.value,
      (newLoading) => {
        results[k].loading = newLoading
      }
    )

    watch(
      () => fetchHooks[k].error.value,
      (newError) => {
        results[k].error = newError
      }
    )

    watch(
      () => fetchHooks[k].lastUpdated.value,
      (newLastUpdated) => {
        results[k].lastUpdated = newLastUpdated
      }
    )
  })

  // 批量获取数据
  const fetchAll = async () => {
    const promises = Object.keys(fetchHooks).map((key) => {
      const k = key as keyof T
      return fetchHooks[k].fetchData()
    })

    await Promise.all(promises)
  }

  // 批量刷新数据
  const refreshAll = async () => {
    const promises = Object.keys(fetchHooks).map((key) => {
      const k = key as keyof T
      return fetchHooks[k].refresh()
    })

    await Promise.all(promises)
  }

  // 刷新指定的数据
  const refreshByKey = async <K extends keyof T>(key: K) => {
    await fetchHooks[key].refresh()
  }

  // 获取指定数据的状态
  const getStatusByKey = <K extends keyof T>(key: K) => {
    return {
      loading: results[key].loading,
      error: results[key].error,
      lastUpdated: results[key].lastUpdated
    }
  }

  // 启动自动刷新
  const startAutoRefresh = () => {
    if (refreshInterval <= 0) return

    // 清除可能存在的定时器
    if (window.batchRefreshTimer) {
      clearInterval(window.batchRefreshTimer)
    }

    // 设置新的定时器
    window.batchRefreshTimer = window.setInterval(() => {
      fetchAll()
    }, refreshInterval)
  }

  // 停止自动刷新
  const stopAutoRefresh = () => {
    if (window.batchRefreshTimer) {
      clearInterval(window.batchRefreshTimer)
      delete window.batchRefreshTimer
    }
  }

  // 组件挂载时的处理
  if (immediate) {
    // 立即获取所有数据
    fetchAll()
    // 如果有自动刷新间隔，启动自动刷新
    if (refreshInterval > 0) {
      startAutoRefresh()
    }
  }

  // 组件卸载时的处理
  onUnmounted(() => {
    stopAutoRefresh()
  })

  // 返回结果
  return {
    results,
    fetchAll,
    refreshAll,
    refreshByKey,
    getStatusByKey,
    startAutoRefresh,
    stopAutoRefresh
  }
}

// 扩展 Window 接口，添加 batchRefreshTimer 属性
declare global {
  interface Window {
    batchRefreshTimer?: number;
  }
}