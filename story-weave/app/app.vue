<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
useHead({
  link: [
    // Google Fonts 国内镜像（loli.net），避免大陆访问被墙
    { rel: 'preconnect', href: 'https://fonts.loli.net' },
    { rel: 'preconnect', href: 'https://gstatic.loli.net', crossorigin: '' },
    {
      rel: 'stylesheet',
      href: 'https://fonts.loli.net/css2?family=ZCOOL+KuaiLe&family=Noto+Sans+SC:wght@400;500&display=swap',
    },
    // 霞鹜文楷（LXGW WenKai）故事正文楷书体，SIL OFL，via jsDelivr
    {
      rel: 'stylesheet',
      href: 'https://cdn.jsdelivr.net/npm/lxgw-wenkai-webfont@latest/style.css',
    },
  ],
})
</script>
