<template>
  <div class="timer-controls">
    <div v-if="status === 'idle'" class="control-group">
      <button class="btn btn-primary btn-lg" @click="$emit('start')" :disabled="!canStart">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg>
        开始计时
      </button>
    </div>

    <div v-else-if="status === 'running'" class="control-group">
      <button class="btn btn-secondary btn-lg" @click="$emit('pause')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16"></rect>
          <rect x="14" y="4" width="4" height="16"></rect>
        </svg>
        暂停
      </button>
      <button
        v-if="isFlexible"
        class="btn btn-success btn-lg"
        @click="$emit('complete')"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        完成
      </button>
    </div>

    <div v-else-if="status === 'paused'" class="control-group">
      <button class="btn btn-primary btn-lg" @click="$emit('resume')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg>
        继续
      </button>
      <button
        v-if="isFlexible"
        class="btn btn-success btn-lg"
        @click="$emit('complete')"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        完成
      </button>
    </div>

    <div v-else-if="status === 'overtime'" class="control-group">
      <button class="btn btn-secondary btn-lg" @click="$emit('pause')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16"></rect>
          <rect x="14" y="4" width="4" height="16"></rect>
        </svg>
        暂停
      </button>
      <button class="btn btn-danger btn-lg" @click="$emit('complete')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        完成
      </button>
    </div>

    <div v-else-if="status === 'completed'" class="control-group">
      <button
        v-if="hasNext"
        class="btn btn-primary btn-lg"
        @click="$emit('next')"
      >
        下一个事件
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="5" y1="12" x2="19" y2="12"></line>
          <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
      </button>
      <button v-else class="btn btn-success btn-lg" @click="$emit('finish')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        完成全部
      </button>
    </div>

    <button
      v-if="status !== 'idle' && status !== 'completed'"
      class="btn btn-secondary btn-sm reset-btn"
      @click="$emit('reset')"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="1 4 1 10 7 10"></polyline>
        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
      </svg>
      重置
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  status: 'idle' | 'running' | 'paused' | 'overtime' | 'completed'
  isFlexible: boolean
  canStart: boolean
  hasNext: boolean
}>()

defineEmits<{
  start: []
  pause: []
  resume: []
  complete: []
  next: []
  finish: []
  reset: []
}>()
</script>

<style scoped>
.timer-controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.control-group {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
  flex-wrap: wrap;
}

.reset-btn {
  opacity: 0.7;
}

.reset-btn:hover {
  opacity: 1;
}
</style>