<template>
  <div class="home-view">
    <!-- 计时中状态 -->
    <template v-if="currentBigEvent && status !== 'idle' && status !== 'waiting' && status !== 'finished'">
      <div class="timer-layout">
        <!-- 左侧：计时大屏 -->
        <div class="timer-main">
          <div class="timer-card">
            <!-- 顶部信息 -->
            <div class="timer-header">
              <div class="big-event-title">
                <span class="big-event-label">正在进行</span>
                <h2>{{ currentBigEvent.name }}</h2>
              </div>
              <div class="system-time">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                {{ formattedSystemTime }}
              </div>
            </div>

            <!-- 当前事件信息 -->
            <div class="current-event-info">
              <div class="event-step">
                <span class="step-current">{{ currentStep }}</span>
                <span class="step-divider">/</span>
                <span class="step-total">{{ totalSteps }}</span>
              </div>
              <h3 class="event-name">{{ currentEvent?.name }}</h3>
              <div class="event-meta">
                <span class="event-type" :class="currentEvent?.isFlexible ? 'flexible' : 'non-flexible'">
                  {{ currentEvent?.isFlexible ? '弹性模式' : '非弹性模式' }}
                </span>
                <span class="event-duration">{{ formatDuration(currentEvent?.duration || 0) }}</span>
              </div>
            </div>

            <!-- 倒计时大屏 -->
            <div class="countdown-display">
              <div class="countdown-main" :class="countdownClass">
                <span class="countdown-label">
                  {{ status === 'ready' ? '等待开始' : (status === 'overtime' ? '已超时' : '剩余时间') }}
                </span>
                <div class="countdown-time">{{ formattedCountdown }}</div>
                <div v-if="status === 'overtime'" class="overtime-info">
                  <span class="overtime-time">+{{ formattedOvertime }}</span>
                </div>
                <div v-if="status === 'paused'" class="paused-badge">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16"></rect>
                    <rect x="14" y="4" width="4" height="16"></rect>
                  </svg>
                  已暂停
                </div>
                <div v-if="status === 'ready'" class="ready-badge">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  点击下方开始按钮
                </div>
              </div>
            </div>

            <!-- 备注区域 -->
            <div class="note-section">
              <div v-if="currentEvent?.note" class="note-reminder">
                <div class="note-reminder-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                  </svg>
                </div>
                <div class="note-reminder-content">
                  <span class="note-reminder-label">注意事项</span>
                  <p class="note-reminder-text">{{ currentEvent.note }}</p>
                </div>
              </div>
            </div>

            <!-- 统计信息 -->
            <div class="stats-section">
              <div class="stats-grid">
                <div class="stat-item">
                  <span class="stat-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="9 11 12 14 22 4"></polyline>
                      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                    </svg>
                  </span>
                  <div class="stat-info">
                    <span class="stat-value">{{ completedCount }}/{{ totalSteps }}</span>
                    <span class="stat-label">已完成事件</span>
                  </div>
                </div>
                <div class="stat-item">
                  <span class="stat-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                  </span>
                  <div class="stat-info">
                    <span class="stat-value">{{ formatDuration(elapsedTime) }}/{{ formatDuration(totalDuration) }}</span>
                    <span class="stat-label">已用时间</span>
                  </div>
                </div>
                <div class="stat-item">
                  <span class="stat-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M12 20V10"></path>
                      <path d="M18 20V4"></path>
                      <path d="M6 20v-4"></path>
                    </svg>
                  </span>
                  <div class="stat-info">
                    <span class="stat-value">{{ overallProgress }}%</span>
                    <span class="stat-label">整体进度</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 进度条 -->
            <div class="progress-section">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
              </div>
              <div class="progress-info">
                <span>当前事件进度</span>
                <span>{{ progressPercent }}%</span>
              </div>
            </div>

            <!-- 控制按钮 -->
            <div class="control-buttons">
              <!-- 就绪状态：等待开始 -->
              <template v-if="status === 'ready'">
                <button class="btn btn-primary btn-lg" @click="doStartTimer">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                  开始
                </button>
                <button class="btn btn-danger btn-lg" @click="handleFinish">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                  结束全部
                </button>
              </template>

              <template v-else-if="status === 'running' || status === 'overtime'">
                <button class="btn btn-secondary btn-lg" @click="handlePause">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16"></rect>
                    <rect x="14" y="4" width="4" height="16"></rect>
                  </svg>
                  暂停
                </button>
                <button
                  v-if="currentEvent?.isFlexible || status === 'overtime'"
                  class="btn btn-success btn-lg"
                  @click="handleComplete"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  完成
                </button>
                <button v-if="hasNext" class="btn btn-primary btn-lg" @click="handleNext">
                  下一个
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
              </template>

              <template v-else-if="status === 'paused'">
                <button class="btn btn-primary btn-lg" @click="handleResume">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                  继续
                </button>
                <button class="btn btn-secondary btn-lg" @click="handleReset">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                    <path d="M3 3v5h5"></path>
                  </svg>
                  重置
                </button>
              </template>

              <button v-if="status !== 'ready'" class="btn btn-danger btn-lg" @click="handleFinish">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
                结束全部
              </button>
            </div>
          </div>
        </div>

        <!-- 右侧：事件列表 -->
        <div class="events-sidebar">
          <div class="sidebar-header">
            <h4>事件列表</h4>
            <span class="event-count">{{ totalSteps }} 个事件</span>
          </div>
          <div class="events-list">
            <div
              v-for="(event, index) in sortedEvents"
              :key="event.id"
              class="event-item"
              :class="{
                active: event.id === currentEventId,
                completed: index < currentIndex,
                upcoming: index > currentIndex
              }"
            >
              <div class="event-item-number">{{ index + 1 }}</div>
              <div class="event-item-content">
                <span class="event-item-name">{{ event.name }}</span>
                <span class="event-item-duration">{{ formatDuration(event.duration) }}</span>
              </div>
              <div v-if="event.id === currentEventId" class="event-item-indicator"></div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 等待开始时间 -->
    <template v-else-if="currentBigEvent && status === 'waiting'">
      <div class="waiting-container">
        <div class="waiting-card">
          <div class="waiting-icon">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <h2>等待开始</h2>
          <p class="waiting-event-name">{{ currentBigEvent.name }}</p>

          <div class="countdown-to-start">
            <span class="countdown-label">距离开始还有</span>
            <span class="countdown-time">{{ formatCountdown(waitingSeconds) }}</span>
          </div>

          <div class="scheduled-time">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            计划开始时间: {{ currentBigEvent.scheduledStartTime }}
          </div>

          <div class="waiting-actions">
            <button class="btn btn-primary btn-lg" @click="startNow">
              立即开始
            </button>
            <button class="btn btn-secondary btn-sm" @click="cancelWaiting">
              取消等待
            </button>
          </div>
        </div>
      </div>
    </template>

    <!-- 完成庆祝页面 -->
    <template v-else-if="status === 'finished'">
      <div class="finished-container">
        <div class="finished-card">
          <div class="celebration-icon">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"></path>
            </svg>
          </div>
          <h1 class="celebration-title">太棒了！</h1>
          <p class="celebration-subtitle">你完成了所有任务</p>
          <p class="celebration-event-name">{{ finishedBigEventName }}</p>

          <div class="finished-stats">
            <div class="finished-stat">
              <span class="finished-stat-value">{{ finishedEventCount }}</span>
              <span class="finished-stat-label">完成任务</span>
            </div>
            <div class="finished-stat">
              <span class="finished-stat-value">{{ formatDuration(actualDuration) }}</span>
              <span class="finished-stat-label">实际用时</span>
            </div>
            <div class="finished-stat">
              <span class="finished-stat-value">{{ formatDuration(finishedTotalDuration) }}</span>
              <span class="finished-stat-label">计划用时</span>
            </div>
            <div v-if="totalOvertime > 0" class="finished-stat overtime">
              <span class="finished-stat-value">+{{ formatDuration(totalOvertime) }}</span>
              <span class="finished-stat-label">超时</span>
            </div>
          </div>

          <div class="celebration-message">
            <p v-if="totalOvertime === 0">完美！准时完成所有任务，继续保持！</p>
            <p v-else-if="totalOvertime < 300">不错！虽然有点小超时，但你还是坚持完成了！</p>
            <p v-else>辛苦了！虽然超时了，但完成就是胜利！</p>
          </div>

          <div class="finished-actions">
            <button class="btn btn-primary btn-lg" @click="backToHome">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              返回首页
            </button>
          </div>
        </div>
      </div>
    </template>

    <!-- 事件列表首页 -->
    <template v-else>
      <div class="events-home">
        <div class="page-header">
          <div class="header-title">
            <h1>计时器</h1>
            <p>选择一个事件开始计时</p>
          </div>
          <button class="btn btn-secondary" @click="$emit('goManage')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
            管理事件
          </button>
        </div>

        <!-- 目标日期倒计时 -->
        <div v-if="targetDateCountdowns.length > 0" class="target-dates-section">
          <div
            v-for="item in targetDateCountdowns"
            :key="item.id"
            class="target-date-card"
          >
            <div class="target-date-header">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <span class="target-date-name">{{ item.name }}</span>
            </div>
            <div v-if="item.countdown" class="target-date-countdown">
              <div v-if="item.display.showYears" class="countdown-unit">
                <span class="countdown-value">{{ item.countdown.years }}</span>
                <span class="countdown-label">年</span>
              </div>
              <div v-if="item.display.showMonths" class="countdown-unit">
                <span class="countdown-value">{{ item.countdown.months }}</span>
                <span class="countdown-label">月</span>
              </div>
              <div v-if="item.display.showDays" class="countdown-unit">
                <span class="countdown-value">{{ item.countdown.days }}</span>
                <span class="countdown-label">天</span>
              </div>
              <div v-if="item.display.showHours" class="countdown-unit">
                <span class="countdown-value">{{ item.countdown.hours.toString().padStart(2, '0') }}</span>
                <span class="countdown-label">时</span>
              </div>
              <div v-if="item.display.showMinutes" class="countdown-unit">
                <span class="countdown-value">{{ item.countdown.minutes.toString().padStart(2, '0') }}</span>
                <span class="countdown-label">分</span>
              </div>
              <div v-if="item.display.showSeconds" class="countdown-unit">
                <span class="countdown-value">{{ item.countdown.seconds.toString().padStart(2, '0') }}</span>
                <span class="countdown-label">秒</span>
              </div>
            </div>
            <div v-else class="target-date-passed">
              已到达
            </div>
          </div>
        </div>

        <div v-if="sortedBigEvents.length === 0" class="empty-state">
          <div class="empty-icon">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <h3>暂无事件</h3>
          <p>点击右上角"管理事件"创建您的第一个计时事件</p>
        </div>

        <div v-else class="big-event-grid">
          <div
            v-for="bigEvent in sortedBigEvents"
            :key="bigEvent.id"
            class="big-event-card"
          >
            <div class="card-header">
              <h3>{{ bigEvent.name }}</h3>
              <span v-if="bigEvent.scheduledStartTime" class="scheduled-badge">
                {{ bigEvent.scheduledStartTime }}
              </span>
            </div>

            <div class="card-stats">
              <div class="stat">
                <span class="stat-value">{{ bigEvent.smallEvents.length }}</span>
                <span class="stat-label">个事件</span>
              </div>
              <div class="stat">
                <span class="stat-value">{{ formatDuration(getTotalDuration(bigEvent)) }}</span>
                <span class="stat-label">总时长</span>
              </div>
            </div>

            <div class="card-preview" v-if="bigEvent.smallEvents.length > 0">
              <div
                v-for="(event, index) in getPreviewEvents(bigEvent.smallEvents)"
                :key="event.id"
                class="preview-item"
              >
                <span class="preview-order">{{ index + 1 }}</span>
                <span class="preview-name">{{ event.name }}</span>
                <span class="preview-duration">{{ formatDuration(event.duration) }}</span>
              </div>
              <div v-if="bigEvent.smallEvents.length > 3" class="preview-more">
                +{{ bigEvent.smallEvents.length - 3 }} 更多事件
              </div>
            </div>

            <button
              class="btn btn-primary btn-lg start-btn"
              @click="startBigEvent(bigEvent)"
              :disabled="bigEvent.smallEvents.length === 0"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              开始计时
            </button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted, onMounted } from 'vue'
