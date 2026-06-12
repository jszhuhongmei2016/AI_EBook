<template>
  <div class="min-h-screen bg-story-bg font-ui">

    <!-- 顶部标题栏 -->
    <div class="sticky top-0 z-50 bg-story-cover text-white px-6 py-3 flex items-center gap-3">
      <span class="text-xl">🎨</span>
      <span class="font-title text-lg">StoryWeave 设计规范</span>
      <span class="ml-auto text-xs opacity-60">仅开发环境可见</span>
    </div>

    <div class="max-w-5xl mx-auto px-6 py-12 space-y-20">

      <!-- ① 色彩系统 -->
      <section id="colors">
        <h2 class="design-section-title">① 色彩系统</h2>

        <div class="space-y-6">
          <!-- 品牌色 -->
          <div>
            <p class="design-label">品牌色 Brand（暖金）</p>
            <div class="flex gap-2 flex-wrap">
              <div v-for="(hex, key) in brandColors" :key="key" class="design-swatch" :style="{ background: hex }">
                <span class="design-swatch-label">{{ key }}</span>
                <span class="design-swatch-hex">{{ hex }}</span>
              </div>
            </div>
          </div>

          <!-- 故事色 -->
          <div>
            <p class="design-label">故事色 Story（书页调）</p>
            <div class="flex gap-3 flex-wrap">
              <div v-for="(hex, key) in storyColors" :key="key"
                class="design-swatch w-32" :style="{ background: hex }">
                <span class="design-swatch-label">story-{{ key }}</span>
                <span class="design-swatch-hex">{{ hex }}</span>
              </div>
            </div>
          </div>

          <!-- 儿童调色盘 -->
          <div>
            <p class="design-label">儿童调色盘 Accent（明亮童趣·用于故事选项/标签/插图主题）</p>
            <div class="flex gap-3 flex-wrap">
              <div v-for="(c, key) in accentColors" :key="key"
                class="design-swatch w-36" :style="{ background: c.hex }">
                <span class="design-swatch-label">accent-{{ key }}</span>
                <span class="design-swatch-hex">{{ c.label }} · {{ c.hex }}</span>
              </div>
            </div>
          </div>

          <!-- 语义色 -->
          <div>
            <p class="design-label">语义色 Semantic</p>
            <div class="flex gap-3 flex-wrap">
              <div v-for="c in semanticColors" :key="c.name"
                class="design-swatch w-32" :style="{ background: c.hex }">
                <span class="design-swatch-label">{{ c.name }}</span>
                <span class="design-swatch-hex">{{ c.hex }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ② 字体系统 -->
      <section id="typography">
        <h2 class="design-section-title">② 字体系统</h2>
        <div class="card space-y-6">
          <div v-for="t in typeScale" :key="t.class">
            <p class="text-xs text-story-text/40 mb-1 font-mono">{{ t.class }} · {{ t.size }} · {{ t.font }}</p>
            <p :class="t.class" class="text-story-text">{{ t.sample }}</p>
          </div>
        </div>
      </section>

      <!-- ③ 按钮组件 -->
      <section id="buttons">
        <h2 class="design-section-title">③ 按钮</h2>
        <div class="card flex flex-wrap gap-4 items-center">
          <button class="btn-primary">✨ 开始新故事</button>
          <button class="btn-primary" disabled style="opacity:0.5">禁用状态</button>
          <button class="btn-choice">🐱 小猫的故事</button>
          <button class="btn-choice">🌙 去月亮上玩</button>
          <button class="btn-choice" style="border-color:#f7b320;color:#e89a0a">已选中</button>
          <button class="inline-flex items-center gap-2 text-sm text-story-text/60 hover:text-brand-500 transition-colors">
            📖 查看书架
          </button>
        </div>
      </section>

      <!-- ④ 卡片 -->
      <section id="cards">
        <h2 class="design-section-title">④ 卡片</h2>
        <div class="grid md:grid-cols-3 gap-4">
          <div class="card">
            <div class="text-3xl mb-3">📖</div>
            <h3 class="font-title text-xl mb-1">故事卡片</h3>
            <p class="text-sm text-story-text/60">小猫咪大冒险·第3章</p>
            <div class="mt-3 flex items-center gap-2 text-xs text-story-text/40">
              🕐 昨天下午
            </div>
          </div>
          <div class="card border-brand-300 bg-brand-50">
            <div class="text-3xl mb-3">👧</div>
            <h3 class="font-title text-xl mb-1">孩子档案卡</h3>
            <p class="text-sm text-story-text/60">大宝 · 8岁 · 女孩</p>
            <div class="mt-3">
              <span class="inline-block bg-brand-100 text-brand-600 text-xs px-2 py-0.5 rounded-full">
                🔒 照片私密
              </span>
            </div>
          </div>
          <div class="card border-dashed border-2 flex flex-col items-center justify-center text-story-text/30 cursor-pointer hover:border-brand-300 hover:text-brand-400 transition-colors min-h-[120px]">
            <span class="text-3xl">➕</span>
            <p class="text-sm mt-2">添加孩子</p>
          </div>
        </div>
      </section>

      <!-- ⑤ 图标 -->
      <section id="icons">
        <h2 class="design-section-title">⑤ Emoji 图标（全局使用）</h2>
        <div class="card">
          <div class="flex flex-wrap gap-5">
            <div v-for="icon in iconShowcase" :key="icon.emoji" class="flex flex-col items-center gap-1">
              <span class="text-3xl">{{ icon.emoji }}</span>
              <span class="text-xs text-story-text/40 font-ui">{{ icon.label }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- ⑥ 插图画风 -->
      <section id="art-styles">
        <h2 class="design-section-title">⑥ 插图画风选项</h2>
        <div class="grid md:grid-cols-4 gap-4">
          <div v-for="(style, key) in ART_STYLES" :key="key"
            class="card text-center cursor-pointer hover:border-brand-400 transition-all"
            :class="key === 'watercolor' ? 'border-brand-400 bg-brand-50' : ''">
            <div class="text-3xl mb-2">{{ style.emoji }}</div>
            <p class="font-title text-base">{{ style.label }}</p>
            <p v-if="(style as any).default" class="text-xs text-brand-500 mt-1">默认</p>
            <p class="text-xs text-story-text/40 mt-2 leading-relaxed font-mono">
              {{ style.prompt.slice(0, 40) }}...
            </p>
          </div>
        </div>
      </section>

      <!-- ⑦ 书页布局 -->
      <section id="reader-layout">
        <h2 class="design-section-title">⑦ 书页阅读器布局</h2>
        <div class="card">
          <!-- 桌面双页 -->
          <p class="design-label mb-3">宽屏：双页展开（≥768px）</p>
          <div class="border-2 border-story-border rounded-xl overflow-hidden flex" style="height:300px">
            <div class="w-1/2 bg-amber-50 flex items-center justify-center border-r border-story-border">
              <div class="text-center text-story-text/30">
                <span class="text-5xl block mb-2">🖼️</span>
                <p class="text-sm">AI 插图</p>
              </div>
            </div>
            <div class="w-1/2 p-6 flex flex-col justify-between">
              <div>
                <p class="story-text text-sm leading-loose text-story-text/80">
                  大宝和小猫咪走进了神秘的森林，
                  树叶沙沙作响，远处有奇异的光芒…
                </p>
              </div>
              <div class="space-y-2">
                <button class="btn-choice w-full text-left text-sm">🌟 走向光芒</button>
                <button class="btn-choice w-full text-left text-sm">🌳 躲在大树后面</button>
              </div>
            </div>
          </div>

          <!-- 移动单页 -->
          <p class="design-label mt-6 mb-3">窄屏：单页全屏（&lt;768px）</p>
          <div class="border-2 border-story-border rounded-xl overflow-hidden mx-auto" style="width:260px">
            <div class="bg-amber-50 flex items-center justify-center" style="height:160px">
              <div class="text-center text-story-text/30">
                <span class="text-4xl block mb-1">🖼️</span>
                <p class="text-xs">AI 插图</p>
              </div>
            </div>
            <div class="p-4 space-y-3">
              <p class="story-text text-xs leading-loose text-story-text/80">
                大宝和小猫咪走进了神秘的森林…
              </p>
              <button class="btn-choice w-full text-left text-xs">🌟 走向光芒</button>
              <button class="btn-choice w-full text-left text-xs">🌳 躲在大树后</button>
            </div>
          </div>
        </div>
      </section>

      <!-- ⑧ TTS 朗读按钮 -->
      <section id="tts">
        <h2 class="design-section-title">⑧ TTS 朗读按钮</h2>
        <div class="card flex gap-4 items-center flex-wrap">
          <StoryTtsButton text="从前有座山，山里有座庙…" />
          <p class="text-sm text-story-text/40">← 点击可试听</p>
        </div>
      </section>

      <!-- ⑨ 动画 -->
      <section id="animations">
        <h2 class="design-section-title">⑨ 动画</h2>
        <div class="card flex gap-8 items-end flex-wrap">
          <div class="text-center">
            <div class="text-4xl animate-float mb-2">📖</div>
            <p class="text-xs text-story-text/40">float</p>
          </div>
          <div class="text-center">
            <div class="text-4xl animate-twinkle mb-2">⭐</div>
            <p class="text-xs text-story-text/40">twinkle</p>
          </div>
          <div class="text-center">
            <div class="text-4xl animate-fade-in mb-2">🌙</div>
            <p class="text-xs text-story-text/40">fade-in</p>
          </div>
          <div class="text-center">
            <div class="text-4xl animate-slide-up mb-2">🌟</div>
            <p class="text-xs text-story-text/40">slide-up</p>
          </div>
          <div class="text-center">
            <div class="text-4xl animate-bounce-gentle mb-2">🎈</div>
            <p class="text-xs text-story-text/40">bounce-gentle</p>
          </div>
          <div class="text-center">
            <div class="text-4xl animate-wiggle mb-2">🐾</div>
            <p class="text-xs text-story-text/40">wiggle</p>
          </div>
        </div>
      </section>

    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })
