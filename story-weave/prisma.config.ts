import 'dotenv/config'
import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // 迁移/推送时必填；generate 阶段允许为空
    url: process.env.DATABASE_URL ?? '',
  },
})
