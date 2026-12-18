<template>
  <img src="@/assets/park0307.gif" @click="goIndex" />
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goIndex = () => {
  router.push('/')
}
</script>
