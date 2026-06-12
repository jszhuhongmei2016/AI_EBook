<template>
  <div class="min-h-screen page-texture">

    <!-- 页面头 -->
    <div class="max-w-4xl mx-auto px-4 pt-10 pb-4">
      <div class="flex items-end justify-between mb-8">
        <div>
          <h1 class="font-title text-4xl text-story-cover">孩子档案</h1>
          <p class="text-story-text/50 text-sm mt-1 font-ui">
            为孩子创建档案，AI 将以他们为主角编写故事
          </p>
        </div>
        <button
          v-if="children.length < 3"
          class="btn-primary flex items-center gap-2"
          @click="openAddModal"
        >
          <Plus :size="16" /> 添加孩子
        </button>
      </div>

      <!-- 加载中 -->
      <div v-if="loading" class="flex justify-center py-20">
        <div class="w-10 h-10 border-4 border-brand-200 border-t-brand-400 rounded-full animate-spin" />
      </div>

      <!-- 错误状态 -->
      <div v-else-if="loadError"
        class="text-center py-20 text-story-text/40 font-ui text-sm">
        <p class="text-4xl mb-3">😕</p>
        <p>{{ loadError }}</p>
        <button class="mt-4 btn-primary text-sm" @click="loadChildren">重试</button>
      </div>

      <!-- 空状态 -->
      <div v-else-if="children.length === 0"
        class="flex flex-col items-center justify-center py-20 text-center">
        <div class="text-7xl animate-float mb-4">👶</div>
        <h2 class="font-title text-2xl text-story-cover mb-2">还没有孩子档案</h2>
        <p class="text-story-text/50 text-sm mb-6 font-ui">
          添加孩子后，AI 会以他们为主角创作专属故事
        </p>
        <button class="btn-primary" @click="openAddModal">✨ 添加第一个孩子</button>
      </div>

      <!-- 孩子卡片网格 -->
      <div v-else class="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
        <!-- 孩子卡片 -->
        <div
          v-for="child in children"
          :key="child.id"
          class="bg-white rounded-3xl border border-story-border shadow-sm
                 flex flex-col items-center pt-7 pb-5 px-5 relative
                 hover:shadow-md transition-shadow"
        >
          <!-- 头像圈：优先卡通头像 → 真实照片 → emoji 占位 -->
          <div class="w-20 h-20 rounded-full border-4 border-brand-100 overflow-hidden
                      bg-story-bg flex items-center justify-center mb-3 relative">
            <!-- 生成中旋转动画 -->
            <template v-if="generatingAvatar.has(child.id)">
              <div class="w-full h-full flex flex-col items-center justify-center bg-brand-50 gap-1">
                <div class="w-7 h-7 border-3 border-brand-200 border-t-brand-400 rounded-full animate-spin" />
                <span class="text-[9px] text-brand-400 font-ui leading-tight text-center px-1">生成中</span>
              </div>
            </template>
            <!-- 卡通头像（优先） -->
            <img
              v-else-if="cartoonUrls[child.id]"
              :src="cartoonUrls[child.id]"
              :alt="child.nickname + ' 卡通头像'"
              class="w-full h-full object-cover"
            />
            <!-- 真实照片 -->
            <img
              v-else-if="photoUrls[child.id]"
              :src="photoUrls[child.id]"
              :alt="child.nickname"
              class="w-full h-full object-cover"
            />
            <!-- emoji 占位 -->
            <span v-else class="text-4xl">
              {{ child.gender === 'female' ? '👧' : child.gender === 'male' ? '👦' : '🧒' }}
            </span>
          </div>

          <!-- 卡通头像生成失败提示 -->
          <p v-if="cartoonError[child.id]"
            class="text-[10px] text-accent-coral text-center leading-tight px-2 -mt-1 mb-1 font-ui">
            {{ cartoonError[child.id] }}
          </p>

          <!-- 昵称 -->
          <h3 class="font-title text-xl text-story-text mb-1">{{ child.nickname }}</h3>

          <!-- 标签行 -->
          <div class="flex gap-1.5 flex-wrap justify-center">
            <span v-if="child.age"
              class="text-xs bg-brand-50 text-brand-600 px-2.5 py-0.5 rounded-full font-ui">
              {{ child.age }} 岁
            </span>
            <span v-if="child.gender"
              class="text-xs bg-accent-sky/15 text-sky-700 px-2.5 py-0.5 rounded-full font-ui">
              {{ child.gender === 'male' ? '男孩' : child.gender === 'female' ? '女孩' : '其他' }}
            </span>
            <span v-if="child.isPrivate"
              class="text-xs bg-story-bg text-story-text/40 px-2.5 py-0.5 rounded-full font-ui">
              🔒 私密
            </span>
          </div>

          <!-- 操作按钮 -->
          <div class="flex gap-2 mt-4 w-full">
            <button
              class="flex-1 py-2 text-sm font-ui rounded-2xl border border-story-border
                     text-story-text/60 hover:border-brand-400 hover:text-brand-500
                     transition-colors flex items-center justify-center gap-1.5"
              @click="openEditModal(child)"
            >
              <Pencil :size="13" />编辑
            </button>
            <!-- 重新生成卡通头像 -->
            <button
              class="py-2 px-3 text-sm font-ui rounded-2xl border border-story-border
                     text-brand-400 hover:border-brand-400 hover:bg-brand-50
                     transition-colors disabled:opacity-40"
              :disabled="generatingAvatar.has(child.id)"
              :title="'重新生成卡通头像'"
              @click="triggerCartoonGeneration(child)"
            >
              <RefreshCw :size="14" :class="{ 'animate-spin': generatingAvatar.has(child.id) }" />
            </button>
            <button
              class="py-2 px-3 text-sm font-ui rounded-2xl border border-story-border
                     text-story-text/40 hover:border-accent-coral hover:text-accent-coral
                     transition-colors"
              :disabled="deleting === child.id"
              @click="confirmDelete(child)"
            >
              <Trash2 :size="14" />
            </button>
          </div>
        </div>

        <!-- 添加按钮卡（未满 3 个时也在网格里显示） -->
        <button
          v-if="children.length < 3"
          class="bg-white rounded-3xl border-2 border-dashed border-story-border
                 flex flex-col items-center justify-center py-12 gap-2
                 text-story-text/30 hover:border-brand-400 hover:text-brand-400
                 transition-all min-h-[200px]"
          @click="openAddModal"
        >
          <Plus :size="32" class="opacity-60" />
          <span class="text-sm font-ui">添加孩子</span>
          <span class="text-xs text-story-text/20">还可添加 {{ 3 - children.length }} 个</span>
        </button>
      </div>

    </div>

    <!-- 新增 / 编辑弹窗 -->
    <ChildrenChildFormModal
      v-if="modalOpen"
      :child="editTarget ?? undefined"
      @close="modalOpen = false"
      @saved="onSaved"
    />

    <!-- 删除确认弹窗 -->
    <Teleport to="body">
      <div
        v-if="deleteTarget"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
        @click.self="deleteTarget = null"
      >
        <div class="w-full max-w-sm bg-white rounded-3xl p-7 shadow-2xl border border-story-border text-center">
          <Trash2 :size="36" class="mx-auto mb-3 text-accent-coral" />
          <h3 class="font-title text-xl text-story-text mb-2">删除「{{ deleteTarget.nickname }}」？</h3>
          <p class="text-sm text-story-text/50 mb-6 font-ui">删除后无法恢复，相关故事不受影响</p>
          <div class="flex gap-3">
            <button
              class="flex-1 py-3 rounded-2xl border-2 border-story-border
                     font-ui text-sm text-story-text/60"
              @click="deleteTarget = null"
            >取消</button>
            <button
              class="flex-1 py-3 rounded-2xl bg-accent-coral text-white
                     font-ui text-sm hover:opacity-90 transition-opacity"
              :disabled="!!deleting"
              @click="doDelete"
            >
              <span v-if="deleting">删除中…</span>
              <span v-else>确认删除</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>

  </div>
