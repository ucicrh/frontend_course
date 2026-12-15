import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const num = ref(0)

  const double = computed(() => {
    return num.value * 2
  })

  const plus = () => {
    num.value++
  }

  const minus = () => {
    num.value--
  }

  return {
    num,
    double,
    plus,
    minus,
  }
})
