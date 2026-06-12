<template>
  <div class="w-full max-w-sm px-4">

    <!-- Logo 区 -->
    <div class="text-center mb-8">
      <div class="text-6xl animate-bounce-gentle inline-block mb-3">⭐</div>
      <h1 class="font-title text-3xl text-story-cover">我的故事星球</h1>
      <p class="text-story-text/50 text-sm mt-1 font-ui">欢迎回来！继续你的故事冒险</p>
    </div>

    <!-- 注册成功提示 -->
    <div v-if="justRegistered"
      class="mb-4 flex items-center gap-2 text-sm bg-green-50 border border-green-200 text-green-700 rounded-2xl px-4 py-3">
      <span>🎉</span>
      <span>注册成功！请登录进入故事星球</span>
    </div>

    <!-- 登录卡片 -->
    <div class="bg-white rounded-3xl shadow-lg border border-story-border p-8">
      <form @submit.prevent="handleLogin" class="space-y-5">

        <!-- 手机号/账号 -->
        <div>
          <label class="block text-sm font-ui text-story-text/70 mb-1.5">手机号 / 账号</label>
          <input
            v-model="form.username"
            type="text"
            placeholder="请输入手机号或账号"
            autocomplete="off"
            required
            class="w-full px-4 py-3 rounded-2xl border-2 border-story-border
                   focus:border-brand-400 focus:outline-none
                   font-ui text-sm transition-colors bg-story-bg/50"
          />
        </div>

        <!-- 密码 -->
        <div>
          <label class="block text-sm font-ui text-story-text/70 mb-1.5">密码</label>
          <input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            autocomplete="current-password"
            required
            class="w-full px-4 py-3 rounded-2xl border-2 border-story-border
                   focus:border-brand-400 focus:outline-none
                   font-ui text-sm transition-colors bg-story-bg/50"
          />
        </div>

        <!-- 错误提示 -->
        <div v-if="error"
          class="flex items-start gap-2 text-sm bg-orange-50 border border-orange-200
                 text-orange-700 rounded-2xl px-4 py-3">
          <span class="mt-px">⚠️</span>
          <span>{{ error }}</span>
        </div>

        <!-- 登录按钮 -->
        <button
          type="submit"
          :disabled="loading"
          class="btn-primary w-full justify-center text-base py-3
                 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span v-if="loading" class="inline-flex items-center gap-2">
            <span class="animate-spin text-lg">⏳</span> 登录中…
          </span>
          <span v-else>✨ 进入故事星球</span>
        </button>

      </form>

      <!-- 注册入口 -->
      <p class="text-center text-sm text-story-text/40 mt-6 font-ui">
        还没有账号？
        <NuxtLink to="/auth/register" class="text-brand-500 hover:text-brand-600 font-medium transition-colors">
          立即注册
        </NuxtLink>
      </p>
    </div>

  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: '登录 · 我的故事星球', robots: 'noindex' })

const authStore = useAuthStore()
const route = useRoute()

// 已登录则直接跳首页
if (import.meta.client && authStore.isLoggedIn) {
  navigateTo('/')
}

// 来自注册页的成功跳转标记
const justRegistered = computed(() => route.query.registered === '1')

const form = reactive({ username: '', password: '' })
const loading = ref(false)
const error = ref('')

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    const data = await $fetch<{
      token: string
      userId: string
      displayName: string
      avatar: string
    }>('/api/auth/login', {
      method: 'POST',
      body: { username: form.username, password: form.password },
    })
    authStore.setAuth(data.token, data.userId, data.displayName, data.avatar)
    await navigateTo('/')
  } catch (err: any) {
    error.value = err.data?.message ?? err.message ?? '登录失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>