</template>

<script setup lang="ts">
import { Pencil, Plus, RefreshCw, Trash2 } from '@lucide/vue'
import type { ChildProfile } from '~/composables/useChildren'

definePageMeta({ middleware: 'auth' })
useSeoMeta({ title: '孩子档案 · 我的故事星球', robots: 'noindex' })

const { fetchAll, remove, fetchPhotoUrl, generateCartoonAvatar, update } = useChildren()
const authStore = useAuthStore()

const children      = ref<ChildProfile[]>([])
const photoUrls     = ref<Record<string, string>>({})
const cartoonUrls   = ref<Record<string, string>>({})
const generatingAvatar = ref(new Set<string>())  // 正在后台生成头像的 childId
const cartoonError  = ref<Record<string, string>>({})  // childId → 生成失败的提示
const loading       = ref(true)
const loadError     = ref('')
const deleting      = ref<string | null>(null)
const deleteTarget  = ref<ChildProfile | null>(null)
const modalOpen     = ref(false)
const editTarget    = ref<ChildProfile | null>(null)

// ─── 加载 ───
async function loadChildren() {
  loading.value = true
  loadError.value = ''
  try {
    children.value = await fetchAll()
    loadPhotos()
  } catch (e: any) {
    const status = e.statusCode ?? e.status ?? 500
    // token 过期 → 自动登出并跳转登录页
    if (status === 401) {
      authStore.logout()
      await navigateTo('/auth/login')
      return
    }
    loadError.value = status < 500 && e.data?.message
      ? e.data.message
      : '加载失败，请刷新重试'
  } finally {
    loading.value = false
  }
}

