import { ref, computed, watch, onUnmounted, type Ref } from 'vue'

export type TimerStatus = 'idle' | 'running' | 'paused' | 'overtime' | 'completed' | 'waiting'

export interface UseTimerOptions {
  /** 初始时间（秒） */
  initialTime: Ref<number>
  /** 是否为弹性模式 */
  isFlexible: Ref<boolean>
  /** 时间结束回调 */
  onTimeEnd?: () => void
  /** 完成回调 */
  onComplete?: () => void
}

export interface UseTimerReturn {
  /** 当前状态 */
  status: Ref<TimerStatus>
  /** 剩余时间（秒，负数表示超时） */
  remainingTime: Ref<number>
  /** 超时时长（秒） */
  overtime: Ref<number>
  /** 格式化的剩余时间 */
  formattedTime: Ref<string>
  /** 超时格式化时间 */
  formattedOvertime: Ref<string>
  /** 开始计时 */
  start: () => void
  /** 暂停计时 */
  pause: () => void
  /** 继续计时 */
  resume: () => void
  /** 完成当前事件 */
  complete: () => void
  /** 重置计时器 */
  reset: () => void
  /** 设置新的时间 */
  setTime: (seconds: number) => void
}

export function useTimer(options: UseTimerOptions): UseTimerReturn {
  const { initialTime, isFlexible, onTimeEnd, onComplete } = options

  const status = ref<TimerStatus>('idle')
  const remainingTime = ref(0)
  const overtime = ref(0)
  const startTime = ref<number | null>(null)
  const pausedRemainingTime = ref<number | null>(null)

  let intervalId: number | null = null

  // 格式化时间
  const formatTime = (seconds: number): string => {
    const absSeconds = Math.abs(seconds)
    const hours = Math.floor(absSeconds / 3600)
    const minutes = Math.floor((absSeconds % 3600) / 60)
    const secs = absSeconds % 60

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const formattedTime = computed(() => formatTime(remainingTime.value))
  const formattedOvertime = computed(() => formatTime(overtime.value))

  // 清除计时器
  const clearTimer = () => {
    if (intervalId !== null) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  // 更新计时器
  const tick = () => {
    if (status.value !== 'running') return

    const elapsed = Math.floor((Date.now() - startTime.value!) / 1000)
    const newRemaining = initialTime.value - elapsed

    if (newRemaining > 0) {
      remainingTime.value = newRemaining
    } else {
      // 时间到
      if (isFlexible.value) {
        // 弹性模式：进入超时状态
        status.value = 'overtime'
        remainingTime.value = 0
        overtime.value = Math.abs(newRemaining)
        onTimeEnd?.()
      } else {
        // 非弹性模式：自动完成
        status.value = 'completed'
        remainingTime.value = 0
        clearTimer()
        onComplete?.()
      }
    }
  }

  // 更新超时计时
  const tickOvertime = () => {
    if (status.value !== 'overtime') return

    const elapsed = Math.floor((Date.now() - startTime.value!) / 1000)
    overtime.value = elapsed - initialTime.value
  }

  // 开始计时
  const start = () => {
    if (status.value === 'idle' || status.value === 'completed') {
      remainingTime.value = initialTime.value
      overtime.value = 0
      startTime.value = Date.now()
      status.value = 'running'
      clearTimer()
      intervalId = window.setInterval(() => {
        tick()
        if (status.value === 'overtime') {
          tickOvertime()
        }
      }, 100)
    }
  }

  // 暂停计时
  const pause = () => {
    if (status.value === 'running' || status.value === 'overtime') {
      pausedRemainingTime.value = remainingTime.value
      status.value = 'paused'
      clearTimer()
    }
  }

  // 继续计时
  const resume = () => {
    if (status.value === 'paused' && pausedRemainingTime.value !== null) {
      const pausedOvertime = overtime.value
      startTime.value = Date.now() - ((initialTime.value - pausedRemainingTime.value) + pausedOvertime) * 1000
      status.value = pausedOvertime > 0 ? 'overtime' : 'running'
      pausedRemainingTime.value = null
      clearTimer()
      intervalId = window.setInterval(() => {
        tick()
        if (status.value === 'overtime') {
          tickOvertime()
        }
      }, 100)
    }
  }

  // 完成当前事件
  const complete = () => {
    if (status.value === 'running' || status.value === 'paused' || status.value === 'overtime') {
      status.value = 'completed'
      clearTimer()
      onComplete?.()
    }
  }

  // 重置计时器
  const reset = () => {
    clearTimer()
    status.value = 'idle'
    remainingTime.value = initialTime.value
    overtime.value = 0
    startTime.value = null
    pausedRemainingTime.value = null
  }

  // 设置新的时间
  const setTime = (seconds: number) => {
    if (status.value === 'idle' || status.value === 'completed') {
      remainingTime.value = seconds
    }
  }

  // 监听 initialTime 变化
  watch(initialTime, (newTime) => {
    if (status.value === 'idle' || status.value === 'completed') {
      remainingTime.value = newTime
    }
  })

  // 组件卸载时清理
  onUnmounted(() => {
    clearTimer()
  })

  return {
    status,
    remainingTime,
    overtime,
    formattedTime,
    formattedOvertime,
    start,
    pause,
    resume,
    complete,
    reset,
    setTime
  }
}