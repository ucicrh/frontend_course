<template>
  <p>關於</p>
  <v-btn @click="appStore.plus">+</v-btn>
  <p>{{ appStore.num }}</p>
  <p>{{ appStore.double }}</p>
  <v-btn @click="appStore.minus">-</v-btn>
  {{ num }}
</template>

<script setup>
  import { useAppStore } from '@/stores/app'

  const appStore = useAppStore()
</script>
