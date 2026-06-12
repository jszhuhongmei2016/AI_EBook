# GitHub Copilot Instructions — 我的故事星球 (StoryWeave)

## 项目简介

儿童 AI 互动故事平台，家长为孩子创建档案（头像/年龄/性别），AI 生成个性化图文故事并语音朗读。

## 技术栈

| 层 | 技术 |
|---|---|
| 框架 | Nuxt 4（全栈，SSR） |
| 包管理 | pnpm |
| 语言 | TypeScript |
| 样式 | TailwindCSS + `@nuxtjs/color-mode` |
| 状态管理 | Pinia（`app/store/`，自动导入） |
| 数据库 | CockroachDB（PostgreSQL 兼容）via Prisma 7 |
| 认证 | Nakama 游戏后端（JWT） |
| AI 文字 | new-api（OpenAI 兼容代理） |
| AI 图像 | 火山引擎即梦 AI（Volc Jimeng） |
| AI 卡通头像 | new-api 图像生成（dall-e-3 等） |
| 文件存储 | 本地 `uploads/`，Nitro publicAssets 挂载 |
| TTS | 浏览器原生 SpeechSynthesis（默认） |

## 目录结构

```
app/                  # 客户端（Nuxt app 目录）
  components/         # Vue 组件
  composables/        # useXxx 组合式函数
  layouts/            # 布局
  middleware/         # 路由中间件
  pages/              # 页面
  plugins/            # 插件
  store/              # Pinia stores（自动导入）
  types/              # 前端类型定义
server/
  api/                # Nitro API 路由（文件即路由）
    auth/             # 登录/验证
    children/         # 孩子档案
    photo/            # 图像生成（cartoonify 等）
    stories/          # 故事列表
    story/            # 故事详情/生成
  utils/              # 服务端工具函数（verifyAuth、prisma client 等）
  generated/prisma/   # Prisma Client 生成目录（勿手动编辑）
prisma/
  schema.prisma       # 数据库 Schema（CockroachDB）
```

## 核心架构约定

### 认证
- **token = nakamaToken**（Nakama 颁发的 JWT），存在 cookie/localStorage
- **userId = Nakama UUID**（字符串），不是 new-api 的整数 ID
- 服务端验证：调用 Nakama `/v2/account`，封装在 `server/utils/verifyAuth.ts`
- 所有需要登录的 API 路由必须调用 `verifyAuth(event)`

### AI 调用
- **AI 文字/图像均在服务端调用**，使用 `config.newApiKey`（`runtimeConfig` 私有变量）
- **严禁**将服务端 API Key 暴露到客户端
- 图像生成接口：`POST /api/photo/cartoonify`，需 auth，返回 `{ key, previewPath }`

### Prisma
- 客户端从 `server/generated/prisma` 导入，不是默认的 `@prisma/client`
- 修改 schema 后运行：`pnpm prisma migrate dev`
- Nitro externals 已配置，`@prisma/client` 不被 Rollup 打包

### 环境变量（`.env`）
```
DATABASE_URL        # CockroachDB 连接串
NEW_API_BASE        # new-api 域名
NEW_API_KEY         # new-api 服务端密钥
VOLC_API_KEY        # 火山引擎 AccessKey
VOLC_API_SECRET     # 火山引擎 SecretKey
UPLOAD_DIR          # 上传目录（默认 ./uploads/private）
NUXT_SECRET         # Session 加密密钥
```

## 编码规范

- 使用 TypeScript，不允许 `any`（确实无类型时用 `unknown` + 类型收窄）
- Vue 组件使用 `<script setup lang="ts">` 写法
- 服务端 API 文件命名：`[method].ts`（如 `login.post.ts`、`index.get.ts`）
- 组合式函数放在 `app/composables/`，命名以 `use` 开头
- Pinia store 放在 `app/store/`，使用 `defineStore` + setup 写法
- 样式优先使用 TailwindCSS 工具类，避免内联 style
- 儿童数据（真实照片 key）绝不传给 AI，只传文字描述 `avatarDesc`

## 数据模型要点

- `ChildProfile.userId` — Nakama UUID
- `ChildProfile.photoKey` — 真实照片本地路径，仅存储，绝不送 AI
- `ChildProfile.cartoonAvatarKey` — 卡通头像路径，由 AI 生成
- `Story.status` — `draft | pending | published | rejected`
- `Story.visibility` — `private | public | open`
