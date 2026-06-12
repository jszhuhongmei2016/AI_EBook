<template>
  <div class="min-h-screen page-texture">
    <div class="max-w-5xl mx-auto px-4 py-10">

      <!-- 页头 -->
      <div class="mb-8 text-center">
        <div class="text-5xl mb-3">📚</div>
        <h1 class="font-title text-4xl text-story-cover mb-2">故事广场</h1>
        <p class="font-ui text-story-text/60 text-sm">孩子们创作的奇妙冒险，等你来读</p>
      </div>

      <!-- 排序切换 -->
      <div class="flex gap-2 mb-6 justify-center">
        <button
          v-for="tab in tabs" :key="tab.value"
          @click="setSort(tab.value)"
          :class="[
            'px-5 py-2 rounded-full font-ui text-sm transition-all',
            sort === tab.value
              ? 'bg-story-cover text-white shadow-md'
              : 'bg-white border border-story-border text-story-text/70 hover:border-story-cover/40'
          ]"
        >{{ tab.label }}</button>
      </div>

      <!-- 加载中 -->
      <div v-if="pending" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div v-for="i in 6" :key="i"
          class="bg-white rounded-3xl shadow-sm border border-story-border overflow-hidden animate-pulse">
          <div class="h-40 bg-story-border/30"></div>
          <div class="p-4 space-y-2">
            <div class="h-5 bg-story-border/30 rounded-full w-3/4"></div>
            <div class="h-4 bg-story-border/20 rounded-full w-1/2"></div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else-if="!stories.length" class="text-center py-20">
        <div class="text-6xl mb-4">🌟</div>
        <p class="font-title text-xl text-story-text/50">还没有故事，成为第一个发布的人吧！</p>
        <NuxtLink to="/story/new" class="btn-primary mt-6 inline-block">✨ 创作故事</NuxtLink>
      </div>

      <!-- 故事卡片网格 -->
      <div v-else class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <NuxtLink
          v-for="story in stories" :key="story.id"
          :to="`/story/${story.id}`"
          class="group bg-white rounded-3xl shadow-sm border border-story-border overflow-hidden
                 hover:shadow-md hover:border-story-cover/30 transition-all duration-200"
        >
          <!-- 封面插图 -->
          <div class="h-40 bg-gradient-to-br from-brand-100 to-accent-sky/20 overflow-hidden relative">
            <img v-if="story.coverUrl" :src="story.coverUrl"
              :alt="story.title"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            <div v-else class="w-full h-full flex items-center justify-center">
              <span class="text-5xl">{{ artStyleEmoji(story.artStyle) }}</span>
            </div>
            <!-- 画风标签 -->
            <span class="absolute top-2 right-2 bg-white/80 backdrop-blur-sm
                         text-xs font-ui text-story-text/70 px-2 py-0.5 rounded-full">
              {{ artStyleLabel(story.artStyle) }}
            </span>
          </div>

          <!-- 内容 -->
          <div class="p-4">
            <h3 class="font-title text-lg text-story-cover mb-1 line-clamp-1">{{ story.title }}</h3>
            <!-- 主角 -->
            <p v-if="story.characters.length" class="font-ui text-xs text-story-text/50 mb-2">
              主角：{{ story.characters.map(c => c.nickname).join('、') }}
            </p>
            <!-- 预览文字 -->
            <p class="font-body text-sm text-story-text/70 line-clamp-2 leading-relaxed">
              {{ story.preview }}…
            </p>

            <!-- 底部统计 -->
            <div class="mt-3 flex items-center gap-3 text-xs font-ui text-story-text/40">
              <span>❤️ {{ story.likeCount }}</span>
              <span>👁️ {{ story.viewCount }}</span>
              <span class="ml-auto">{{ formatDate(story.publishedAt) }}</span>
            </div>
          </div>
        </NuxtLink>
      </div>

      <!-- 加载更多 -->
      <div v-if="hasMore" class="mt-8 text-center">
        <button @click="loadMore" :disabled="loadingMore"
          class="btn-choice px-8 py-2.5 disabled:opacity-50">
          {{ loadingMore ? '加载中…' : '加载更多故事' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ART_STYLES } from '~/types/story'

definePageMeta({ layout: 'default' })
useSeoMeta({ title: '故事广场 · 我的故事星球' })

const tabs = [
  { label: '🔥 最热', value: 'hot' },
  { label: '🆕 最新', value: 'latest' },
]

const sort = ref<'hot' | 'latest'>('latest')
const page = ref(1)
const stories = ref<any[]>([])
const hasMore = ref(false)
const loadingMore = ref(false)

// 初始加载
const { pending, refresh } = await useAsyncData(
  () => `stories-${sort.value}`,
  () => $fetch<any>(`/api/stories?sort=${sort.value}&page=1`),
  {
    watch: [sort],
    transform(data) {
      stories.value = data.stories
      hasMore.value = data.hasMore
      page.value = 1
      return data
    },
  }
)

async function setSort(val: 'hot' | 'latest') {
  sort.value = val
}

async function loadMore() {
  loadingMore.value = true
  try {
    const next = page.value + 1
    const data = await $fetch<any>(`/api/stories?sort=${sort.value}&page=${next}`)
    stories.value.push(...data.stories)
    hasMore.value = data.hasMore
    page.value = next
  } finally {
    loadingMore.value = false
  }
}

function artStyleEmoji(key: string) {
  return (ART_STYLES as any)[key]?.emoji ?? '📖'
}
function artStyleLabel(key: string) {
  return (ART_STYLES as any)[key]?.label ?? key
}
function formatDate(iso?: string) {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}
</script>
