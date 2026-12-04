<template>
  <div class="slot-card">
    <div class="header">
      <!-- 有名字的插槽 -->
      <slot name="header"></slot>
    </div>
    <div class="body">
      <!-- 預設插槽，插槽內是預設內容 -->
      <slot>card-body</slot>
    </div>
    <div class="footer">
      <!-- 有名字的插槽 -->
      <!-- 用 : 提供資料給外部使用 -->
      <slot name="footer" :text="text"></slot>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const text = ref('asdf1234')
</script>

<style scoped>
.slot-card {
  outline: 1px solid black;
  margin: 10px;
  color: white;

  .header,
  .footer {
    background-color: gray;
  }

  .body {
    background-color: black;
  }
}
</style>
