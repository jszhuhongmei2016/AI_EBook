<template>
  <div class="min-h-screen page-texture">

    <!-- 阅读器主体 -->
    <div class="max-w-2xl mx-auto px-4 py-8">

      <!-- 顶部：标题 + 操作 -->
      <div class="flex items-start gap-3 mb-6">
        <NuxtLink to="/stories" class="mt-1 text-story-text/40 hover:text-story-cover transition-colors shrink-0">
          ← 广场
        </NuxtLink>
        <div class="flex-1 min-w-0">
          <h1 class="font-title text-2xl text-story-cover leading-tight">{{ story?.title }}</h1>
          <p v-if="story?.characters?.length" class="font-ui text-xs text-story-text/50 mt-0.5">
            主角：{{ story.characters.map((c: any) => c.nickname).join('、') }}
          </p>
        </div>
        <!-- 作者操作 -->
        <div v-if="story?.isOwner" class="shrink-0 flex gap-2">
          <!-- 草稿/被拒绝：可选可见性再发布 -->
          <template v-if="story.status === 'draft' || story.status === 'rejected'">
            <select v-model="publishTargetVisibility"
              class="text-xs font-ui border border-story-border rounded-full px-3 py-1.5 bg-white text-story-text/80">
              <option value="public">👁️ 公开</option>
              <option value="open">🌐 开放</option>
            </select>
            <button @click="publishStory" :disabled="publishing"
              class="btn-primary text-sm px-4 py-1.5 disabled:opacity-50">
              {{ publishing ? '提交中…' : '📢 发布' }}
            </button>
          </template>
          <span v-else-if="story.status === 'pending'"
            class="text-xs font-ui bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full">
            ⏳ 审核中
          </span>
          <!-- 已发布：快速切换可见性 -->
          <template v-else-if="story.status === 'published'">
            <select :value="story.visibility" @change="changeVisibility(($event.target as HTMLSelectElement).value)"
              :disabled="changingVisibility"
              class="text-xs font-ui border border-story-border rounded-full px-3 py-1.5 bg-white text-story-text/80 disabled:opacity-50">
              <option value="private">🔒 私密</option>
              <option value="public">👁️ 公开</option>
              <option value="open">🌐 开放</option>
            </select>
          </template>
        </div>
        <!-- 非作者：显示故事的可见性标签 -->
        <div v-else-if="story && story.visibility !== 'private'" class="shrink-0">
          <span class="text-xs font-ui px-3 py-1.5 rounded-full"
            :class="story.visibility === 'open'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-gray-100 text-gray-600'">
            {{ story.visibility === 'open' ? '🌐 开放' : '👁️ 公开' }}
          </span>
        </div>
      </div>

      <!-- 审核结果提示 -->
      <div v-if="story?.status === 'rejected' && story.reviewNote"
        class="mb-5 p-4 bg-red-50 border border-red-200 rounded-2xl text-sm font-ui text-red-700">
        <strong>审核未通过：</strong>{{ story.reviewNote }}
      </div>
      <div v-if="story?.status === 'published' && story.reviewNote"
        class="mb-5 p-4 bg-green-50 border border-green-200 rounded-2xl text-sm font-ui text-green-700">
        <strong>✅ 审核通过：</strong>{{ story.reviewNote }}
      </div>

      <!-- 加载中 -->
      <div v-if="pending" class="space-y-4">
        <div class="h-56 bg-story-border/20 rounded-3xl animate-pulse"></div>
        <div class="space-y-2 p-6 bg-white rounded-3xl">
          <div class="h-4 bg-story-border/20 rounded-full w-full animate-pulse"></div>
          <div class="h-4 bg-story-border/20 rounded-full w-5/6 animate-pulse"></div>
          <div class="h-4 bg-story-border/20 rounded-full w-4/6 animate-pulse"></div>
        </div>
      </div>

      <!-- 故事节点 -->
      <template v-else-if="node">

        <!-- 插图 -->
        <div class="rounded-3xl overflow-hidden mb-5 shadow-sm border border-story-border/50
                    bg-gradient-to-br from-brand-50 to-accent-sky/10 min-h-48 flex items-center justify-center">
          <img v-if="node.illustrationUrl" :src="node.illustrationUrl" :alt="story?.title"
            class="w-full object-cover rounded-3xl" />
          <div v-else class="py-12 text-center">
            <div class="text-5xl mb-2">{{ artStyleEmoji }}</div>
            <p class="text-story-text/30 text-sm font-ui">插图生成中…</p>
          </div>
        </div>

        <!-- 故事正文 -->
        <div class="bg-white rounded-3xl p-6 shadow-sm border border-story-border/50 mb-5">
          <p class="font-body story-text text-base leading-relaxed whitespace-pre-line">{{ node.storyText }}</p>
        </div>

        <!-- 结局 -->
        <div v-if="node.isEnding" class="py-6">
          <div class="text-center mb-6">
            <div class="text-4xl mb-3">🎉</div>
            <p class="font-title text-xl text-story-cover mb-1">故事创作完成！</p>
            <p class="font-ui text-sm text-story-text/50">这是一个精彩的结局！</p>
          </div>

          <!-- 作者：发布故事（草稿 / 审核被拒） -->
          <div v-if="story?.isOwner && (story.status === 'draft' || story.status === 'rejected')"
            class="mb-5 p-5 bg-brand-50 rounded-3xl border border-brand-200 text-center">
            <p class="font-title text-base text-story-cover mb-1">📢 分享给更多人</p>
            <p class="font-ui text-xs text-story-text/50 mb-3">
              发布后经 AI 审核，通过即可在广场展示
            </p>
            <div class="flex items-center gap-2 justify-center flex-wrap">
              <select v-model="publishTargetVisibility"
                class="text-xs font-ui border border-story-border rounded-full px-3 py-2 bg-white text-story-text/80">
                <option value="public">👁️ 公开（只读）</option>
                <option value="open">🌐 开放（他人可续写）</option>
              </select>
              <button @click="publishStory" :disabled="publishing"
                class="btn-primary text-sm px-5 py-2 disabled:opacity-50">
                {{ publishing ? '提交审核中…' : '📢 发布故事' }}
              </button>
            </div>
          </div>

          <!-- 点赞（公开/开放故事） -->
          <button v-if="story?.visibility !== 'private'"
            @click="toggleLike"
            :class="[
              'flex items-center gap-2 mx-auto px-6 py-2.5 rounded-full font-ui text-sm transition-all',
              isLiked
                ? 'bg-red-100 text-red-600 border border-red-200'
                : 'bg-white border border-story-border text-story-text/70 hover:border-red-300'
            ]">
            <span>{{ isLiked ? '❤️' : '🤍' }}</span>
            <span>{{ isLiked ? '已点赞' : '点个赞' }}</span>
            <span class="text-xs opacity-60">{{ likeCount }}</span>
          </button>

          <div class="flex gap-3 justify-center mt-4">
            <button @click="restartStory" class="btn-choice px-6 py-2">🔄 重新开始</button>
            <NuxtLink v-if="auth.isLoggedIn" to="/story/new" class="btn-primary px-6 py-2">✨ 再创一个</NuxtLink>
          </div>

          <!-- 游客引导：登录后创作自己的故事 -->
          <div v-if="!auth.isLoggedIn" class="mt-6 p-5 bg-brand-50 rounded-3xl border border-brand-200 text-center">
            <div class="text-3xl mb-2">✨</div>
            <p class="font-title text-base text-story-cover mb-1">想为自己的孩子创作故事？</p>
            <p class="font-ui text-xs text-story-text/50 mb-4">登录后即可创作专属故事、保存到书架</p>
            <div class="flex gap-3 justify-center">
              <NuxtLink to="/auth/login" class="btn-choice px-5 py-2 text-sm">登录</NuxtLink>
              <NuxtLink to="/auth/register" class="btn-primary px-5 py-2 text-sm">免费注册</NuxtLink>
            </div>
          </div>
        </div>

        <!-- 选择分支 -->
        <div v-else-if="(node.choices as any[]).length">
          <p class="font-ui text-sm text-story-text/50 text-center mb-3">接下来……</p>
          <!-- 非作者＋未探索分支提示 -->
          <div v-if="unexploredMsg"
            class="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-2xl text-sm font-ui text-amber-700 text-center">
            {{ unexploredMsg }}
          </div>
          <div class="space-y-3">
            <button
              v-for="(choice, i) in (node.choices as any[])" :key="i"
              @click="makeChoice(choice)"
              :disabled="loadingNext"
              :class="[
                'w-full text-left px-5 py-4 bg-white border-2 rounded-2xl font-ui text-sm text-story-text active:scale-[0.98] transition-all disabled:opacity-50',
                choice.nextNodeId
                  ? 'border-story-border hover:border-story-cover/50 hover:bg-brand-50/30'
                  : story?.isOwner
                    ? 'border-story-border hover:border-story-cover/50 hover:bg-brand-50/30'
                    : story?.visibility === 'open'
                      ? 'border-blue-200 hover:border-blue-400 hover:bg-blue-50/30'
                      : 'border-dashed border-story-border/50 opacity-60 cursor-not-allowed'
              ]">
              <span class="text-story-cover font-semibold mr-2">{{ ['A', 'B', 'C'][i] }}.</span>
              {{ choice.text }}
              <span v-if="!choice.nextNodeId && !story?.isOwner" class="ml-1 text-xs opacity-50">
                {{ story?.visibility === 'open' ? '(可探索)' : '(未探索)' }}
              </span>
            </button>
          </div>
          <div v-if="loadingNext" class="text-center mt-4">
            <div class="inline-block w-6 h-6 border-2 border-story-cover/30 border-t-story-cover
                         rounded-full animate-spin"></div>
            <span class="font-ui text-sm text-story-text/50 ml-2">故事续写中…</span>
          </div>
        </div>
      </template>

      <!-- 404 -->
      <div v-else class="text-center py-16">
        <div class="text-5xl mb-4">📭</div>
        <p class="font-title text-xl text-story-text/50">故事不见了</p>
        <p v-if="fetchError" class="text-xs text-red-400 mt-2 font-ui">{{ fetchError.data?.message ?? fetchError.message }}</p>
        <NuxtLink to="/stories" class="btn-choice mt-4 inline-block">返回故事广场</NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ART_STYLES } from '~/types/story'
