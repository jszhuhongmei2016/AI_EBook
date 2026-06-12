<template>
  <!-- 遮罩层 -->
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      @click.self="$emit('close')"
    >
      <div class="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-story-border overflow-hidden">

        <!-- 标题栏 -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-story-border">
          <h2 class="font-title text-xl text-story-cover">
            {{ isEdit ? '编辑孩子档案' : '添加孩子档案' }}
          </h2>
          <button
            class="w-8 h-8 flex items-center justify-center rounded-full
                   hover:bg-story-border/40 text-story-text/40 transition-colors"
            @click="$emit('close')"
          >
            <X :size="18" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="px-6 py-5 space-y-5">

          <!-- 照片上传 -->
          <div class="flex flex-col items-center gap-2">
            <div
              class="relative w-24 h-24 rounded-full overflow-hidden border-4 border-dashed
                     border-story-border cursor-pointer hover:border-brand-400 transition-colors
                     bg-story-bg flex items-center justify-center"
              @click="triggerFileInput"
            >
              <img v-if="previewUrl" :src="previewUrl" alt="照片预览"
                class="w-full h-full object-cover" />
              <Camera v-else :size="32" class="text-story-text/30" />

              <!-- 遮罩提示 -->
              <div v-if="previewUrl"
                class="absolute inset-0 bg-black/30 flex items-center justify-center
                       opacity-0 hover:opacity-100 transition-opacity">
                <span class="text-white text-sm font-ui">更换</span>
              </div>
            </div>
            <p class="text-xs text-story-text/40 font-ui">
              点击上传照片（JPG/PNG，≤5MB）
            </p>
            <input
              ref="fileInputRef"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              class="hidden"
              @change="handleFileChange"
            />
            <p v-if="photoError" class="text-xs text-accent-coral">{{ photoError }}</p>
          </div>

          <!-- 昵称 -->
          <div>
            <label class="block text-sm font-ui text-story-text/70 mb-1.5">
              昵称 <span class="text-accent-coral">*</span>
            </label>
            <input
              v-model="form.nickname"
              type="text"
              placeholder="例如：大宝、妞妞"
              required
              maxlength="20"
              class="w-full px-4 py-3 rounded-2xl border-2 border-story-border
                     focus:border-brand-400 focus:outline-none
                     font-ui text-sm transition-colors bg-story-bg/50"
            />
          </div>

          <!-- 年龄 + 性别 一行 -->
          <div class="flex gap-3">
            <!-- 年龄 -->
            <div class="flex-1">
              <label class="block text-sm font-ui text-story-text/70 mb-1.5">年龄</label>
              <input
                v-model.number="form.age"
                type="number"
                placeholder="1–16"
                min="1"
                max="16"
                class="w-full px-4 py-3 rounded-2xl border-2 border-story-border
                       focus:border-brand-400 focus:outline-none
                       font-ui text-sm transition-colors bg-story-bg/50"
              />
            </div>

            <!-- 性别 -->
            <div class="flex-1">
              <label class="block text-sm font-ui text-story-text/70 mb-1.5">性别</label>
              <div class="flex gap-2 mt-1">
                <button
                  v-for="g in genderOptions" :key="g.value"
                  type="button"
                  class="flex-1 py-2.5 rounded-2xl border-2 text-sm font-ui transition-all"
                  :class="form.gender === g.value
                    ? 'border-brand-400 bg-brand-50 text-brand-600'
                    : 'border-story-border text-story-text/60 hover:border-brand-300'"
                  @click="form.gender = form.gender === g.value ? null : g.value"
                >
                  {{ g.label }}
                </button>
              </div>
            </div>
          </div>

          <!-- 照片私密开关 -->
          <label class="flex items-center justify-between cursor-pointer
                        px-4 py-3 rounded-2xl bg-story-bg border border-story-border">
            <div>
              <p class="text-sm font-ui text-story-text"><Lock :size="14" class="inline mr-1 align-middle" />照片私密保护</p>
              <p class="text-xs text-story-text/40 mt-0.5">开启后照片仅本账号可查看</p>
            </div>
            <div
              class="w-11 h-6 rounded-full relative transition-colors"
              :class="form.isPrivate ? 'bg-brand-400' : 'bg-story-border'"
              @click="form.isPrivate = !form.isPrivate"
            >
              <div
                class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                :class="form.isPrivate ? 'translate-x-5' : 'translate-x-0.5'"
              />
            </div>
          </label>

          <!-- 错误提示 -->
          <div v-if="submitError"
            class="flex items-start gap-2 text-sm bg-orange-50 border border-orange-200
                   text-orange-700 rounded-2xl px-4 py-3">
            <AlertCircle :size="16" class="shrink-0 mt-0.5" />
            <span>{{ submitError }}</span>
          </div>

          <!-- 按钮区 -->
          <div class="flex gap-3 pt-1">
            <button
              type="button"
              class="flex-1 py-3 rounded-2xl border-2 border-story-border
                     font-ui text-sm text-story-text/60 hover:border-brand-300 transition-colors"
              @click="$emit('close')"
            >取消</button>
            <button
              type="submit"
              :disabled="loading"
              class="flex-1 btn-primary py-3 justify-center
                     disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span v-if="loading">保存中…</span>
              <span v-else>{{ isEdit ? '保存修改' : '✨ 添加档案' }}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { AlertCircle, Camera, Lock, X } from '@lucide/vue'