import { useEventStore } from '@/stores/eventStore'
import type { TimerStatus, BigEvent, Event } from '@/types'

const emit = defineEmits<{
  goManage: []
}>()

const eventStore = useEventStore()

// 系统时间
const systemTime = ref(new Date())
let systemTimeInterval: number | null = null

onMounted(() => {
  systemTimeInterval = window.setInterval(() => {
    systemTime.value = new Date()
  }, 1000)
})

// 计时器状态
const status = ref<TimerStatus>('idle')
const remainingTime = ref(0)
const overtime = ref(0)
const currentEventId = ref<string | null>(null)
const currentBigEventId = ref<string | null>(null)
const currentIndex = ref(0)
const startTime = ref<number | null>(null)
const pausedElapsed = ref<number | null>(null)
const waitingSeconds = ref(0)

// 完成统计
const totalStartTime = ref<number | null>(null)  // 整个任务开始时间
const finishTime = ref<number | null>(null)       // 完成时间
const totalOvertime = ref(0)                      // 总超时时间

let intervalId: number | null = null
let waitingIntervalId: number | null = null

// 格式化系统时间
const formattedSystemTime = computed(() => {
  const hours = systemTime.value.getHours().toString().padStart(2, '0')
  const minutes = systemTime.value.getMinutes().toString().padStart(2, '0')
  const seconds = systemTime.value.getSeconds().toString().padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
})

