<template>
  <div>
    <!-- 首屏 Hero -->
      <section class="relative min-h-screen page-texture flex items-center justify-center overflow-hidden">
        <!-- 背景星星装饰 -->
        <div class="absolute inset-0 pointer-events-none">
          <span v-for="i in 20" :key="i"
            class="absolute text-brand-300 animate-twinkle"
            :style="{
              top: Math.random() * 100 + '%',
              left: Math.random() * 100 + '%',
              fontSize: (Math.random() * 16 + 8) + 'px',
              animationDelay: Math.random() * 2 + 's'
            }">✦</span>
        </div>

        <div class="relative text-center px-4 animate-fade-in">
          <div class="text-6xl mb-4 animate-float">📖</div>
          <h1 class="font-title text-5xl md:text-7xl text-story-cover mb-4">
            我的故事星球
          </h1>
          <p class="font-body text-xl text-story-text/70 mb-2">StoryWeave</p>
          <p class="font-ui text-lg text-story-text/60 mb-10 max-w-lg mx-auto">
            让孩子成为故事的主角<br>AI 为他们编织专属的奇妙冒险
          </p>

          <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <NuxtLink to="/story/new" class="btn-primary text-lg px-8 py-3">
              ✨ 开始新故事
            </NuxtLink>
            <NuxtLink to="/library" class="btn-choice text-lg px-8 py-3">
              📚 我的书架
            </NuxtLink>
          </div>
        </div>
      </section>

      <!-- 功能介绍 -->
      <section class="py-20 bg-white">
        <div class="max-w-5xl mx-auto px-4">
          <h2 class="font-title text-3xl text-center text-story-cover mb-12">它是怎么运作的？</h2>
          <div class="grid md:grid-cols-3 gap-8">
            <div v-for="step in steps" :key="step.title" class="card text-center">
              <div class="text-4xl mb-4">{{ step.icon }}</div>
              <h3 class="font-title text-xl mb-2">{{ step.title }}</h3>
              <p class="font-ui text-sm text-story-text/60">{{ step.desc }}</p>
            </div>
          </div>
        </div>
      </section>
  </div>
</template>

<script setup lang="ts">
const steps = [
  { icon: '👧', title: '上传孩子照片', desc: '最多3个孩子，每个取一个专属昵称，照片可设为私密保护' },
  { icon: '💬', title: '说出你想要的故事', desc: '告诉AI你想听什么主题，AI就以孩子为主角创作专属故事' },
  { icon: '📖', title: '翻书阅读互动', desc: '孩子在故事中做出选择，每个选择都会带来不同的冒险结局' },
]

useSeoMeta({
  title: '我的故事星球 StoryWeave · AI 互动故事书',
  description: '让孩子成为故事主角，AI 为他们编织专属奇妙冒险',
})
</script>
