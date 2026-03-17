import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { BigEvent, Event, TargetDateItem, TargetDateDisplay } from '@/types'

// 默认的目标日期显示选项
const defaultTargetDateDisplay: TargetDateDisplay = {
  showYears: false,
  showMonths: false,
  showDays: true,
  showHours: true,
  showMinutes: true,
  showSeconds: true
}

// 生成唯一ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export const useEventStore = defineStore('event', () => {
  // 大事件列表
  const bigEvents = ref<BigEvent[]>([])

  // 目标日期列表
  const targetDates = ref<TargetDateItem[]>([])

  // 获取所有大事件（按排序）
  const sortedBigEvents = computed(() => {
    return [...bigEvents.value].sort((a, b) => a.order - b.order)
  })

  // 获取显示在首页的目标日期（按排序）
  const visibleTargetDates = computed(() => {
    return [...targetDates.value]
      .filter(item => item.showOnHome)
      .sort((a, b) => a.order - b.order)
  })

  // 获取所有目标日期（按排序）
  const sortedTargetDates = computed(() => {
    return [...targetDates.value].sort((a, b) => a.order - b.order)
  })

  // 从 localStorage 加载
  const loadFromStorage = () => {
    const stored = localStorage.getItem('timer-big-events')
    if (stored) {
      bigEvents.value = JSON.parse(stored)
    }
    const storedTargetDates = localStorage.getItem('timer-target-dates')
    if (storedTargetDates) {
      targetDates.value = JSON.parse(storedTargetDates)
    }
  }

  // 保存到 localStorage
  const saveToStorage = () => {
    localStorage.setItem('timer-big-events', JSON.stringify(bigEvents.value))
    localStorage.setItem('timer-target-dates', JSON.stringify(targetDates.value))
  }

  // 添加大事件
  const addBigEvent = (name: string, scheduledStartTime: string | null = null): BigEvent => {
    const newEvent: BigEvent = {
      id: generateId(),
      name,
      smallEvents: [],
      order: bigEvents.value.length,
      scheduledStartTime
    }
    bigEvents.value.push(newEvent)
    saveToStorage()
    return newEvent
  }

  // 更新大事件
  const updateBigEvent = (id: string, updates: Partial<Omit<BigEvent, 'id' | 'smallEvents'>>) => {
    const index = bigEvents.value.findIndex(e => e.id === id)
    if (index !== -1) {
      bigEvents.value[index] = { ...bigEvents.value[index], ...updates }
      saveToStorage()
    }
  }

  // 删除大事件
  const deleteBigEvent = (id: string) => {
    const index = bigEvents.value.findIndex(e => e.id === id)
    if (index !== -1) {
      bigEvents.value.splice(index, 1)
      // 重新排序
      bigEvents.value.forEach((e, i) => {
        e.order = i
      })
      saveToStorage()
    }
  }

  // 添加小事件
  const addSmallEvent = (bigEventId: string, event: Omit<Event, 'id' | 'order'>): Event | null => {
    const bigEvent = bigEvents.value.find(e => e.id === bigEventId)
    if (bigEvent) {
      const newEvent: Event = {
        ...event,
        id: generateId(),
        order: bigEvent.smallEvents.length
      }
      bigEvent.smallEvents.push(newEvent)
      saveToStorage()
      return newEvent
    }
    return null
  }

  // 更新小事件
  const updateSmallEvent = (bigEventId: string, eventId: string, updates: Partial<Omit<Event, 'id'>>) => {
    const bigEvent = bigEvents.value.find(e => e.id === bigEventId)
    if (bigEvent) {
      const index = bigEvent.smallEvents.findIndex(e => e.id === eventId)
      if (index !== -1) {
        bigEvent.smallEvents[index] = { ...bigEvent.smallEvents[index], ...updates }
        saveToStorage()
      }
    }
  }

  // 删除小事件
  const deleteSmallEvent = (bigEventId: string, eventId: string) => {
    const bigEvent = bigEvents.value.find(e => e.id === bigEventId)
    if (bigEvent) {
      const index = bigEvent.smallEvents.findIndex(e => e.id === eventId)
      if (index !== -1) {
        bigEvent.smallEvents.splice(index, 1)
        // 重新排序
        bigEvent.smallEvents.forEach((e, i) => {
          e.order = i
        })
        saveToStorage()
      }
    }
  }

  // 获取小事件（按排序）
  const getSortedSmallEvents = (bigEventId: string): Event[] => {
    const bigEvent = bigEvents.value.find(e => e.id === bigEventId)
    if (bigEvent) {
      return [...bigEvent.smallEvents].sort((a, b) => a.order - b.order)
    }
    return []
  }

  // 移动小事件顺序
  const moveSmallEvent = (bigEventId: string, eventId: string, direction: 'up' | 'down') => {
    const bigEvent = bigEvents.value.find(e => e.id === bigEventId)
    if (bigEvent) {
      const sortedEvents = [...bigEvent.smallEvents].sort((a, b) => a.order - b.order)
      const index = sortedEvents.findIndex(e => e.id === eventId)
      if (index !== -1) {
        const swapIndex = direction === 'up' ? index - 1 : index + 1
        if (swapIndex >= 0 && swapIndex < sortedEvents.length) {
          const temp = sortedEvents[index].order
          sortedEvents[index].order = sortedEvents[swapIndex].order
          sortedEvents[swapIndex].order = temp
          saveToStorage()
        }
      }
    }
  }

  // ========== 目标日期管理 ==========

  // 添加目标日期
  const addTargetDate = (item: Omit<TargetDateItem, 'id' | 'order'>): TargetDateItem => {
    const newItem: TargetDateItem = {
      ...item,
      id: generateId(),
      order: targetDates.value.length
    }
    targetDates.value.push(newItem)
    saveToStorage()
    return newItem
  }

  // 更新目标日期
  const updateTargetDate = (id: string, updates: Partial<Omit<TargetDateItem, 'id'>>) => {
    const index = targetDates.value.findIndex(e => e.id === id)
    if (index !== -1) {
      targetDates.value[index] = { ...targetDates.value[index], ...updates }
      saveToStorage()
    }
  }

  // 删除目标日期
  const deleteTargetDate = (id: string) => {
    const index = targetDates.value.findIndex(e => e.id === id)
    if (index !== -1) {
      targetDates.value.splice(index, 1)
      // 重新排序
      targetDates.value.forEach((e, i) => {
        e.order = i
      })
      saveToStorage()
    }
  }

  // 移动目标日期顺序
  const moveTargetDate = (id: string, direction: 'up' | 'down') => {
    const sorted = [...targetDates.value].sort((a, b) => a.order - b.order)
    const index = sorted.findIndex(e => e.id === id)
    if (index !== -1) {
      const swapIndex = direction === 'up' ? index - 1 : index + 1
      if (swapIndex >= 0 && swapIndex < sorted.length) {
        const temp = sorted[index].order
        sorted[index].order = sorted[swapIndex].order
        sorted[swapIndex].order = temp
        saveToStorage()
      }
    }
  }

  // 初始化时加载数据
  loadFromStorage()

  return {
    bigEvents,
    targetDates,
    sortedBigEvents,
    visibleTargetDates,
    sortedTargetDates,
    addBigEvent,
    updateBigEvent,
    deleteBigEvent,
    addSmallEvent,
    updateSmallEvent,
    deleteSmallEvent,
    getSortedSmallEvents,
    moveSmallEvent,
    addTargetDate,
    updateTargetDate,
    deleteTargetDate,
    moveTargetDate,
    loadFromStorage,
    saveToStorage
  }
})