<template>
  <header class="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-story-border">
    <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
      <!-- Logo -->
      <NuxtLink to="/" class="flex items-center gap-2">
        <img :src="'/images/logo.png'" alt="故事星球" class="h-9 w-auto object-contain" />
        <span class="font-title text-xl text-story-cover">我的故事星球</span>
      </NuxtLink>

      <!-- 导航 -->
      <nav class="hidden md:flex items-center gap-6 font-ui text-sm">
        <NuxtLink to="/stories" class="flex items-center gap-1.5 hover:text-brand-500 transition-colors">
          📚 故事广场
        </NuxtLink>
        <NuxtLink to="/library" class="flex items-center gap-1.5 hover:text-brand-500 transition-colors">
          <BookOpen :size="15" />我的书架
        </NuxtLink>
        <NuxtLink to="/children" class="flex items-center gap-1.5 hover:text-brand-500 transition-colors">
          <Users :size="15" />孩子档案
        </NuxtLink>
      </nav>

      <!-- 用户区 -->
      <div class="flex items-center gap-3">
        <NuxtLink v-if="!isLoggedIn" to="/auth/login" class="btn-primary text-sm">
          登录
        </NuxtLink>

        <!-- 已登录：头像 + 下拉菜单 -->
        <div v-else ref="menuRef" class="relative">
          <button
            class="flex items-center gap-2 px-3 py-1.5 rounded-full
                   bg-brand-50 hover:bg-brand-100 border border-brand-200
                   font-ui text-sm text-story-text transition-colors"
            @click="showMenu = !showMenu"
          >
            <User :size="15" />
            <span class="hidden sm:block max-w-[80px] truncate">{{ displayName }}</span>
            <ChevronDown :size="14" class="text-story-text/40" />
          </button>

          <!-- 下拉面板 -->
          <div
            v-show="showMenu"
            class="absolute right-0 top-full mt-2 w-44 bg-white rounded-2xl
                   shadow-lg border border-story-border py-1 z-50"
          >
            <button
              class="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-ui
                     text-story-text/60 hover:bg-orange-50 hover:text-accent-coral
                     transition-colors"
              @click="logout"
            >
              <LogOut :size="15" /> 退出登录
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ChevronDown, LogOut, User } from '@lucide/vue'
import { storeToRefs } from 'pinia'

const authStore = useAuthStore()
const { isLoggedIn, displayName } = storeToRefs(authStore)
const showMenu = ref(false)
const menuRef = ref<HTMLElement | null>(null)

function logout() {
  authStore.logout()
  showMenu.value = false
  navigateTo('/')
}

// 点击菜单外部时关闭
function handleOutsideClick(e: MouseEvent) {
  if (menuRef.value && !menuRef.value.contains(e.target as Node)) {
    showMenu.value = false
  }
}

onMounted(() => document.addEventListener('click', handleOutsideClick, true))
onUnmounted(() => document.removeEventListener('click', handleOutsideClick, true))
</script>
