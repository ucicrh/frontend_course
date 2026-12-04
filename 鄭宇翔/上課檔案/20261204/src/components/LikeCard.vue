<template>
  <div class="like-card">
    <img :src="image" width="100" />
    <h2>{{ text }}</h2>
    <input type="button" :value="like ? '收回讚' : '讚'" @click="like = !like" />
  </div>
</template>

<script setup>
defineProps({
  image: String,
  text: String,
})

const like = defineModel('like')
</script>

<style scoped>
.like-card {
  outline: 1px solid black;
}
</style>
