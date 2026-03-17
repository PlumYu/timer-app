<script setup lang="ts">
import { ref } from 'vue'
import HomeView from './views/HomeView.vue'
import EventManageView from './views/EventManageView.vue'

const currentView = ref<'home' | 'manage'>('home')
</script>

<template>
  <div class="app">
    <HomeView v-if="currentView === 'home'" @go-manage="currentView = 'manage'" />
    <EventManageView v-else @go-back="currentView = 'home'" />
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  background-color: var(--color-bg);
}
</style>