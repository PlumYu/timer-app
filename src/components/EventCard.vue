<template>
  <div class="event-card" :class="{ active: isActive, completed: isCompleted }">
    <div class="event-left">
      <div class="event-status-indicator" :class="statusClass"></div>
      <div class="event-content">
        <span class="event-name">{{ event.name }}</span>
        <div class="event-meta">
          <span class="event-duration">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            {{ formatDuration(event.duration) }}
          </span>
          <span class="event-type" :class="event.isFlexible ? 'flexible' : 'non-flexible'">
            {{ event.isFlexible ? '弹性' : '非弹性' }}
          </span>
        </div>
      </div>
    </div>
    <div v-if="isCompleted" class="completed-check">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Event } from '@/types'

const props = defineProps<{
  event: Event
  isActive?: boolean
  isCompleted?: boolean
}>()

const statusClass = computed(() => {
  if (props.isCompleted) return 'completed'
  if (props.isActive) return 'active'
  return ''
})

const formatDuration = (seconds: number): string => {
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
</script>

<style scoped>
.event-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid transparent;
  border-radius: var(--radius-lg);
  padding: var(--spacing-md);
  transition: all 0.2s ease;
}

.event-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateX(4px);
}

.event-card.active {
  border-color: rgba(99, 102, 241, 0.5);
  background: rgba(99, 102, 241, 0.1);
  box-shadow: 0 0 30px rgba(99, 102, 241, 0.15);
}

.event-card.completed {
  opacity: 0.5;
}

.event-card.completed:hover {
  opacity: 0.7;
}

.event-left {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.event-status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  transition: all 0.2s ease;
}

.event-status-indicator.active {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  box-shadow: 0 0 15px rgba(99, 102, 241, 0.6);
  animation: pulse 2s ease-in-out infinite;
}

.event-status-indicator.completed {
  background: linear-gradient(135deg, #059669 0%, #10b981 100%);
  box-shadow: 0 0 10px rgba(16, 185, 129, 0.4);
}

.event-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.event-name {
  font-weight: 600;
  color: var(--color-text);
  font-size: var(--font-size-base);
}

.event-meta {
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
}

.event-duration {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.event-type {
  font-size: var(--font-size-xs);
  padding: 2px 10px;
  border-radius: 100px;
  font-weight: 600;
}

.event-type.flexible {
  background: rgba(56, 189, 248, 0.15);
  color: #38bdf8;
}

.event-type.non-flexible {
  background: rgba(251, 191, 36, 0.15);
  color: #fbbf24;
}

.completed-check {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #059669 0%, #10b981 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 0 15px rgba(16, 185, 129, 0.4);
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 0 15px rgba(99, 102, 241, 0.6);
  }
  50% {
    transform: scale(1.15);
    box-shadow: 0 0 25px rgba(99, 102, 241, 0.8);
  }
}
</style>