import { useAuthStore } from '~/store/useAuthStore'

definePageMeta({ layout: 'default' })


const route = useRoute()
const storyId = route.params.id as string
const auth = useAuthStore()

// 获取故事和根节点
// 尝试从 localStorage 恢复上次阅读位置（仅客户端）
const savedNodeId = process.client ? (localStorage.getItem(`story-node-${storyId}`) ?? undefined) : undefined
const currentNodeId = ref<string | undefined>(savedNodeId)
const { data, pending, error: fetchError, refresh } = await useAsyncData(
  `story-${storyId}`,
  () => $fetch<any>(`/api/story/${storyId}${currentNodeId.value ? `?nodeId=${currentNodeId.value}` : ''}`, {
    headers: auth.token ? { Authorization: `Bearer ${auth.token}` } : {},
  }),
)

const story = computed(() => data.value?.story)
const node = computed(() => data.value?.node)
const isLiked = ref(data.value?.isLiked ?? false)
const likeCount = ref(story.value?.likeCount ?? 0)

const artStyleEmoji = computed(() => (ART_STYLES as any)[story.value?.artStyle ?? '']?.emoji ?? '📖')

useSeoMeta({
  title: computed(() => story.value ? `${story.value.title} · 我的故事星球` : '故事阅读 · 我的故事星球'),
})

