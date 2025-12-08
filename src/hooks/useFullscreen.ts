// 全屏模式 Hook，用于统一管理全屏模式的切换、状态和事件等

import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { ElMessage } from 'element-plus'

// 定义全屏模式配置接口
export interface FullscreenConfig {
  // 是否启用键盘快捷键（默认：F11）
  enableKeyboardShortcuts?: boolean;
  // 是否在全屏模式下隐藏导航栏
  hideNavigationInFullscreen?: boolean;
  // 是否在全屏模式下隐藏工具栏
  hideToolbarInFullscreen?: boolean;
  // 是否在全屏模式下自动调整布局
  autoAdjustLayoutInFullscreen?: boolean;
  // 进入全屏模式时的提示消息
  enterFullscreenMessage?: string;
  // 退出全屏模式时的提示消息
  exitFullscreenMessage?: string;
}

// 定义全屏模式 Hook 选项接口
interface FullscreenOptions {
  // 初始配置
  initialConfig?: Partial<FullscreenConfig>;
  // 进入全屏模式时的回调函数
  onEnterFullscreen?: (element: HTMLElement | null) => void;
  // 退出全屏模式时的回调函数
  onExitFullscreen?: (element: HTMLElement | null) => void;
  // 全屏模式变化时的回调函数
  onFullscreenChange?: (isFullscreen: boolean, element: HTMLElement | null) => void;
}

// 定义全屏模式 Hook 返回结果接口
export interface FullscreenResult {
  // 全屏模式配置
  config: FullscreenConfig;
  // 是否处于全屏模式
  isFullscreen: ref<boolean>;
  // 正在全屏的元素
  fullscreenElement: ref<HTMLElement | null>;
  // 进入全屏模式
  enterFullscreen: (element?: HTMLElement) => Promise<boolean>;
  // 退出全屏模式
  exitFullscreen: () => Promise<boolean>;
  // 切换全屏模式
  toggleFullscreen: (element?: HTMLElement) => Promise<boolean>;
  // 检查浏览器是否支持全屏模式
  isFullscreenSupported: () => boolean;
  // 设置配置
  setConfig: (config: Partial<FullscreenConfig>) => void;
  // 监听全屏模式变化
  listenFullscreenChanges: () => void;
  // 停止监听全屏模式变化
  stopListeningFullscreenChanges: () => void;
}