import type { ChildProfile } from '~/composables/useChildren'

const props = defineProps<{
  /** 传入则为编辑模式，否则为新增模式 */
  child?: ChildProfile
}>()

const emit = defineEmits<{
  close: []
  saved: [child: ChildProfile]
}>()

const isEdit = computed(() => !!props.child)

// ─── 表单状态 ───
const form = reactive({
  nickname:         props.child?.nickname         ?? '',
  age:              props.child?.age              ?? null as number | null,
  gender:           props.child?.gender           ?? null as string | null,
  isPrivate:        props.child?.isPrivate        ?? true,
  photoKey:         props.child?.photoKey         ?? null as string | null,
  cartoonAvatarKey: props.child?.cartoonAvatarKey ?? null as string | null,
})

const genderOptions = [
  { value: 'male',   label: '👦 男孩' },
  { value: 'female', label: '👧 女孩' },
]

// ─── 照片 ───
const fileInputRef = ref<HTMLInputElement>()
const previewUrl   = ref<string>('')
const photoError   = ref('')
const pendingFile  = ref<File | null>(null)

const { fetchPhotoUrl, uploadPhoto, create, update } = useChildren()

onMounted(async () => {
  if (props.child?.photoKey && props.child.id) {
    try {
      previewUrl.value = await fetchPhotoUrl(props.child.id)
    } catch {
      // 忽略照片加载失败
    }
  }
})

onUnmounted(() => {
  if (previewUrl.value?.startsWith('blob:')) URL.revokeObjectURL(previewUrl.value)
})

function triggerFileInput() {
  fileInputRef.value?.click()
}

function handleFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  photoError.value = ''
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    photoError.value = '仅支持 JPG / PNG / WebP 格式'
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    photoError.value = '照片大小不能超过 5 MB'
    return
  }

  pendingFile.value = file
  if (previewUrl.value?.startsWith('blob:')) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = URL.createObjectURL(file)
}

// ─── 提交 ───
const loading     = ref(false)
const submitError = ref('')

async function handleSubmit() {
  if (!form.nickname.trim()) return
  loading.value = true
  submitError.value = ''

  try {
    // 先上传照片（若有新选文件）
    if (pendingFile.value) {
      form.photoKey = await uploadPhoto(pendingFile.value)
    }

    const payload = {
      nickname:         form.nickname.trim(),
      age:              form.age || null,
      gender:           form.gender,
      photoKey:         form.photoKey,
      isPrivate:        form.isPrivate,
      cartoonAvatarKey: form.cartoonAvatarKey,
    }

    const result = isEdit.value
      ? await update(props.child!.id, payload)
      : await create(payload)

    emit('saved', result)
  } catch (err: any) {
    submitError.value = err.data?.message ?? err.message ?? '保存失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>
