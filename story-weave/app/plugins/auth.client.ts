// 客户端启动时从 localStorage 恢复登录状态
export default defineNuxtPlugin(() => {
  const authStore = useAuthStore()
  authStore.loadFromStorage()
})