// 排序后的大事件
const sortedBigEvents = computed(() => eventStore.sortedBigEvents)

// 当前大事件
const currentBigEvent = computed(() => {
  if (!currentBigEventId.value) return null
  return eventStore.bigEvents.find(e => e.id === currentBigEventId.value)
})

// 当前事件
const currentEvent = computed(() => {
  if (!currentBigEvent.value || !currentEventId.value) return null
  return currentBigEvent.value.smallEvents.find(e => e.id === currentEventId.value)
})

// 排序后的小事件
const sortedEvents = computed(() => {
  if (!currentBigEvent.value) return []
  return [...currentBigEvent.value.smallEvents].sort((a, b) => a.order - b.order)
})

// 当前步骤
const currentStep = computed(() => currentIndex.value + 1)
const totalSteps = computed(() => sortedEvents.value.length)

// 是否有下一个
const hasNext = computed(() => currentIndex.value < sortedEvents.value.length - 1)

// 已完成事件数
const completedCount = computed(() => currentIndex.value)

// 总时长
const totalDuration = computed(() => {
  if (!currentBigEvent.value) return 0
  return currentBigEvent.value.smallEvents.reduce((sum, e) => sum + e.duration, 0)
})

// 已用时间（包括已完成事件的时间 + 当前事件已用时间）
const elapsedTime = computed(() => {
  if (!currentBigEvent.value || !currentEvent.value) return 0
  // 已完成事件的总时间
  const completedTime = sortedEvents.value
    .slice(0, currentIndex.value)
    .reduce((sum, e) => sum + e.duration, 0)
  // 当前事件已用时间
  const currentElapsed = currentEvent.value.duration - remainingTime.value
  return completedTime + Math.max(0, currentElapsed)
})

