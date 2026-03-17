<template>
  <div class="timer-display">
    <div class="system-time">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"></circle>
        <polyline points="12 6 12 12 16 14"></polyline>
      </svg>
      {{ formattedSystemTime }}
    </div>

    <div class="countdown-container">
      <div class="countdown" :class="countdownClass">
        <span class="countdown-label">剩余时间</span>
        <div class="countdown-time-wrapper">
          <span class="countdown-time">{{ formattedCountdown }}</span>
        </div>
        <div v-if="status === 'paused'" class="paused-indicator">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16"></rect>
            <rect x="14" y="4" width="4" height="16"></rect>
          </svg>
          已暂停
        </div>
      </div>

      <transition name="slide">
        <div v-if="showOvertime" class="overtime">
          <div class="overtime-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <div class="overtime-content">
            <span class="overtime-label">已超时</span>
            <span class="overtime-time">+{{ formattedOvertime }}</span>
          </div>
        </div>
      </transition>
    </div>

    <div v-if="currentEventName" class="current-event">
      <div class="event-indicator"></div>
      <span>{{ currentEventName }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  remainingTime: number
  overtime: number
  status: 'idle' | 'running' | 'paused' | 'overtime' | 'completed'
  currentEventName?: string
}>()

// 系统时间
const systemTime = ref(new Date())

const updateSystemTime = () => {
  systemTime.value = new Date()
}

let intervalId: number | null = null

onMounted(() => {
  intervalId = window.setInterval(updateSystemTime, 1000)
})

onUnmounted(() => {
  if (intervalId !== null) {
    clearInterval(intervalId)
  }
})

// 格式化系统时间
const formattedSystemTime = computed(() => {
  const hours = systemTime.value.getHours().toString().padStart(2, '0')
  const minutes = systemTime.value.getMinutes().toString().padStart(2, '0')
  const seconds = systemTime.value.getSeconds().toString().padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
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

const formattedCountdown = computed(() => formatTime(props.remainingTime))
const formattedOvertime = computed(() => formatTime(props.overtime))

// 是否显示超时
const showOvertime = computed(() => props.status === 'overtime' && props.overtime > 0)

// 倒计时样式类
const countdownClass = computed(() => {
  if (props.status === 'overtime') return 'overtime'
  if (props.remainingTime <= 10 && props.remainingTime > 0) return 'warning'
  if (props.status === 'paused') return 'paused'
  if (props.status === 'completed') return 'completed'
  return ''
})
</script>

<style scoped>
.timer-display {
  text-align: center;
  padding: var(--spacing-xl) var(--spacing-lg);
  background: rgba(26, 26, 46, 0.6);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  margin-bottom: var(--spacing-lg);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.system-time {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: var(--font-size-lg);
  color: var(--color-text-secondary);
  background: rgba(255, 255, 255, 0.05);
  padding: 8px 20px;
  border-radius: 100px;
  margin-bottom: var(--spacing-xl);
}

.countdown-container {
  margin-bottom: var(--spacing-md);
}

.countdown {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
}

.countdown-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.15em;
  font-weight: 600;
}

.countdown-time-wrapper {
  position: relative;
}

.countdown-time {
  font-size: var(--font-size-5xl);
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--color-text);
  transition: all var(--transition-fast);
  letter-spacing: -0.02em;
  text-shadow: 0 0 40px rgba(129, 140, 248, 0.3);
}

.countdown.warning .countdown-time {
  color: var(--color-warning);
  text-shadow: 0 0 40px rgba(251, 191, 36, 0.4);
  animation: pulse 1s ease-in-out infinite;
}

.countdown.overtime .countdown-time {
  color: var(--color-danger);
  text-shadow: 0 0 40px rgba(248, 113, 113, 0.4);
}

.countdown.completed .countdown-time {
  color: var(--color-success);
  text-shadow: 0 0 40px rgba(74, 222, 128, 0.4);
}

.paused-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-xs);
  margin-top: var(--spacing-sm);
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.overtime {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-md);
  margin-top: var(--spacing-lg);
  padding: var(--spacing-md) var(--spacing-xl);
  background: rgba(248, 113, 113, 0.1);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(248, 113, 113, 0.2);
}

.overtime-icon {
  color: var(--color-danger);
  animation: shake 0.5s ease-in-out infinite;
}

.overtime-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.overtime-label {
  font-size: var(--font-size-xs);
  color: var(--color-danger);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 600;
}

.overtime-time {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--color-danger);
}

.current-event {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: var(--font-size-base);
  color: var(--color-text);
  margin-top: var(--spacing-lg);
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 100px;
  font-weight: 500;
}

.event-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  animation: blink 1.5s ease-in-out infinite;
  box-shadow: 0 0 10px rgba(99, 102, 241, 0.5);
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

@keyframes shake {
  0%, 100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-2px);
  }
  75% {
    transform: translateX(2px);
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

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>