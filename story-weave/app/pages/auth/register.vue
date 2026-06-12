<template>
  <div class="w-full max-w-sm px-4">

    <!-- Logo 区 -->
    <div class="text-center mb-8">
      <div class="text-6xl animate-wiggle inline-block mb-3">🌟</div>
      <h1 class="font-title text-3xl text-story-cover">加入故事星球！</h1>
      <p class="text-story-text/50 text-sm mt-1 font-ui">为孩子创造专属故事冒险</p>
    </div>

    <!-- 注册卡片 -->
    <div class="bg-white rounded-3xl shadow-lg border border-story-border p-8">
      <form @submit.prevent="handleRegister" class="space-y-5">

        <!-- 手机号 -->
        <div>
          <label class="block text-sm font-ui text-story-text/70 mb-1.5">手机号</label>
          <input
            v-model="form.phone"
            type="tel"
            placeholder="请输入11位手机号"
            autocomplete="tel"
            required
            maxlength="11"
            class="w-full px-4 py-3 rounded-2xl border-2 border-story-border
                   focus:border-brand-400 focus:outline-none
                   font-ui text-sm transition-colors bg-story-bg/50"
          />
        </div>

        <!-- 短信验证码 -->
        <div>
          <label class="block text-sm font-ui text-story-text/70 mb-1.5">短信验证码</label>
          <div class="flex gap-2">
            <input
              v-model="form.smsCode"
              type="text"
              placeholder="6位验证码"
              autocomplete="one-time-code"
              required
              maxlength="6"
              class="flex-1 px-4 py-3 rounded-2xl border-2 border-story-border
                     focus:border-brand-400 focus:outline-none
                     font-ui text-sm transition-colors bg-story-bg/50"
            />
            <button
              type="button"
              @click="sendSmsCode"
              :disabled="smsCooldown > 0 || sendingCode || !phoneValid"
              class="shrink-0 px-4 py-3 rounded-2xl border-2 border-brand-300
                     font-ui text-sm text-brand-600 bg-brand-50
                     hover:bg-brand-100 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-colors whitespace-nowrap"
            >
              {{ smsCooldown > 0 ? `${smsCooldown}s` : sendingCode ? '发送中…' : '获取验证码' }}
            </button>
          </div>
        </div>

        <!-- 密码 -->
        <div>
          <label class="block text-sm font-ui text-story-text/70 mb-1.5">
            密码
            <span class="text-story-text/30 font-normal ml-1">（至少 6 位）</span>
          </label>
          <input
            v-model="form.password"
            type="password"
            placeholder="请设置密码"
            autocomplete="new-password"
            required
            class="w-full px-4 py-3 rounded-2xl border-2 border-story-border
                   focus:border-brand-400 focus:outline-none
                   font-ui text-sm transition-colors bg-story-bg/50"
          />
        </div>

        <!-- 确认密码 -->
        <div>
          <label class="block text-sm font-ui text-story-text/70 mb-1.5">确认密码</label>
          <input
            v-model="form.confirm"
            type="password"
            placeholder="再输入一次密码"
            autocomplete="new-password"
            required
            class="w-full px-4 py-3 rounded-2xl border-2 transition-colors bg-story-bg/50
                   focus:outline-none font-ui text-sm"
            :class="confirmMismatch
              ? 'border-accent-coral focus:border-accent-coral'
              : 'border-story-border focus:border-brand-400'"
          />
          <p v-if="confirmMismatch" class="text-xs text-accent-coral mt-1 ml-1">两次密码不一致</p>
        </div>

        <!-- 错误提示 -->
        <div v-if="error"
          class="flex items-start gap-2 text-sm bg-orange-50 border border-orange-200
                 text-orange-700 rounded-2xl px-4 py-3">
          <span class="mt-px">⚠️</span>
          <span>{{ error }}</span>
        </div>

        <!-- 注册按钮 -->
        <button
          type="submit"
          :disabled="loading || confirmMismatch"
          class="btn-primary w-full justify-center text-base py-3
                 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span v-if="loading" class="inline-flex items-center gap-2">
            <span class="animate-spin text-lg">⏳</span> 注册中…
          </span>
          <span v-else>🚀 创建账号</span>
        </button>

      </form>

      <!-- 登录入口 -->
      <p class="text-center text-sm text-story-text/40 mt-6 font-ui">
        已有账号？
        <NuxtLink to="/auth/login" class="text-brand-500 hover:text-brand-600 font-medium transition-colors">
          去登录
        </NuxtLink>
      </p>
    </div>

  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: '注册 · 我的故事星球', robots: 'noindex' })

const authStore = useAuthStore()
if (import.meta.client && authStore.isLoggedIn) {
  navigateTo('/')
}

const form = reactive({ phone: '', smsCode: '', password: '', confirm: '' })
const loading = ref(false)
const error = ref('')
const sendingCode = ref(false)
const smsCooldown = ref(0)

const phoneValid = computed(() => /^1[3-9]\d{9}$/.test(form.phone))
const confirmMismatch = computed(
  () => form.confirm.length > 0 && form.password !== form.confirm,
)

// 倒计时
let cooldownTimer: ReturnType<typeof setInterval> | null = null
function startCooldown() {
  smsCooldown.value = 60
  cooldownTimer = setInterval(() => {
    smsCooldown.value--
    if (smsCooldown.value <= 0 && cooldownTimer) {
      clearInterval(cooldownTimer)
      cooldownTimer = null
    }
  }, 1000)
}

// 发送短信验证码
async function sendSmsCode() {
  if (!phoneValid.value || sendingCode.value || smsCooldown.value > 0) return
  sendingCode.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/sms-code', {
      method: 'POST',
      body: { phone: form.phone, template: 'register' },
    })
    startCooldown()
  } catch (e: any) {
    error.value = e.data?.message ?? '发送失败，请重试'
  } finally {
    sendingCode.value = false
  }
}


async function handleRegister() {
  if (confirmMismatch.value) return
  error.value = ''
  loading.value = true
  try {
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: {
        phone: form.phone,
        smsCode: form.smsCode,
        password: form.password,
      },
    })
    // 注册成功 → 跳登录页并显示提示
    await navigateTo('/auth/login?registered=1')
  } catch (err: any) {
    error.value = err.data?.message ?? err.message ?? '注册失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>
