<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
  label: string
  value: string
  trend: string
  icon: Component
}>()
</script>

<template>
  <a-statistic>
    <template #title>
      <div style="display: flex; align-items: center; gap: 8px;">
        <component :is="icon" :size="16" />
        <span>{{ label }}</span>
      </div>
    </template>
    <template #value>{{ value }}</template>
    <template #suffix>
      <span style="font-size: 14px; color: #52c41a;">{{ trend }}</span>
    </template>
  </a-statistic>
</template>
