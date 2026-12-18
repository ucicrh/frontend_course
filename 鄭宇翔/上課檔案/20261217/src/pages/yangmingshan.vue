<template>
  <h1>陽明山</h1>
  <p>Name: {{ route.name }}</p>
  <p>Path: {{ route.path }}</p>
  <p>Title: {{ route.meta.title }}</p>
</template>

<script setup>
import { useRoute } from 'vue-router'

// 取得目前路由資訊
const route = useRoute()
</script>

<!-- 用路由標籤和 meta 定義這個頁面資訊 -->
<route lang="yaml">
meta:
  title: '陽明山'
</route>
