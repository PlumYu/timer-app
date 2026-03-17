<template>
  <div class="event-list">
    <div class="list-header">
      <div class="header-left">
        <h3>{{ bigEventName }}</h3>
        <span class="event-count">{{ events.length }} 个事件</span>
      </div>
    </div>
    <div class="events">
      <EventCard
        v-for="(event, index) in sortedEvents"
        :key="event.id"
        :event="event"
        :is-active="currentEventId === event.id"
        :is-completed="isEventCompleted(index)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Event } from '@/types'
import EventCard from './EventCard.vue'

const props = defineProps<{
  events: Event[]
  bigEventName: string
  currentEventId: string | null
  currentIndex: number
}>()

const sortedEvents = computed(() => {
  return [...props.events].sort((a, b) => a.order - b.order)
})

const isEventCompleted = (index: number): boolean => {
  return index < props.currentIndex
}
</script>

<style scoped>
.event-list {
  width: 100%;
  background: rgba(26, 26, 46, 0.6);
  border-radius: var(--radius-xl);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow-md);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.list-header h3 {
  font-size: var(--font-size-lg);
  font-weight: 700;
  color: var(--color-text);
}

.event-count {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 12px;
  border-radius: 100px;
}

.events {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}
</style>