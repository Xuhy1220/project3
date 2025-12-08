// 筛选状态管理 Hook，用于统一管理筛选条件的状态、持久化和联动等

import { ref, reactive, watch, computed, onUnmounted } from 'vue'

// 定义筛选条件接口
export interface FilterState {
  dateRange: [string, string] | [];
  categories: string[];
  regions: string[];
  digitized: boolean | null;
  accessRange: [number | null, number | null];
  keyword: string;
}

// 定义筛选状态管理选项接口
interface FilterStateOptions {
  // 初始筛选条件
  initialState?: Partial<FilterState>;
  // 是否启用本地存储持久化
  persistent?: boolean;
  // 本地存储的键名
  storageKey?: string;
  // 筛选条件变化时的回调函数
  onChange?: (state: FilterState) => void;
}

// 定义筛选状态管理结果接口
interface FilterStateResult {
  // 当前筛选状态
  state: FilterState;
  // 是否有活跃的筛选条件
  hasActiveFilters: boolean;
  // 活跃筛选条件的数量
  activeFilterCount: number;
  // 设置筛选条件
  setFilter: (key: keyof FilterState, value: any) => void;
  // 批量设置筛选条件
  setFilters: (filters: Partial<FilterState>) => void;
  // 重置筛选条件到初始状态
  resetFilters: () => void;
  // 清除所有筛选条件
  clearFilters: () => void;
  // 获取活跃筛选条件的摘要
  getActiveFiltersSummary: () => Array<{
    key: keyof FilterState;
    label: string;
    value: any;
    displayValue: string;
  }>;
  // 保存筛选条件到本地存储
  saveToStorage: () => void;
  // 从本地存储加载筛选条件
  loadFromStorage: () => void;
  // 清除本地存储中的筛选条件
  clearStorage: () => void;
}

