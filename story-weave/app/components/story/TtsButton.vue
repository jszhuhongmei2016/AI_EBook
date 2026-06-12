<template>
  <button
    v-if="isSupported"
    class="tts-btn"
    :class="{ 'is-speaking': isSpeaking }"
    :title="isSpeaking ? '点击停止朗读' : '点击朗读故事'"
    @click="handleClick"
  >
    <!-- 喇叭图标 + 声波动画 -->
    <Volume2 v-if="isSpeaking" :size="16" />
    <Volume1 v-else :size="16" />
    <span class="label">{{ isSpeaking ? '停止' : '朗读' }}</span>

    <!-- 播放中：声波动画条 -->
    <span v-if="isSpeaking" class="waves" aria-hidden="true">
      <i v-for="i in 3" :key="i" :style="{ animationDelay: i * 0.15 + 's' }" />
    </span>
  </button>
</template>

<script setup lang="ts">
import { Volume1, Volume2 } from '@lucide/vue'
const props = defineProps<{
  text: string            // 要朗读的故事文字
  rate?: number           // 可选：自定义语速
}>()

const { isSpeaking, isSupported, speak, stop } = useTTS()

const handleClick = () => {
  if (isSpeaking.value) {
    stop()
  } else {
    speak(props.text, { rate: props.rate ?? 0.85 })
  }
}

// 文字变化时自动停止
watch(() => props.text, () => stop())
</script>

<style scoped>
.tts-btn {
  @apply flex items-center gap-1.5 px-3 py-1.5 rounded-full
         bg-white border border-story-border shadow-sm
         text-sm font-ui text-story-text/70
         hover:border-brand-400 hover:text-brand-500
         transition-all duration-200 cursor-pointer;
}

.tts-btn.is-speaking {
  @apply border-brand-400 text-brand-500 bg-brand-50;
}

.waves {
  @apply flex items-end gap-0.5 h-4;
}

.waves i {
  @apply block w-0.5 bg-brand-400 rounded-full;
  height: 8px;
  animation: wave 0.8s ease-in-out infinite alternate;
}

@keyframes wave {
  from { height: 4px; }
  to   { height: 14px; }
}
</style>