import { ART_STYLES } from '~/types/story'

// ===== 色彩数据（与 tailwind.config.js 同步）=====
const brandColors = {
  50:  '#fef9ec', 100: '#fdf0c8', 200: '#fbe08d',
  300: '#f9ca4a', 400: '#f7b320', 500: '#e89a0a',
  600: '#c47808', 700: '#9a580b', 800: '#7d450f', 900: '#693812',
}
const storyColors = {
  bg: '#fdf6e3', text: '#3d2b1f', border: '#d4b896', cover: '#c0513c',
}
const accentColors = {
  sky:   { hex: '#5bb8f5', label: '天蓝' },
  grass: { hex: '#52c87a', label: '草绿' },
  magic: { hex: '#c084fc', label: '魔法紫' },
  coral: { hex: '#fb7c5a', label: '珊瑚橙' },
  rose:  { hex: '#f9709a', label: '玫瑰粉' },
}
const semanticColors = [
  { name: 'success', hex: '#22c55e' },
  { name: 'warning', hex: '#f59e0b' },
  { name: 'error',   hex: '#ef4444' },
  { name: 'info',    hex: '#3b82f6' },
]

// ===== 字体比例 =====
const typeScale = [
  { class: 'font-title text-7xl', size: '72px', font: 'ZCOOL KuaiLe', sample: '我的故事星球' },
  { class: 'font-title text-4xl', size: '36px', font: 'ZCOOL KuaiLe', sample: '小猫咪的大冒险' },
  { class: 'font-title text-2xl', size: '24px', font: 'ZCOOL KuaiLe', sample: '第三章：神秘森林' },
  { class: 'font-body text-base story-text', size: '16px', font: 'LXGW WenKai', sample: '大宝和小猫和走进了神秘的森林，树叶沙沙作响，远处有奇异的光芒在闪烁……' },
  { class: 'font-ui text-sm',  size: '14px', font: 'Noto Sans SC', sample: '选择你的冒险方向' },
  { class: 'font-ui text-xs',  size: '12px', font: 'Noto Sans SC', sample: '故事创建于 2026年5月17日' },
]