// 筛选状态管理 Hook
export function useFilterState(options: FilterStateOptions = {}): FilterStateResult {
  // 解构选项并设置默认值
  const {
    initialState = {},
    persistent = true,
    storageKey = 'archive_dashboard_filter_state',
    onChange
  } = options

  // 定义默认筛选状态
  const defaultState: FilterState = {
    dateRange: [],
    categories: [],
    regions: [],
    digitized: null,
    accessRange: [null, null],
    keyword: ''
  }

  // 合并初始状态和默认状态
  const mergeInitialState = (): FilterState => {
    return {
      ...defaultState,
      ...initialState
    }
  }

  // 响应式筛选状态
  const state = reactive<FilterState>(mergeInitialState())

  // 原始初始状态（用于重置）
  const originalInitialState = ref<FilterState>(mergeInitialState())

  // 计算是否有活跃的筛选条件
  const hasActiveFilters = computed(() => {
    return (
      state.dateRange.length > 0 ||
      state.categories.length > 0 ||
      state.regions.length > 0 ||
      state.digitized !== null ||
      (state.accessRange[0] !== null && state.accessRange[1] !== null) ||
      state.keyword !== ''
    )
  })

  // 计算活跃筛选条件的数量
  const activeFilterCount = computed(() => {
    let count = 0

    if (state.dateRange.length > 0) count++
    if (state.categories.length > 0) count++
    if (state.regions.length > 0) count++
    if (state.digitized !== null) count++
    if (state.accessRange[0] !== null && state.accessRange[1] !== null) count++
    if (state.keyword !== '') count++

    return count
  })

  // 从本地存储加载筛选条件
  const loadFromStorage = () => {
    if (!persistent) return

    try {
      const storedState = localStorage.getItem(storageKey)
      if (storedState) {
        const parsedState = JSON.parse(storedState)

        // 合并加载的状态和当前状态，只保留有效的属性
        Object.keys(parsedState).forEach((key) => {
          if (Object.prototype.hasOwnProperty.call(state, key)) {
            state[key as keyof FilterState] = parsedState[key]
          }
        })

        // 更新原始初始状态为加载的状态
        Object.assign(originalInitialState.value, parsedState)
      }
    } catch (error) {
      console.error('Failed to load filter state from storage:', error)
      // 如果加载失败，清除本地存储
      clearStorage()
    }
  }

  // 保存筛选条件到本地存储
  const saveToStorage = () => {
    if (!persistent) return

    try {
      localStorage.setItem(storageKey, JSON.stringify(state))
    } catch (error) {
      console.error('Failed to save filter state to storage:', error)
    }
  }

  // 清除本地存储中的筛选条件
  const clearStorage = () => {
    if (!persistent) return

    try {
      localStorage.removeItem(storageKey)
    } catch (error) {
      console.error('Failed to clear filter state from storage:', error)
    }
  }

  // 设置单个筛选条件
  const setFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    state[key] = value

    // 如果启用了持久化，保存到本地存储
    if (persistent) {
      saveToStorage()
    }

    // 如果有变化回调函数，调用它
    if (onChange) {
      onChange({ ...state })
    }
  }

  // 批量设置筛选条件
  const setFilters = (filters: Partial<FilterState>) => {
    Object.keys(filters).forEach((key) => {
      const k = key as keyof FilterState
      if (Object.prototype.hasOwnProperty.call(state, k)) {
        state[k] = filters[k] as FilterState[typeof k]
      }
    })

    // 如果启用了持久化，保存到本地存储
    if (persistent) {
      saveToStorage()
    }

    // 如果有变化回调函数，调用它
    if (onChange) {
      onChange({ ...state })
    }
  }

  // 重置筛选条件到初始状态
  const resetFilters = () => {
    // 重置到原始初始状态
    Object.assign(state, originalInitialState.value)

    // 如果启用了持久化，保存到本地存储
    if (persistent) {
      saveToStorage()
    }

    // 如果有变化回调函数，调用它
    if (onChange) {
      onChange({ ...state })
    }
  }

  // 清除所有筛选条件
  const clearFilters = () => {
    // 重置到默认状态
    Object.assign(state, defaultState)

    // 如果启用了持久化，保存到本地存储
    if (persistent) {
      saveToStorage()
    }

    // 如果有变化回调函数，调用它
    if (onChange) {
      onChange({ ...state })
    }
  }

  // 获取活跃筛选条件的标签
  const getFilterLabel = (key: keyof FilterState): string => {
    const labels: Record<keyof FilterState, string> = {
      dateRange: '时间范围',
      categories: '档案类型',
      regions: '区域',
      digitized: '数字化状态',
      accessRange: '访问量范围',
      keyword: '搜索关键词'
    }
    return labels[key]
  }

  // 获取活跃筛选条件的显示值
  const getFilterDisplayValue = (key: keyof FilterState, value: any): string => {
    switch (key) {
      case 'dateRange':
        if (Array.isArray(value) && value.length === 2) {
          return `${value[0]} 至 ${value[1]}`
        }
        return ''

      case 'categories':
      case 'regions':
        if (Array.isArray(value)) {
          return value.join(', ')
        }
        return ''

      case 'digitized':
        if (value === true) return '已数字化'
        if (value === false) return '未数字化'
        return ''

      case 'accessRange':
        if (Array.isArray(value) && value[0] !== null && value[1] !== null) {
          return `${value[0]} 至 ${value[1]}`
        }
        return ''

      case 'keyword':
        return value || ''

      default:
        return String(value)
    }
  }

  // 获取活跃筛选条件的摘要
  const getActiveFiltersSummary = () => {
    const summary: Array<{
      key: keyof FilterState;
      label: string;
      value: any;
      displayValue: string;
    }> = []

    Object.keys(state).forEach((key) => {
      const k = key as keyof FilterState
      const value = state[k]

      // 检查是否是活跃的筛选条件
      let isActive = false

      switch (k) {
        case 'dateRange':
          isActive = Array.isArray(value) && value.length > 0
          break

        case 'categories':
        case 'regions':
          isActive = Array.isArray(value) && value.length > 0
          break

        case 'digitized':
          isActive = value !== null
          break

        case 'accessRange':
          isActive = Array.isArray(value) && value[0] !== null && value[1] !== null
          break

        case 'keyword':
          isActive = value !== ''
          break

        default:
          isActive = Boolean(value)
      }

      // 如果是活跃的筛选条件，添加到摘要
      if (isActive) {
        summary.push({
          key: k,
          label: getFilterLabel(k),
          value: value,
          displayValue: getFilterDisplayValue(k, value)
        })
      }
    })

    return summary
  }

  // 监听筛选状态变化，自动保存到本地存储
  let saveTimer: number | null = null
  const handleStateChange = () => {
    if (!persistent) return

    // 防抖处理，避免频繁保存
    if (saveTimer) {
      clearTimeout(saveTimer)
    }

    saveTimer = window.setTimeout(() => {
      saveToStorage()
    }, 300)
  }

  // 为状态的每个属性添加监听器
  Object.keys(state).forEach((key) => {
    watch(
      () => state[key as keyof FilterState],
      () => {
        handleStateChange()

        // 如果有变化回调函数，调用它
        if (onChange) {
          onChange({ ...state })
        }
      },
      { deep: true }
    )
  })

  // 组件挂载时，从本地存储加载筛选条件
  const init = () => {
    if (persistent) {
      loadFromStorage()
    }
  }

  init()

  // 组件卸载时，清除定时器
  onUnmounted(() => {
    if (saveTimer) {
      clearTimeout(saveTimer)
      saveTimer = null
    }
  })

  // 返回结果
  return {
    state,
    hasActiveFilters,
    activeFilterCount,
    setFilter,
    setFilters,
    resetFilters,
    clearFilters,
    getActiveFiltersSummary,
    saveToStorage,
    loadFromStorage,
    clearStorage
  }
}