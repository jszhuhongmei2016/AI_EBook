// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/color-mode',
    '@pinia/nuxt',
  ],

  // 将 app/store/ 加入自动导入扫描路径
  imports: {
    dirs: ['store'],
  },

  colorMode: {
    classSuffix: '',
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    // 服务端私有变量
    newApiBase: process.env.NEW_API_BASE || '',
    newApiKey: process.env.NEW_API_KEY || '',
    nakamaUrl: process.env.NAKAMA_URL || 'https://ai-api7350.edu-by.com',
    volcApiKey: process.env.VOLC_API_KEY || '',
    volcApiSecret: process.env.VOLC_API_SECRET || '',
    arkApiKey: process.env.ARK_API_KEY || '',
    imageModel: process.env.IMAGE_MODEL || 'dall-e-3',
    databaseUrl: process.env.DATABASE_URL || '',
    uploadDir: process.env.UPLOAD_DIR || './uploads',
    // 客户端公开变量
    public: {
      appName: '我的故事星球',
      appNameEn: 'StoryWeave',
    },
  },

  nitro: {
    // 卡通头像为 AI 生成，无隐私数据，公开可访问
    // 真实照片存于 uploads/{userId}/ 目录，不在此暴露，只通过 /api/children/photo/[id] 鉴权访问
    publicAssets: [
      { dir: 'uploads/avatars', baseURL: '/uploads/avatars', maxAge: 86400 },
    ],
    // Prisma 7 runtime 不能被 Rollup 打包，保持外部引用
    externals: {
      inline: ['@prisma/adapter-pg'],
      external: ['@prisma/client', '@prisma/adapter-libsql', '@libsql/client'],
    },
  },
})
