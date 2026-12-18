import { createRouter, createWebHashHistory } from 'vue-router'
import { routes, handleHotUpdate } from 'vue-router/auto-routes'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
})

if (import.meta.hot) {
  handleHotUpdate(router)
}

// 進每一頁之後做的事
// to: 要去哪裡
// from: 從哪裡來
router.afterEach((to, from) => {
  document.title = to.meta.title
})

export default router