// ===== 图标展示（全项目使用 Emoji 作为图标）=====
const iconShowcase = [
  { emoji: '📖', label: '故事' },   { emoji: '✨', label: '魔法' },   { emoji: '🌟', label: '星星' },
  { emoji: '🎨', label: '画风' },   { emoji: '🌈', label: '彩虹' },   { emoji: '🐰', label: '兔子' },
  { emoji: '🦁', label: '狮子' },   { emoji: '🐉', label: '龙' },     { emoji: '🌿', label: '森林' },
  { emoji: '🏰', label: '城堡' },   { emoji: '🚀', label: '太空' },   { emoji: '🌊', label: '海洋' },
  { emoji: '👧', label: '女孩' },   { emoji: '👦', label: '男孩' },   { emoji: '🧒', label: '孩子' },
  { emoji: '🔒', label: '私密' },   { emoji: '🗑️', label: '删除' },   { emoji: '✏️', label: '编辑' },
  { emoji: '➕', label: '新增' },   { emoji: '🔊', label: '朗读' },   { emoji: '🖼️', label: '插图' },
]

// 仅开发环境可访问
if (import.meta.client && import.meta.env.PROD) {
  navigateTo('/')
}

useSeoMeta({ title: 'Design System · StoryWeave', robots: 'noindex' })
</script>

<style scoped>
.design-section-title {
  @apply font-title text-2xl text-story-cover mb-6 pb-2 border-b border-story-border;
}
.design-label {
  @apply text-xs font-mono text-story-text/40 uppercase tracking-wider mb-2;
}
.design-swatch {
  @apply w-14 h-14 rounded-xl flex flex-col items-center justify-center shadow-sm cursor-default;
}
.design-swatch-label {
  @apply text-[10px] font-mono text-white drop-shadow;
}
.design-swatch-hex {
  @apply text-[9px] font-mono text-white/70 drop-shadow;
}
</style>