function loadPhotos() {
  for (const child of children.value) {
    if (child.photoKey && !photoUrls.value[child.id]) {
      fetchPhotoUrl(child.id)
        .then((url) => { photoUrls.value[child.id] = url })
        .catch(() => {})
    }
    if (child.cartoonAvatarKey && !cartoonUrls.value[child.id]) {
      // 卡通头像通过 publicAssets 直接访问（AI 生成，无隐私数据）
      cartoonUrls.value[child.id] = `/uploads/${child.cartoonAvatarKey}`
    }
  }
}

onMounted(loadChildren)

onUnmounted(() => {
  Object.values(photoUrls.value).forEach((url) => URL.revokeObjectURL(url))
})

// ─── 弹窗 ───
function openAddModal() {
  editTarget.value = null
  modalOpen.value = true
}

function openEditModal(child: ChildProfile) {
  editTarget.value = child
  modalOpen.value = true
}

function onSaved(child: ChildProfile) {
  modalOpen.value = false
  const idx = children.value.findIndex((c) => c.id === child.id)
  if (idx >= 0) {
    children.value[idx] = child
    if (photoUrls.value[child.id]) {
      URL.revokeObjectURL(photoUrls.value[child.id])
      delete photoUrls.value[child.id]
    }
    delete cartoonUrls.value[child.id]
  } else {
    children.value.push(child)
    // 新建档案：自动生成卡通头像（如果还没有）
    if (!child.cartoonAvatarKey) {
      triggerCartoonGeneration(child)
    }
  }
  if (child.photoKey) loadPhotos()
  if (child.cartoonAvatarKey) loadPhotos()
}

// 后台自动 / 手动重生卡通头像
async function triggerCartoonGeneration(child: ChildProfile) {
  if (generatingAvatar.value.has(child.id)) return
  generatingAvatar.value.add(child.id)
  // 触发响应式更新
  generatingAvatar.value = new Set(generatingAvatar.value)
  try {
    delete cartoonError.value[child.id]
    const res = await generateCartoonAvatar(child.id, child.nickname, child.age, child.gender)
    // 持久化到数据库，下次进来直接读取，不再重新生成
    const updated = await update(child.id, { cartoonAvatarKey: res.key })
    const idx = children.value.findIndex((c) => c.id === child.id)
    if (idx >= 0) children.value[idx] = updated
    cartoonUrls.value[child.id] = res.previewPath
  } catch (e: any) {
    const msg = e?.data?.message ?? e?.message ?? '生成失败，请重试'
    cartoonError.value = { ...cartoonError.value, [child.id]: msg }
  } finally {
    generatingAvatar.value.delete(child.id)
    generatingAvatar.value = new Set(generatingAvatar.value)
  }
}

// ─── 删除 ───
function confirmDelete(child: ChildProfile) {
  deleteTarget.value = child
}

async function doDelete() {
  if (!deleteTarget.value) return
  deleting.value = deleteTarget.value.id
  try {
    await remove(deleteTarget.value.id)
    if (photoUrls.value[deleteTarget.value.id]) {
      URL.revokeObjectURL(photoUrls.value[deleteTarget.value.id])
      delete photoUrls.value[deleteTarget.value.id]
    }
    children.value = children.value.filter((c) => c.id !== deleteTarget.value!.id)
    deleteTarget.value = null
  } catch (e: any) {
    alert(e.data?.message ?? '删除失败，请重试')
  } finally {
    deleting.value = null
  }
}
</script>
