<template>
  <div class="progress-indicator">
    <div class="progress-header">
      <span class="progress-label">进度</span>
      <span class="progress-steps">{{ currentStep }} / {{ totalSteps }}</span>
    </div>
    <div class="progress-bar">
      <div
        class="progress-fill"
        :style="{ width: progressPercentage + '%' }"
        :class="progressClass"
      >
        <div class="progress-glow"></div>
      </div>
    </div>
    <div v-if="currentEventName" class="current-event-name">
      {{ currentEventName }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  currentStep: number
  totalSteps: number
  currentEventName: string
  remainingTime: number
  totalTime: number
}>()

const progressPercentage = computed(() => {
  if (props.totalTime <= 0) return 0
  const progress = (props.remainingTime / props.totalTime) * 100
  return Math.max(0, Math.min(100, progress))
})

const progressClass = computed(() => {
  if (props.remainingTime <= 0) return 'danger'
  if (props.remainingTime <= 10) return 'warning'
  return 'normal'
})
</script>

<style scoped>
.progress-indicator {
  width: 100%;
  background: rgba(26, 26, 46, 0.6);
  border-radius: var(--radius-xl);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow-md);
  margin-bottom: var(--spacing-lg);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}

.progress-label {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.progress-steps {
  font-size: var(--font-size-sm);
  font-weight: 700;
  color: var(--color-primary);
  background: rgba(129, 140, 248, 0.15);
  padding: 4px 12px;
  border-radius: 100px;
}

.progress-bar {
  width: 100%;
  height: 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 100px;
  overflow: hidden;
  position: relative;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%);
  border-radius: 100px;
  transition: width 0.3s ease;
  position: relative;
  box-shadow: 0 0 20px rgba(99, 102, 241, 0.4);
}

.progress-fill.warning {
  background: linear-gradient(90deg, #f59e0b 0%, #f97316 100%);
  box-shadow: 0 0 20px rgba(245, 158, 11, 0.4);
}

.progress-fill.danger {
  background: linear-gradient(90deg, #ef4444 0%, #f87171 100%);
  box-shadow: 0 0 20px rgba(239, 68, 68, 0.4);
}

.progress-glow {
  position: absolute;
  top: 0;
  right: 0;
  width: 20px;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4));
  animation: shimmer 2s infinite;
}

.current-event-name {
  margin-top: var(--spacing-md);
  font-size: var(--font-size-base);
  color: var(--color-text);
  font-weight: 500;
  text-align: center;
}

@keyframes shimmer {
  0% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
</style>