<template>
  <div class="min-h-screen page-texture">
    <div class="max-w-2xl mx-auto px-4 py-10 pb-24">

      <!-- 页头 -->
      <div class="text-center mb-10">
        <div class="text-5xl animate-bounce-gentle inline-block mb-3">✨</div>
        <h1 class="font-title text-4xl text-story-cover">开始新故事</h1>
        <p class="text-story-text/50 font-ui text-sm mt-1">为孩子创作一段专属的奇妙冒险</p>
      </div>

      <!-- 全局错误 -->
      <div
        v-if="error"
        class="mb-6 flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200
               rounded-2xl text-sm text-red-600 font-ui"
      >
        <AlertCircle :size="16" class="flex-shrink-0" />
        {{ error }}
      </div>

      <!-- ① 选主角 -->
      <div class="mb-8">
        <h2 class="font-title text-lg text-story-cover mb-4 flex items-center gap-2">
          <span class="w-7 h-7 rounded-full bg-brand-400 text-white text-xs
                        flex items-center justify-center font-ui font-bold">1</span>
          选择故事主角
        </h2>

        <!-- 加载中 -->
        <div v-if="loadingChildren" class="flex justify-center py-10">
          <div class="w-8 h-8 border-4 border-brand-200 border-t-brand-400 rounded-full animate-spin" />
        </div>

        <!-- 无档案 -->
        <div v-else-if="children.length === 0"
          class="text-center py-10 bg-white rounded-3xl border border-story-border">
          <p class="text-4xl mb-2">👶</p>
          <p class="text-sm text-story-text/50 font-ui mb-4">还没有孩子档案，先去添加吧</p>
          <NuxtLink to="/children" class="btn-primary text-sm">去添加孩子</NuxtLink>
        </div>

        <!-- 孩子列表 -->
        <div v-else class="grid grid-cols-3 gap-3">
          <button
            v-for="child in children"
            :key="child.id"
            class="relative flex flex-col items-center gap-2 py-5 px-2 rounded-3xl border-2
                   transition-all duration-150 font-ui text-sm bg-white"
            :class="selectedChildIds.includes(child.id)
              ? 'border-brand-400 bg-brand-50'
              : 'border-story-border hover:border-brand-300'"
            @click="toggleChild(child.id)"
          >
            <!-- 选中角标 -->
            <div
              v-if="selectedChildIds.includes(child.id)"
              class="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-brand-400
                     flex items-center justify-center"
            >
              <Check :size="11" class="text-white" />
            </div>
            <!-- 照片圈 -->
            <div
              class="w-14 h-14 rounded-full border-4 overflow-hidden
                     bg-story-bg flex items-center justify-center"
              :class="selectedChildIds.includes(child.id)
                ? 'border-brand-300'
                : 'border-story-border'"
            >
              <img
                v-if="photoUrls[child.id]"
                :src="photoUrls[child.id]"
                :alt="child.nickname"
                class="w-full h-full object-cover"
              />
              <span v-else class="text-2xl">
                {{ child.gender === 'female' ? '👧' : child.gender === 'male' ? '👦' : '🧒' }}
              </span>
            </div>
            <span class="text-story-text text-sm font-ui truncate w-full text-center px-1">
              {{ child.nickname }}
            </span>
            <span v-if="child.age" class="text-xs text-story-text/40 -mt-1">{{ child.age }} 岁</span>
          </button>
        </div>

        <p v-if="children.length > 0" class="text-xs text-story-text/30 font-ui mt-2 text-center">
          最多可选 3 个孩子共同参与故事
        </p>
      </div>

      <!-- ② 故事主题 -->
      <div class="mb-8">
        <h2 class="font-title text-lg text-story-cover mb-4 flex items-center gap-2">
          <span class="w-7 h-7 rounded-full bg-brand-400 text-white text-xs
                        flex items-center justify-center font-ui font-bold">2</span>
          讲个什么故事？
        </h2>

        <div class="bg-white rounded-3xl border border-story-border p-4">
          <textarea
            v-model="theme"
            rows="3"
            maxlength="100"
            placeholder="例如：小熊在森林里找到了一块神奇的糖果……"
            class="w-full font-ui text-sm text-story-text placeholder:text-story-text/30
                   focus:outline-none resize-none bg-transparent"
          />
          <div class="flex justify-end mt-1">
            <span class="text-xs text-story-text/30 font-ui">{{ theme.length }}/100</span>
          </div>
        </div>

        <!-- 快速示例 -->
        <div class="mt-3">
          <!-- 加载中骨架 -->
          <div v-if="loadingThemes" class="flex flex-wrap gap-2">
            <div
              v-for="i in 5" :key="i"
              class="h-7 rounded-full bg-story-border/60 animate-pulse"
              :style="{ width: `${60 + i * 12}px` }"
            />
          </div>

          <!-- 主题列表 + 换一批 -->
          <div v-else class="flex flex-wrap gap-2 items-center">
            <button
              v-for="eg in themeExamples"
              :key="eg"
              class="text-xs px-3 py-1.5 rounded-full bg-white border border-story-border
                     text-story-text/60 hover:border-brand-400 hover:text-brand-500
                     transition-colors font-ui"
              @click="theme = eg"
            >
              {{ eg }}
            </button>
            <button
              class="text-xs px-3 py-1.5 rounded-full border border-dashed border-brand-300
                     text-brand-400 hover:bg-brand-50 transition-colors font-ui flex items-center gap-1"
              :disabled="refreshingThemes"
              @click="refreshThemes"
            >
              <span :class="{ 'animate-spin inline-block': refreshingThemes }">✦</span>
              换一批
            </button>
          </div>
        </div>
      </div>

      <!-- ③ 插图风格 -->
      <div class="mb-10">
        <h2 class="font-title text-lg text-story-cover mb-4 flex items-center gap-2">
          <span class="w-7 h-7 rounded-full bg-brand-400 text-white text-xs
                        flex items-center justify-center font-ui font-bold">3</span>
          选择插图风格
        </h2>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            v-for="(style, key) in ART_STYLES"
            :key="key"
            class="flex flex-col items-center gap-2 py-6 rounded-3xl border-2 bg-white
                   transition-all duration-150"
            :class="artStyle === key
              ? 'border-brand-400 bg-brand-50'
              : 'border-story-border hover:border-brand-300'"
            @click="artStyle = (key as ArtStyleKey)"
          >
            <span class="text-3xl">{{ style.emoji }}</span>
            <span class="text-sm font-ui text-story-text">{{ style.label }}</span>
          </button>
        </div>
      </div>

      <!-- 提交按钮（悬浮底部） -->
      <div class="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-3 bg-gradient-to-t from-white/95 to-transparent">
        <div class="max-w-2xl mx-auto">
          <button
            class="w-full py-4 rounded-3xl font-ui text-base font-medium transition-all
                   flex items-center justify-center gap-2"
            :class="canSubmit && !creating
              ? 'bg-brand-400 hover:bg-brand-500 text-white shadow-lg active:scale-[0.98]'
              : 'bg-story-bg text-story-text/30 cursor-not-allowed'"
            :disabled="!canSubmit || creating"
            @click="createStory"
          >
            <template v-if="creating">
              <div class="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              正在编织故事，请稍候…
            </template>
            <template v-else>
              🪄 开始创作故事
            </template>
          </button>
          <p v-if="!canSubmit && children.length > 0 && !creating"
            class="text-center text-xs text-story-text/40 font-ui mt-2">
            {{ !selectedChildIds.length ? '请先选择至少一个孩子' : '故事主题至少需要 5 个字' }}
          </p>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { AlertCircle, Check } from '@lucide/vue'
