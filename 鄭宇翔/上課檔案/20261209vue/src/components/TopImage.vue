<template>
  <img src="@/assets/logo.png" @click="page = 'index'" />
</template>

<script setup>
import { usePage } from '@/composables/page'

const { page } = usePage()
</script>

<style scoped>
img {
  cursor: pointer;
}
</style>
