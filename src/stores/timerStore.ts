import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { TimerStatus } from '@/composables/useTimer'
import { useEventStore } from './eventStore'

export interface TimerState {
  status: TimerStatus
  currentBigEventId: string | null
  currentEventId: string | null
  remainingTime: number
  overtime: number
  currentEventIndex: number
}

export const useTimerStore = defineStore('timer', () => {
  const eventStore = useEventStore()

  // 计时器状态
  const status = ref<TimerStatus>('idle')
  const currentBigEventId = ref<string | null>(null)
  const currentEventId = ref<string | null>(null)
  const currentEventIndex = ref(0)
  const remainingTime = ref(0)
  const overtime = ref(0)

  // 当前大事件
  const currentBigEvent = computed(() => {
    if (!currentBigEventId.value) return null
    return eventStore.bigEvents.find(e => e.id === currentBigEventId.value)
  })

  // 当前小事件
  const currentEvent = computed(() => {
    if (!currentBigEvent.value) return null
    return currentBigEvent.value.smallEvents.find(e => e.id === currentEventId.value)
  })

  // 下一个小事件
  const nextEvent = computed(() => {
    if (!currentBigEvent.value) return null
    const sortedEvents = [...currentBigEvent.value.smallEvents].sort((a, b) => a.order - b.order)
    if (currentEventIndex.value + 1 < sortedEvents.length) {
      return sortedEvents[currentEventIndex.value + 1]
    }
    return null
  })

  // 是否有更多事件
  const hasMoreEvents = computed(() => {
    if (!currentBigEvent.value) return false
    return currentEventIndex.value + 1 < currentBigEvent.value.smallEvents.length
  })

  // 设置当前事件
  const setCurrentEvent = (bigEventId: string, eventIndex: number = 0) => {
    const bigEvent = eventStore.bigEvents.find(e => e.id === bigEventId)
    if (bigEvent && bigEvent.smallEvents.length > 0) {
      const sortedEvents = [...bigEvent.smallEvents].sort((a, b) => a.order - b.order)
      const event = sortedEvents[eventIndex]
      if (event) {
        currentBigEventId.value = bigEventId
        currentEventId.value = event.id
        currentEventIndex.value = eventIndex
        remainingTime.value = event.duration
        overtime.value = 0
        status.value = 'idle'
        return true
      }
    }
    return false
  }

  // 移动到下一个事件
  const moveToNextEvent = (): boolean => {
    if (!currentBigEvent.value) return false
    return setCurrentEvent(currentBigEventId.value!, currentEventIndex.value + 1)
  }

  // 更新计时器状态
  const updateStatus = (newStatus: TimerStatus) => {
    status.value = newStatus
  }

  // 更新剩余时间
  const updateRemainingTime = (time: number) => {
    remainingTime.value = time
  }

  // 更新超时时间
  const updateOvertime = (time: number) => {
    overtime.value = time
  }

  // 重置计时器
  const resetTimer = () => {
    status.value = 'idle'
    currentBigEventId.value = null
    currentEventId.value = null
    currentEventIndex.value = 0
    remainingTime.value = 0
    overtime.value = 0
  }

  // 完成当前事件并处理下一个
  const completeCurrentAndNext = (): 'next' | 'done' | 'none' => {
    if (hasMoreEvents.value) {
      return 'next'
    }
    return 'done'
  }

  return {
    status,
    currentBigEventId,
    currentEventId,
    currentEventIndex,
    remainingTime,
    overtime,
    currentBigEvent,
    currentEvent,
    nextEvent,
    hasMoreEvents,
    setCurrentEvent,
    moveToNextEvent,
    updateStatus,
    updateRemainingTime,
    updateOvertime,
    resetTimer,
    completeCurrentAndNext
  }
})