import { ART_STYLES, type ArtStyleKey } from '~/types/story'
import type { ChildProfile } from '~/composables/useChildren'

definePageMeta({ middleware: 'auth' })
useSeoMeta({ title: '开始新故事 · 我的故事星球', robots: 'noindex' })

const authStore = useAuthStore()
const { fetchAll, fetchPhotoUrl } = useChildren()

// ─── 孩子数据 ───
const children     = ref<ChildProfile[]>([])
const photoUrls    = ref<Record<string, string>>({})
const loadingChildren = ref(true)

// ─── 表单状态 ───
const selectedChildIds = ref<string[]>([])
const theme    = ref('')
const artStyle = ref<ArtStyleKey>('watercolor')
const creating = ref(false)
const error    = ref('')

// ─── 动态主题建议 ───
const themeExamples    = ref<string[]>([])
const loadingThemes    = ref(true)
const refreshingThemes = ref(false)

async function loadThemes() {
  try {
    const res = await $fetch<{ themes: string[] }>('/api/story/theme-suggestions')
    themeExamples.value = res.themes ?? []
  } catch {
    // 静默失败，不展示建议
    themeExamples.value = []
  } finally {
    loadingThemes.value    = false
    refreshingThemes.value = false
  }
}

async function refreshThemes() {
  refreshingThemes.value = true
  // 强制绕过缓存（加随机参数）
  try {
    const res = await $fetch<{ themes: string[] }>('/api/story/theme-suggestions', {
      query: { t: Date.now() },
    })
    themeExamples.value = res.themes ?? []
  } catch {
    // 静默失败
  } finally {
    refreshingThemes.value = false
  }
}

const canSubmit = computed(
  () => selectedChildIds.value.length > 0 && theme.value.trim().length >= 5,
)

// ─── 加载孩子档案 ───
onMounted(async () => {
  loadThemes()
  try {
    children.value = await fetchAll()
    // 默认全选（最多 3 个）
    selectedChildIds.value = children.value.slice(0, 3).map((c) => c.id)
    // 预加载照片
    for (const child of children.value) {
      if (child.photoKey) {
        fetchPhotoUrl(child.id)
          .then((url) => { photoUrls.value[child.id] = url })
          .catch(() => {})
      }
    }
  } catch (e: any) {
    const status = e?.statusCode ?? e?.status
    if (status === 401) {
      authStore.logout()
      await navigateTo('/auth/login')
      return
    }
    // 其他错误静默处理，children 保持空数组
  } finally {
    loadingChildren.value = false
  }
})

onUnmounted(() => {
  Object.values(photoUrls.value).forEach((url) => URL.revokeObjectURL(url))
})

// ─── 切换主角选择（至少保留 1 个，最多 3 个）───
function toggleChild(id: string) {
  const idx = selectedChildIds.value.indexOf(id)
  if (idx >= 0) {
    if (selectedChildIds.value.length > 1) {
      selectedChildIds.value.splice(idx, 1)
    }
  } else {
    if (selectedChildIds.value.length < 3) {
      selectedChildIds.value.push(id)
    }
  }
}

// ─── 创建故事 ───
async function createStory() {
  if (!canSubmit.value || creating.value) return
  creating.value = true
  error.value = ''
  try {
    const result = await $fetch<{ storyId: string; rootNodeId: string }>('/api/story/create', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: {
        theme: theme.value.trim(),
        childIds: selectedChildIds.value,
        artStyle: artStyle.value,
      },
    })
    await navigateTo(`/story/${result.storyId}`)
  } catch (e: any) {
    error.value = e.data?.message ?? 'AI 编织故事时出了点小问题，请重试 😢'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } finally {
    creating.value = false
  }
}
</script>