// 全屏模式 Hook
export function useFullscreen(options: FullscreenOptions = {}): FullscreenResult {
  // 解构选项并设置默认值
  const {
    initialConfig = {},
    onEnterFullscreen,
    onExitFullscreen,
    onFullscreenChange
  } = options

  // 定义默认配置
  const defaultConfig: FullscreenConfig = {
    enableKeyboardShortcuts: true,
    hideNavigationInFullscreen: true,
    hideToolbarInFullscreen: true,
    autoAdjustLayoutInFullscreen: true,
    enterFullscreenMessage: '已进入全屏模式',
    exitFullscreenMessage: '已退出全屏模式'
  }

  // 合并初始配置和默认配置
  const config: FullscreenConfig = {
    ...defaultConfig,
    ...initialConfig
  }

  // 响应式数据
  const isFullscreen = ref(false)
  const fullscreenElement = ref<HTMLElement | null>(null)

  // 事件监听器引用
  let fullscreenChangeEventListener: (() => void) | null = null
  let keyboardShortcutEventListener: (() => void) | null = null

  // 检查浏览器是否支持全屏模式
  const isFullscreenSupported = (): boolean => {
    return !!(
      document.fullscreenEnabled ||
      (document as any).webkitFullscreenEnabled ||
      (document as any).mozFullScreenEnabled ||
      (document as any).msFullscreenEnabled
    )
  }

  // 获取当前全屏元素
  const getFullscreenElement = (): HTMLElement | null => {
    return (
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement ||
      null
    )
  }

  // 进入全屏模式
  const enterFullscreen = async (element?: HTMLElement): Promise<boolean> => {
    // 如果不支持全屏模式，返回 false
    if (!isFullscreenSupported()) {
      ElMessage.error('您的浏览器不支持全屏模式')
      return false
    }

    // 如果已经在全屏模式，返回 false
    if (isFullscreen.value) {
      ElMessage.info('已经在全屏模式')
      return false
    }

    // 如果没有指定元素，使用 document.documentElement
    const targetElement = element || document.documentElement

    try {
      // 调用全屏 API
      if (targetElement.requestFullscreen) {
        await targetElement.requestFullscreen()
      } else if ((targetElement as any).webkitRequestFullscreen) {
        await (targetElement as any).webkitRequestFullscreen()
      } else if ((targetElement as any).mozRequestFullScreen) {
        await (targetElement as any).mozRequestFullScreen()
      } else if ((targetElement as any).msRequestFullscreen) {
        await (targetElement as any).msRequestFullscreen()
      } else {
        ElMessage.error('进入全屏模式失败，不支持的浏览器 API')
        return false
      }

      // 设置全屏状态
      isFullscreen.value = true
      fullscreenElement.value = targetElement

      // 如果有进入全屏回调函数，调用它
      if (onEnterFullscreen) {
        onEnterFullscreen(targetElement)
      }

      // 如果有全屏变化回调函数，调用它
      if (onFullscreenChange) {
        onFullscreenChange(true, targetElement)
      }

      // 如果有进入全屏消息，显示消息
      if (config.enterFullscreenMessage) {
        ElMessage.success(config.enterFullscreenMessage)
      }

      return true
    } catch (error: any) {
      console.error('Failed to enter fullscreen:', error)

      // 显示错误消息
      if (error.name === 'NotAllowedError') {
        ElMessage.error('进入全屏模式失败，需要用户交互')
      } else if (error.name === 'SecurityError') {
        ElMessage.error('进入全屏模式失败，安全限制')
      } else {
        ElMessage.error(`进入全屏模式失败: ${error.message}`)
      }

      return false
    }
  }

  // 退出全屏模式
  const exitFullscreen = async (): Promise<boolean> => {
    // 如果不支持全屏模式，返回 false
    if (!isFullscreenSupported()) {
      ElMessage.error('您的浏览器不支持全屏模式')
      return false
    }

    // 如果不在全屏模式，返回 false
    if (!isFullscreen.value) {
      ElMessage.info('不在全屏模式')
      return false
    }

    try {
      // 调用退出全屏 API
      if (document.exitFullscreen) {
        await document.exitFullscreen()
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen()
      } else if ((document as any).mozCancelFullScreen) {
        await (document as any).mozCancelFullScreen()
      } else if ((document as any).msExitFullscreen) {
        await (document as any).msExitFullscreen()
      } else {
        ElMessage.error('退出全屏模式失败，不支持的浏览器 API')
        return false
      }

      // 重置全屏状态
      isFullscreen.value = false
      const exitedElement = fullscreenElement.value
      fullscreenElement.value = null

      // 如果有退出全屏回调函数，调用它
      if (onExitFullscreen) {
        onExitFullscreen(exitedElement)
      }

      // 如果有全屏变化回调函数，调用它
      if (onFullscreenChange) {
        onFullscreenChange(false, exitedElement)
      }

      // 如果有退出全屏消息，显示消息
      if (config.exitFullscreenMessage) {
        ElMessage.success(config.exitFullscreenMessage)
      }

      return true
    } catch (error: any) {
      console.error('Failed to exit fullscreen:', error)

      // 显示错误消息
      ElMessage.error(`退出全屏模式失败: ${error.message}`)

      return false
    }
  }

  // 切换全屏模式
  const toggleFullscreen = async (element?: HTMLElement): Promise<boolean> => {
    if (isFullscreen.value) {
      return exitFullscreen()
    } else {
      return enterFullscreen(element)
    }
  }

  // 处理全屏模式变化事件
  const handleFullscreenChange = () => {
    const currentFullscreenElement = getFullscreenElement()
    const newIsFullscreen = !!currentFullscreenElement

    // 如果状态发生变化
    if (newIsFullscreen !== isFullscreen.value) {
      // 更新状态
      isFullscreen.value = newIsFullscreen
      fullscreenElement.value = currentFullscreenElement

      // 如果有全屏变化回调函数，调用它
      if (onFullscreenChange) {
        onFullscreenChange(newIsFullscreen, currentFullscreenElement)
      }

      // 根据新状态调用相应的回调函数
      if (newIsFullscreen) {
        if (onEnterFullscreen) {
          onEnterFullscreen(currentFullscreenElement)
        }

        // 如果有进入全屏消息，显示消息
        if (config.enterFullscreenMessage) {
          ElMessage.success(config.enterFullscreenMessage)
        }
      } else {
        if (onExitFullscreen) {
          onExitFullscreen(currentFullscreenElement)
        }

        // 如果有退出全屏消息，显示消息
        if (config.exitFullscreenMessage) {
          ElMessage.success(config.exitFullscreenMessage)
        }
      }
    }
  }

  // 处理键盘快捷键
  const handleKeyboardShortcuts = (event: KeyboardEvent) => {
    // 如果没有启用键盘快捷键，返回
    if (!config.enableKeyboardShortcuts) return

    // 检查是否按下了 F11 键
    if (event.key === 'F11') {
      // 阻止默认行为
      event.preventDefault()

      // 切换全屏模式
      toggleFullscreen()
    }
  }

  // 监听全屏模式变化
  const listenFullscreenChanges = () => {
    // 如果已经在监听，返回
    if (fullscreenChangeEventListener) return

    // 添加全屏变化事件监听器
    fullscreenChangeEventListener = handleFullscreenChange
    document.addEventListener('fullscreenchange', fullscreenChangeEventListener)
    document.addEventListener('webkitfullscreenchange', fullscreenChangeEventListener)
    document.addEventListener('mozfullscreenchange', fullscreenChangeEventListener)
    document.addEventListener('MSFullscreenChange', fullscreenChangeEventListener)

    // 如果启用了键盘快捷键，添加键盘事件监听器
    if (config.enableKeyboardShortcuts) {
      keyboardShortcutEventListener = handleKeyboardShortcuts
      document.addEventListener('keydown', keyboardShortcutEventListener as any)
    }
  }

  // 停止监听全屏模式变化
  const stopListeningFullscreenChanges = () => {
    // 移除全屏变化事件监听器
    if (fullscreenChangeEventListener) {
      document.removeEventListener('fullscreenchange', fullscreenChangeEventListener)
      document.removeEventListener('webkitfullscreenchange', fullscreenChangeEventListener)
      document.removeEventListener('mozfullscreenchange', fullscreenChangeEventListener)
      document.removeEventListener('MSFullscreenChange', fullscreenChangeEventListener)
      fullscreenChangeEventListener = null
    }

    // 移除键盘事件监听器
    if (keyboardShortcutEventListener) {
      document.removeEventListener('keydown', keyboardShortcutEventListener as any)
      keyboardShortcutEventListener = null
    }
  }

  // 设置配置
  const setConfig = (newConfig: Partial<FullscreenConfig>) => {
    // 合并配置
    Object.assign(config, newConfig)

    // 如果键盘快捷键配置变化，更新事件监听器
    if (newConfig.enableKeyboardShortcuts !== undefined) {
      if (newConfig.enableKeyboardShortcuts) {
        // 添加键盘事件监听器
        if (!keyboardShortcutEventListener) {
          keyboardShortcutEventListener = handleKeyboardShortcuts
          document.addEventListener('keydown', keyboardShortcutEventListener as any)
        }
      } else {
        // 移除键盘事件监听器
        if (keyboardShortcutEventListener) {
          document.removeEventListener('keydown', keyboardShortcutEventListener as any)
          keyboardShortcutEventListener = null
        }
      }
    }
  }

  // 初始化全屏状态
  const initFullscreenState = () => {
    const currentFullscreenElement = getFullscreenElement()
    isFullscreen.value = !!currentFullscreenElement
    fullscreenElement.value = currentFullscreenElement
  }

  // 组件挂载时的处理
  onMounted(() => {
    // 初始化全屏状态
    initFullscreenState()

    // 开始监听全屏模式变化
    listenFullscreenChanges()
  })

  // 组件卸载时的处理
  onBeforeUnmount(() => {
    // 停止监听全屏模式变化
    stopListeningFullscreenChanges()
  })

  // 返回结果
  return {
    config,
    isFullscreen,
    fullscreenElement,
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen,
    isFullscreenSupported,
    setConfig,
    listenFullscreenChanges,
    stopListeningFullscreenChanges
  }
}