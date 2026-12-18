// Utilities
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const num = ref(0)

  return {
    num,
  }
})
