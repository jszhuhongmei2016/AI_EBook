<template>
  <div class="min-h-screen page-texture">
    <div class="max-w-4xl mx-auto px-4 py-10">

      <!-- 页头 -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="font-title text-3xl text-story-cover">📖 我的书架</h1>
          <p class="font-ui text-sm text-story-text/50 mt-1">你和孩子共同创作的故事</p>
        </div>
        <NuxtLink to="/story/new" class="btn-primary flex items-center gap-2">
          <span>✨</span> 创作新故事
        </NuxtLink>
      </div>

      <!-- 加载中 -->
      <div v-if="pending" class="space-y-4">
        <div v-for="i in 3" :key="i"
          class="bg-white rounded-3xl border border-story-border p-5 flex gap-4 animate-pulse">
          <div class="w-24 h-24 rounded-2xl bg-story-border/30 shrink-0"></div>
          <div class="flex-1 space-y-2 pt-1">
            <div class="h-5 bg-story-border/30 rounded-full w-1/2"></div>
            <div class="h-4 bg-story-border/20 rounded-full w-3/4"></div>
            <div class="h-4 bg-story-border/20 rounded-full w-2/3"></div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else-if="!stories.length" class="text-center py-24">
        <div class="text-6xl mb-4">🌱</div>
        <p class="font-title text-xl text-story-text/40 mb-2">书架还是空的</p>
        <p class="font-ui text-sm text-story-text/30 mb-6">和孩子一起创作第一个故事吧！</p>
        <NuxtLink to="/story/new" class="btn-primary inline-block">✨ 开始创作</NuxtLink>
      </div>

      <!-- 故事列表 -->
      <div v-else class="space-y-4">
        <div
          v-for="story in stories"
          :key="story.id"
          class="bg-white rounded-3xl border border-story-border overflow-hidden
                 hover:border-story-cover/30 hover:shadow-sm transition-all duration-200"
        >
          <div class="flex gap-4 p-5">
            <!-- 封面缩略图 -->
            <div class="w-24 h-24 rounded-2xl overflow-hidden shrink-0
                        bg-gradient-to-br from-brand-100 to-accent-sky/20 flex items-center justify-center">
              <img
                v-if="story.coverUrl"
                :src="story.coverUrl"
                :alt="story.title"
                class="w-full h-full object-cover"
              />
              <span v-else class="text-3xl">{{ artStyleEmoji(story.artStyle) }}</span>
            </div>

            <!-- 内容区 -->
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <h2 class="font-title text-lg text-story-cover leading-tight truncate">
                  {{ story.title }}
                </h2>
                <!-- 状态徽章 -->
                <span :class="statusClass(story.status)"
                  class="shrink-0 text-xs font-ui px-2.5 py-0.5 rounded-full whitespace-nowrap">
                  {{ statusLabel(story.status) }}
                </span>
              </div>

              <!-- 主角 -->
              <p v-if="story.characters.length" class="font-ui text-xs text-story-text/50 mt-0.5 mb-1">
                主角：{{ story.characters.map((c: any) => c.nickname).join('、') }}
              </p>

              <!-- 预览 -->
              <p class="font-body text-sm text-story-text/60 line-clamp-2 leading-relaxed">
                {{ story.preview }}…
              </p>

              <!-- 审核未通过原因 -->
              <p v-if="story.status === 'rejected' && story.reviewNote"
                class="mt-1.5 text-xs font-ui text-red-500 line-clamp-1">
                未通过：{{ story.reviewNote }}
              </p>

              <!-- 底部操作 -->
              <div class="mt-3 flex items-center gap-3 flex-wrap">
                <!-- 数据（仅已发布） -->
                <template v-if="story.status === 'published'">
                  <span class="text-xs font-ui text-story-text/40">❤️ {{ story.likeCount }}</span>
                  <span class="text-xs font-ui text-story-text/40">👁️ {{ story.viewCount }}</span>
                  <!-- 可见性切换 -->
                  <select
                    :value="story.visibility"
                    @change="changeVisibility(story.id, ($event.target as HTMLSelectElement).value)"
                    :disabled="story._changingVisibility"
                    class="text-xs font-ui border border-story-border/60 rounded-full px-2 py-0.5 bg-white text-story-text/70 disabled:opacity-50">
                    <option value="private">🔒 私密</option>
                    <option value="public">👁️ 公开</option>
                    <option value="open">🌐 开放</option>
                  </select>
                </template>
                <span class="text-xs font-ui text-story-text/30 mr-auto">
                  {{ formatDate(story.updatedAt) }}
                </span>

                <!-- 操作按鈕 -->
                <NuxtLink :to="`/story/${story.id}`" class="btn-choice text-xs px-4 py-1.5">
                  {{ story.status === 'draft' || story.status === 'rejected' ? '✏️ 继续' : '📖 阅读' }}
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ART_STYLES } from '~/types/story'
import { useAuthStore } from '~/store/useAuthStore'

definePageMeta({ middleware: 'auth', layout: 'default' })
useSeoMeta({ title: '我的书架 · 我的故事星球' })

const auth = useAuthStore()

const { data, pending, error: fetchError, refresh } = await useAsyncData(
  'my-stories',
  () => $fetch<any[]>('/api/stories/my', {
    headers: { Authorization: `Bearer ${auth.token}` },
  }),
)

// token 过期 → 登出并跳转登录页
watchEffect(() => {
  const status = (fetchError.value as any)?.statusCode ?? (fetchError.value as any)?.status
  if (status === 401) {
    auth.logout()
    navigateTo('/auth/login')
  }
})

const stories = computed(() => (data.value ?? []).map((s: any) => ({ ...s, _changingVisibility: false })))

async function changeVisibility(storyId: string, val: string) {
  if (!auth.token) return
  const story = stories.value.find((s: any) => s.id === storyId)
  if (story) story._changingVisibility = true
  try {
    await $fetch(`/api/story/${storyId}/visibility`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${auth.token}` },
      body: { visibility: val },
    })
    await refresh()
  } catch (e: any) {
    alert(e?.data?.message ?? '修改失败')
  } finally {
    if (story) story._changingVisibility = false
  }
}

function artStyleEmoji(artStyle: string) {
  return (ART_STYLES as any)[artStyle]?.emoji ?? '📖'
}

function statusLabel(status: string) {
  const map: Record<string, string> = {
    draft: '草稿',
    pending: '⏳ 审核中',
    published: '✅ 已发布',
    rejected: '❌ 未通过',
  }
  return map[status] ?? status
}

function statusClass(status: string) {
  const map: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-500',
    pending: 'bg-amber-100 text-amber-700',
    published: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-600',
  }
  return map[status] ?? 'bg-gray-100 text-gray-500'
}

function formatDate(dateStr: string | Date) {
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 30) return `${days}天前`
  const m = d.getMonth() + 1
  const day = d.getDate()
  return `${m}月${day}日`
}
</script>