// 整体进度
const overallProgress = computed(() => {
  if (totalDuration.value === 0) return 0
  return Math.min(100, Math.round((elapsedTime.value / totalDuration.value) * 100))
})

// 完成页面的统计
const actualDuration = computed(() => {
  if (!totalStartTime.value || !finishTime.value) return 0
  return Math.floor((finishTime.value - totalStartTime.value) / 1000)
})

const finishedTotalDuration = computed(() => {
  if (!currentBigEvent.value) return 0
  return currentBigEvent.value.smallEvents.reduce((sum, e) => sum + e.duration, 0)
})

const finishedEventCount = computed(() => {
  if (!currentBigEvent.value) return 0
  return currentBigEvent.value.smallEvents.length
})

const finishedBigEventName = computed(() => {
  if (!currentBigEvent.value) return ''
  return currentBigEvent.value.name
})

// 进度百分比
const progressPercent = computed(() => {
  if (!currentEvent.value) return 0
  const total = currentEvent.value.duration
  const elapsed = total - remainingTime.value
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)))
})

// 格式化倒计时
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

const formattedCountdown = computed(() => formatTime(remainingTime.value))
const formattedOvertime = computed(() => formatTime(overtime.value))

// 倒计时样式类
const countdownClass = computed(() => {
  if (status.value === 'ready') return 'ready'
  if (status.value === 'overtime') return 'overtime'
  if (remainingTime.value <= 10 && remainingTime.value > 0) return 'warning'
  if (status.value === 'paused') return 'paused'
  if (status.value === 'completed') return 'completed'
  return ''
})

