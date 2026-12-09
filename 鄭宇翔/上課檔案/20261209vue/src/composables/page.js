import { ref } from 'vue'

const page = ref('index')

export function usePage() {
  return {
    page,
  }
}
