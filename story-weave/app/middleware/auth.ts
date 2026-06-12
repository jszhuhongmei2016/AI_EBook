// 保护需要登录的页面：服务端跳过（token 在客户端 localStorage），客户端检查
export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return
  const authStore = useAuthStore()
  if (!authStore.isLoggedIn) {
    return navigateTo('/auth/login')
  }
})
