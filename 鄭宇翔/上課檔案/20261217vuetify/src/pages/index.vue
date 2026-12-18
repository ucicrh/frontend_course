<template>
  <h1>首頁</h1>
  <v-btn @click="userStore.num--">-</v-btn>
  <p>{{ userStore.num }}</p>
  <v-btn @click="userStore.num++">+</v-btn>
  <v-number-input v-model="userStore.num" control-variant="split" variant="outlined" />
</template>

<script setup>
  import { useUserStore } from '@/stores/user'

  const userStore = useUserStore()
</script>