// 格式化等待倒计时
const formatCountdown = (seconds: number): string => {
  if (seconds <= 0) return '00:00:00'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 目标日期倒计时列表
const targetDateCountdowns = computed(() => {
  const items = eventStore.visibleTargetDates
  if (items.length === 0) return []

  // 使用 systemTime 确保每秒更新
  const now = systemTime.value

  return items.map(item => {
    const targetDateTime = `${item.targetDate}T${item.targetTime}:00`
    const target = new Date(targetDateTime)
    const diff = target.getTime() - now.getTime()

    if (diff <= 0) {
      return {
        ...item,
        countdown: null
      }
    }

    // 计算年月日时分秒
    const totalSeconds = Math.floor(diff / 1000)
    const totalMinutes = Math.floor(totalSeconds / 60)
    const totalHours = Math.floor(totalMinutes / 60)
    const totalDays = Math.floor(totalHours / 24)

    // 近似计算年月（不是精确的，但足够用于倒计时显示）
    const years = Math.floor(totalDays / 365)
    const months = Math.floor((totalDays % 365) / 30)
    const days = totalDays % 30
    const hours = totalHours % 24
    const minutes = totalMinutes % 60
    const seconds = totalSeconds % 60

    return {
      ...item,
      countdown: {
        years,
        months,
        days,
        hours,
        minutes,
        seconds
      }
    }
  })
})

// 格式化时长
const formatDuration = (seconds: number): string => {
  if (seconds <= 0) return '0秒'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours}时${minutes}分`
  }
  if (minutes > 0) {
    return `${minutes}分${secs}秒`
  }
  return `${secs}秒`
}

// 获取总时长
const getTotalDuration = (bigEvent: BigEvent): number => {
  return bigEvent.smallEvents.reduce((sum, e) => sum + e.duration, 0)
}

// 获取预览事件（最多3个）
const getPreviewEvents = (events: Event[]): Event[] => {
  return [...events].sort((a, b) => a.order - b.order).slice(0, 3)
}

// 计算到计划开始时间的秒数
const getSecondsUntilStart = (scheduledTime: string): number => {
  const now = new Date()
  const [hours, minutes] = scheduledTime.split(':').map(Number)

  const scheduled = new Date()
  scheduled.setHours(hours, minutes, 0, 0)

  // 如果时间已过，设为明天
  if (scheduled <= now) {
    scheduled.setDate(scheduled.getDate() + 1)
  }

  return Math.floor((scheduled.getTime() - now.getTime()) / 1000)
}

// 清除所有计时器
const clearAllTimers = () => {
  if (intervalId !== null) {
    clearInterval(intervalId)
    intervalId = null
  }
  if (waitingIntervalId !== null) {
    clearInterval(waitingIntervalId)
    waitingIntervalId = null
  }
}

// 开始大事件
const startBigEvent = (bigEvent: BigEvent) => {
  if (bigEvent.smallEvents.length === 0) return

  currentBigEventId.value = bigEvent.id

  // 检查是否有计划开始时间
  if (bigEvent.scheduledStartTime) {
    const secondsUntilStart = getSecondsUntilStart(bigEvent.scheduledStartTime)
    if (secondsUntilStart > 0) {
      // 需要等待
      status.value = 'waiting'
      waitingSeconds.value = secondsUntilStart

      waitingIntervalId = window.setInterval(() => {
        const newSeconds = getSecondsUntilStart(bigEvent.scheduledStartTime!)
        waitingSeconds.value = newSeconds

        if (newSeconds <= 0) {
          clearAllTimers()
          startTimerWithNote()
        }
      }, 1000)
      return
    }
  }

  // 没有计划时间或时间已过，检查第一个事件的备注
  startTimerWithNote()
}

// 带备注检查的计时开始
const startTimerWithNote = () => {
  doStartTimer()
}

// 实际开始计时
const doStartTimer = () => {
  const events = sortedEvents.value
  if (events.length === 0) return

  // 如果没有当前事件，从第一个开始（新的计时周期）
  if (!currentEventId.value) {
    const firstEvent = events[0]
    currentEventId.value = firstEvent.id
    currentIndex.value = 0
    remainingTime.value = firstEvent.duration
    // 记录整个任务的开始时间
    totalStartTime.value = Date.now()
    totalOvertime.value = 0
  }

  overtime.value = 0
  status.value = 'running'
  startTime.value = Date.now()

  clearAllTimers()
  intervalId = window.setInterval(() => {
    tick()
    tickOvertime()
  }, 100)
}

// 立即开始（跳过等待）
const startNow = () => {
  clearAllTimers()
  startTimerWithNote()
}

// 取消等待
const cancelWaiting = () => {
  clearAllTimers()
  currentBigEventId.value = null
  status.value = 'idle'
}

// 更新计时
const tick = () => {
  if (status.value !== 'running' || !currentEvent.value || startTime.value === null) return

  const elapsed = Math.floor((Date.now() - startTime.value) / 1000)
  const newRemaining = currentEvent.value.duration - elapsed

  if (newRemaining > 0) {
    remainingTime.value = newRemaining
    overtime.value = 0
  } else {
    remainingTime.value = 0
    if (currentEvent.value.isFlexible) {
      // 弹性模式：进入超时
      status.value = 'overtime'
      overtime.value = Math.abs(newRemaining)
    } else {
      // 非弹性模式：自动完成并进入下一个
      status.value = 'completed'
      clearAllTimers()
      setTimeout(() => handleNext(), 500)
    }
  }
}

// 更新超时计时
const tickOvertime = () => {
  if (status.value !== 'overtime' || !currentEvent.value || startTime.value === null) return

  const elapsed = Math.floor((Date.now() - startTime.value) / 1000)
  overtime.value = elapsed - currentEvent.value.duration
}

// 暂停
const handlePause = () => {
  if (status.value === 'running' || status.value === 'overtime') {
    pausedElapsed.value = Math.floor((Date.now() - startTime.value!) / 1000)
    status.value = 'paused'
    clearAllTimers()
  }
}

// 继续
const handleResume = () => {
  if (status.value === 'paused' && pausedElapsed.value !== null) {
    startTime.value = Date.now() - pausedElapsed.value * 1000
    status.value = overtime.value > 0 ? 'overtime' : 'running'
    pausedElapsed.value = null

    clearAllTimers()
    intervalId = window.setInterval(() => {
      tick()
      tickOvertime()
    }, 100)
  }
}

// 完成 - 完成当前事件，等待用户手动开始下一个
const handleComplete = () => {
  clearAllTimers()
  // 累加当前事件的超时时间
  if (overtime.value > 0) {
    totalOvertime.value += overtime.value
  }
  // 如果有下一个事件，进入就绪状态等待用户点击开始
  if (currentIndex.value < sortedEvents.value.length - 1) {
    currentIndex.value++
    const nextEvent = sortedEvents.value[currentIndex.value]
    currentEventId.value = nextEvent.id
    remainingTime.value = nextEvent.duration
    overtime.value = 0
    startTime.value = null
    pausedElapsed.value = null
    status.value = 'ready'
  } else {
    // 没有下一个事件，完成全部
    handleFinish()
  }
}

// 下一个
const handleNext = () => {
  // 累加当前事件的超时时间
  if (overtime.value > 0) {
    totalOvertime.value += overtime.value
  }
  if (currentIndex.value < sortedEvents.value.length - 1) {
    currentIndex.value++
    const nextEvent = sortedEvents.value[currentIndex.value]
    currentEventId.value = nextEvent.id
    remainingTime.value = nextEvent.duration
    overtime.value = 0
    startTime.value = Date.now()
    pausedElapsed.value = null
    status.value = 'running'

    clearAllTimers()
    intervalId = window.setInterval(() => {
      tick()
      tickOvertime()
    }, 100)
  } else {
    handleFinish()
  }
}

// 完成全部
const handleFinish = () => {
  clearAllTimers()
  // 累加当前事件的超时时间（如果有）
  if (overtime.value > 0) {
    totalOvertime.value += overtime.value
  }
  // 记录完成时间，进入完成状态
  finishTime.value = Date.now()
  status.value = 'finished'
}

// 返回首页
const backToHome = () => {
  currentBigEventId.value = null
  status.value = 'idle'
  currentEventId.value = null
  currentIndex.value = 0
  remainingTime.value = 0
  overtime.value = 0
  startTime.value = null
  pausedElapsed.value = null
  totalStartTime.value = null
  finishTime.value = null
  totalOvertime.value = 0
}

// 重置
const handleReset = () => {
  if (currentEvent.value) {
    remainingTime.value = currentEvent.value.duration
    overtime.value = 0
    status.value = 'idle'
    startTime.value = null
    pausedElapsed.value = null
    clearAllTimers()
  }
}

// 组件卸载时清理
onUnmounted(() => {
  clearAllTimers()
  if (systemTimeInterval !== null) {
    clearInterval(systemTimeInterval)
  }
})
</script>

<style scoped>
.home-view {
  padding: var(--spacing-xl);
  max-width: 1400px;
  margin: 0 auto;
  min-height: 100vh;
}

/* ========== 计时布局 ========== */
.timer-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: var(--spacing-xl);
  min-height: calc(100vh - var(--spacing-xl) * 2);
}

/* 左侧计时大屏 */
.timer-main {
  display: flex;
  flex-direction: column;
}

.timer-card {
  background: rgba(26, 26, 46, 0.8);
  border-radius: var(--radius-xl);
  padding: var(--spacing-2xl);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  flex: 1;
  display: flex;
  flex-direction: column;
}

.timer-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  height: 60px;
  flex-shrink: 0;
}

.big-event-title {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.big-event-label {
  font-size: var(--font-size-xs);
  color: var(--color-primary);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 600;
}

.big-event-title h2 {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--color-text);
}

.system-time {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: var(--font-size-lg);
  color: var(--color-text-secondary);
  background: rgba(255, 255, 255, 0.05);
  padding: 8px 16px;
  border-radius: 100px;
}

/* 当前事件信息 */
.current-event-info {
  text-align: center;
  height: 120px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.event-step {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: var(--spacing-xs);
}

.step-current {
  font-size: var(--font-size-2xl);
  font-weight: 800;
  color: var(--color-primary);
}

.step-divider {
  font-size: var(--font-size-lg);
  color: var(--color-text-muted);
}

.step-total {
  font-size: var(--font-size-lg);
  color: var(--color-text-secondary);
}

.event-name {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--color-text);
  margin-bottom: var(--spacing-xs);
}

.event-meta {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--spacing-lg);
}

.event-type {
  font-size: var(--font-size-sm);
  padding: 4px 12px;
  border-radius: 100px;
  font-weight: 600;
  line-height: 1.4;
}

.event-type.flexible {
  background: rgba(56, 189, 248, 0.15);
  color: #38bdf8;
}

.event-type.non-flexible {
  background: rgba(251, 191, 36, 0.15);
  color: #fbbf24;
}

.event-duration {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  line-height: 1.4;
}

/* 备注区域 */
.note-section {
  height: 120px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
}

/* 备注提醒 */
.note-reminder {
  display: flex;
  gap: var(--spacing-md);
  padding: var(--spacing-lg);
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(245, 158, 11, 0.05) 100%);
  border: 1px solid rgba(251, 191, 36, 0.2);
  border-radius: var(--radius-lg);
  height: 100%;
  overflow: hidden;
}

.note-reminder-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(251, 191, 36, 0.2);
  color: var(--color-warning);
  flex-shrink: 0;
}

.note-reminder-content {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.note-reminder-label {
  display: block;
  font-size: var(--font-size-xs);
  font-weight: 600;
  color: var(--color-warning);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: var(--spacing-xs);
}

.note-reminder-text {
  font-size: var(--font-size-base);
  color: var(--color-text);
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  overflow: hidden;
}

/* 统计信息 */
.stats-section {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-lg);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.stat-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(99, 102, 241, 0.15);
  color: var(--color-primary);
  flex-shrink: 0;
}

.stat-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.stat-info .stat-value {
  font-size: var(--font-size-base);
  font-weight: 700;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stat-info .stat-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}

/* 倒计时大屏 */
.countdown-display {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  flex-shrink: 0;
}

.countdown-main {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.countdown-label {
  display: block;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.15em;
  font-weight: 600;
  margin-bottom: var(--spacing-sm);
}

.countdown-time {
  font-size: clamp(3rem, 10vw, 6rem);
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--color-text);
  text-shadow: 0 0 60px rgba(129, 140, 248, 0.3);
  letter-spacing: -0.02em;
  line-height: 1;
}

.countdown-main.warning .countdown-time {
  color: var(--color-warning);
  text-shadow: 0 0 60px rgba(251, 191, 36, 0.4);
  animation: pulse 1s ease-in-out infinite;
}

.countdown-main.overtime .countdown-time {
  color: var(--color-danger);
  text-shadow: 0 0 60px rgba(248, 113, 113, 0.4);
}

.countdown-main.ready .countdown-time {
  color: var(--color-primary);
  text-shadow: 0 0 60px rgba(99, 102, 241, 0.4);
}

.countdown-main.paused .countdown-time {
  opacity: 0.6;
}

.overtime-info {
  margin-top: var(--spacing-sm);
}

.overtime-time {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-danger);
  font-variant-numeric: tabular-nums;
}

.paused-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-xs);
  margin-top: var(--spacing-sm);
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 100px;
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
}

.ready-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-xs);
  margin-top: var(--spacing-sm);
  padding: 6px 12px;
  background: rgba(99, 102, 241, 0.15);
  border-radius: 100px;
  font-size: var(--font-size-xs);
  color: var(--color-primary);
  animation: pulse 2s ease-in-out infinite;
}

/* 进度条 */
.progress-section {
  height: 60px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.progress-bar {
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 100px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%);
  border-radius: 100px;
  transition: width 0.3s ease;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-top: var(--spacing-sm);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

/* 控制按钮 */
.control-buttons {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
  flex-wrap: wrap;
  height: 60px;
  flex-shrink: 0;
  align-items: center;
}

/* 右侧事件列表 */
.events-sidebar {
  background: rgba(26, 26, 46, 0.6);
  border-radius: var(--radius-xl);
  padding: var(--spacing-xl);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  max-height: calc(100vh - var(--spacing-xl) * 2);
  overflow-y: auto;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.sidebar-header h4 {
  font-size: var(--font-size-lg);
  font-weight: 700;
  color: var(--color-text);
}

.event-count {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  background: rgba(255, 255, 255, 0.05);
  padding: 4px 12px;
  border-radius: 100px;
}

.events-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.event-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  border: 1px solid transparent;
  transition: all 0.2s ease;
  position: relative;
}

.event-item.active {
  background: rgba(99, 102, 241, 0.1);
  border-color: rgba(99, 102, 241, 0.3);
}

.event-item.completed {
  opacity: 0.5;
}

.event-item.upcoming {
  opacity: 0.7;
}

.event-item-number {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  font-weight: 600;
  flex-shrink: 0;
}

.event-item.active .event-item-number {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  box-shadow: 0 0 15px rgba(99, 102, 241, 0.4);
}

.event-item-content {
  flex: 1;
  min-width: 0;
}

.event-item-name {
  display: block;
  font-weight: 500;
  color: var(--color-text);
  font-size: var(--font-size-sm);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.event-item-duration {
  display: block;
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  margin-top: 2px;
}

.event-item-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-primary);
  animation: blink 1.5s ease-in-out infinite;
}

/* ========== 等待页面 ========== */
.waiting-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - var(--spacing-xl) * 2);
}

.waiting-card {
  background: rgba(26, 26, 46, 0.8);
  border-radius: var(--radius-xl);
  padding: var(--spacing-2xl);
  text-align: center;
  max-width: 500px;
  width: 100%;
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.waiting-icon {
  width: 100px;
  height: 100px;
  margin: 0 auto var(--spacing-lg);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(251, 191, 36, 0.15);
  color: var(--color-warning);
  box-shadow: 0 0 40px rgba(251, 191, 36, 0.2);
  animation: pulse 2s ease-in-out infinite;
}

.waiting-card h2 {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--color-text);
  margin-bottom: var(--spacing-sm);
}

.waiting-event-name {
  font-size: var(--font-size-lg);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-xl);
}

.countdown-to-start {
  background: rgba(99, 102, 241, 0.1);
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

.countdown-to-start .countdown-label {
  display: block;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-xs);
}

.countdown-to-start .countdown-time {
  font-size: var(--font-size-4xl);
  font-weight: 800;
  color: var(--color-primary);
  font-variant-numeric: tabular-nums;
  text-shadow: 0 0 30px rgba(99, 102, 241, 0.4);
}

.scheduled-time {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  background: rgba(255, 255, 255, 0.05);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: 100px;
  margin-bottom: var(--spacing-xl);
}

.waiting-actions {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  align-items: center;
}

/* ========== 完成庆祝页面 ========== */
.finished-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - var(--spacing-xl) * 2);
}

.finished-card {
  background: rgba(26, 26, 46, 0.8);
  border-radius: var(--radius-xl);
  padding: var(--spacing-2xl);
  text-align: center;
  max-width: 600px;
  width: 100%;
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.celebration-icon {
  width: 120px;
  height: 120px;
  margin: 0 auto var(--spacing-lg);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.1) 100%);
  color: var(--color-success);
  box-shadow: 0 0 60px rgba(16, 185, 129, 0.3);
  animation: celebrate 1s ease-out;
}

@keyframes celebrate {
  0% { transform: scale(0.5); opacity: 0; }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); opacity: 1; }
}

.celebration-title {
  font-size: var(--font-size-4xl);
  font-weight: 800;
  color: var(--color-success);
  margin-bottom: var(--spacing-xs);
  text-shadow: 0 0 40px rgba(16, 185, 129, 0.4);
}

.celebration-subtitle {
  font-size: var(--font-size-xl);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-sm);
}

.celebration-event-name {
  font-size: var(--font-size-lg);
  color: var(--color-text);
  margin-bottom: var(--spacing-xl);
}

.finished-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-xl);
}

.finished-stat {
  padding: var(--spacing-lg);
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.finished-stat.overtime {
  grid-column: span 3;
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.2);
}

.finished-stat.overtime .finished-stat-value {
  color: var(--color-danger);
}

.finished-stat-value {
  display: block;
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--color-text);
  margin-bottom: var(--spacing-xs);
}

.finished-stat-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.celebration-message {
  padding: var(--spacing-lg);
  background: rgba(16, 185, 129, 0.1);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(16, 185, 129, 0.2);
  margin-bottom: var(--spacing-xl);
}

.celebration-message p {
  font-size: var(--font-size-base);
  color: var(--color-text);
  margin: 0;
}

.finished-actions {
  display: flex;
  justify-content: center;
}

/* ========== 事件列表首页 ========== */
.events-home {
  animation: fadeIn 0.3s ease;
}

/* 首页目标日期倒计时 */
.target-dates-section {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-2xl);
}

.target-date-card {
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.08) 0%, rgba(168, 85, 247, 0.08) 100%);
  border: 1px solid rgba(236, 72, 153, 0.15);
  border-radius: var(--radius-xl);
  padding: var(--spacing-xl);
  position: relative;
  overflow: hidden;
}

.target-date-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #ec4899, #a855f7);
}

.target-date-card .target-date-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-lg);
}

.target-date-name {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: #f472b6;
}

.target-date-card .target-date-countdown {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 4px;
}

.target-date-card .countdown-unit {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-md);
  padding: var(--spacing-sm) var(--spacing-md);
  min-width: 56px;
}

.target-date-card .countdown-value {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-text);
  font-family: 'SF Mono', 'Fira Code', monospace;
  line-height: 1.2;
}

.target-date-card .countdown-label {
  font-size: 11px;
  color: var(--color-text-muted);
  margin-top: 2px;
}

.target-date-passed {
  text-align: center;
  padding: var(--spacing-lg);
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--color-success);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-2xl);
}

.header-title h1 {
  font-size: var(--font-size-3xl);
  font-weight: 800;
  color: var(--color-text);
  margin-bottom: var(--spacing-xs);
}

.header-title p {
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
}

.empty-state {
  text-align: center;
  padding: var(--spacing-2xl) * 2;
  background: rgba(26, 26, 46, 0.6);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.empty-icon {
  width: 120px;
  height: 120px;
  margin: 0 auto var(--spacing-xl);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(99, 102, 241, 0.1);
  color: var(--color-primary);
}

.empty-state h3 {
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: var(--spacing-sm);
}

.empty-state p {
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
}

.big-event-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: var(--spacing-xl);
}

.big-event-card {
  background: rgba(26, 26, 46, 0.6);
  border-radius: var(--radius-xl);
  padding: var(--spacing-xl);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.big-event-card:hover {
  border-color: rgba(99, 102, 241, 0.3);
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-lg);
}

.card-header h3 {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-text);
}

.scheduled-badge {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-primary);
  background: rgba(99, 102, 241, 0.15);
  padding: 4px 12px;
  border-radius: 100px;
}

.card-stats {
  display: flex;
  gap: var(--spacing-xl);
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-lg);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.stat {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--color-text);
}

.stat-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.card-preview {
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-lg);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.preview-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) 0;
}

.preview-item:not(:last-child) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.preview-order {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(99, 102, 241, 0.2);
  color: var(--color-primary);
  font-size: var(--font-size-xs);
  font-weight: 600;
}

.preview-name {
  flex: 1;
  font-size: var(--font-size-sm);
  color: var(--color-text);
}

.preview-duration {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}

.preview-more {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  text-align: center;
  padding-top: var(--spacing-sm);
}

.start-btn {
  width: 100%;
}

/* ========== 动画 ========== */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.02);
  }
}

@keyframes blink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ========== 响应式 ========== */
@media (max-width: 1024px) {
  .timer-layout {
    grid-template-columns: 1fr;
  }

  .events-sidebar {
    max-height: 300px;
  }
}

@media (max-width: 640px) {
  .home-view {
    padding: var(--spacing-md);
  }

  .timer-card {
    padding: var(--spacing-lg);
  }

  .countdown-time {
    font-size: 3.5rem;
  }

  .control-buttons {
    flex-direction: column;
  }

  .control-buttons .btn {
    width: 100%;
  }

  .big-event-grid {
    grid-template-columns: 1fr;
  }
}
</style>