// 发布故事
const publishing = ref(false)
const publishTargetVisibility = ref<'public' | 'open'>('public')
async function publishStory() {
  if (!auth.token) return
  publishing.value = true
  try {
    const res = await $fetch<any>(`/api/story/${storyId}/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${auth.token}` },
      body: { visibility: publishTargetVisibility.value },
    })
    await refresh()
    if (!res.success) {
      alert(`审核未通过：${res.message}`)
    }
  } catch (e: any) {
    alert(e?.data?.message ?? '发布失败，请重试')
  } finally {
    publishing.value = false
  }
}

// 已发布故事切换可见性
const changingVisibility = ref(false)
async function changeVisibility(val: string) {
  if (!auth.token || changingVisibility.value) return
  changingVisibility.value = true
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
    changingVisibility.value = false
  }
}

// 选择分支 → 续写下一节点
const loadingNext = ref(false)
const unexploredMsg = ref('')
async function makeChoice(choice: { text: string; direction: string; nextNodeId?: string }) {
  if (loadingNext.value) return
  unexploredMsg.value = ''

  // 辅助：直接拉取指定节点并更新 data
  async function fetchNode(nodeId: string) {
    const newData = await $fetch<any>(`/api/story/${storyId}?nodeId=${nodeId}`, {
      headers: auth.token ? { Authorization: `Bearer ${auth.token}` } : {},
    })
    data.value = newData
  }

  // 已有下一节点 → 所有人可直接跳转
  if (choice.nextNodeId) {
    loadingNext.value = true
    try {
      await fetchNode(choice.nextNodeId)
      currentNodeId.value = choice.nextNodeId
      if (process.client) localStorage.setItem(`story-node-${storyId}`, choice.nextNodeId)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e: any) {
      alert(e?.data?.message ?? '加载下一节失败，请重试')
    } finally {
      loadingNext.value = false
    }
    return
  }

  // 未探索分支：判断权限
  const isOwner = story.value?.isOwner
  const visibility = story.value?.visibility

  if (!isOwner) {
    if (visibility === 'public') {
      // public 故事：他人不能生成
      unexploredMsg.value = '这条路还没被作者探索，请试试其他选项 🔍'
      return
    }
    if (visibility === 'open' && !auth.isLoggedIn) {
      // open 故事 + 未登录 → 引导登录
      return navigateTo(`/auth/login?redirect=/story/${storyId}`)
    }
    // open + 已登录 → 允许生成（消耗自身 token）
  }

  // AI 生成
  loadingNext.value = true
  try {
    const res = await $fetch<{ nodeId: string; node: any }>(`/api/story/${storyId}/next-node`, {
      method: 'POST',
      headers: auth.token ? { Authorization: `Bearer ${auth.token}` } : {},
      body: {
        parentNodeId: node.value?.id,
        choiceText: choice.text,
        choiceDirection: choice.direction,
      },
    })
    currentNodeId.value = res.nodeId
    // 持久化阅读进度
    if (process.client) localStorage.setItem(`story-node-${storyId}`, res.nodeId)
    // 直接更新节点数据，无需再调 refresh()（避免重复验证 token）
    data.value = { ...data.value, node: res.node }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (e: any) {
    const msg = e?.data?.message ?? '故事续写失败，请重试'
    // token 不足时给出友好提示
    if (e?.statusCode === 402 || msg.includes('balance') || msg.includes('quota')) {
      unexploredMsg.value = 'Token 不足，请充値后继续探索 💎'
    } else {
      alert(msg)
    }
  } finally {
    loadingNext.value = false
  }
}

// 重新开始（回到根节点）
function restartStory() {
  currentNodeId.value = undefined
  if (process.client) localStorage.removeItem(`story-node-${storyId}`)
  refresh()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 点赞
const likingInProgress = ref(false)
async function toggleLike() {
  if (!auth.token) {
    return navigateTo(`/auth/login?redirect=/story/${storyId}`)
  }
  if (likingInProgress.value) return
  likingInProgress.value = true
  try {
    const res = await $fetch<{ liked: boolean; likeCount: number }>(`/api/story/${storyId}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${auth.token}` },
    })
    isLiked.value = res.liked
    likeCount.value = res.likeCount
  } catch { /* ignore */ } finally {
    likingInProgress.value = false
  }
}
</script>
