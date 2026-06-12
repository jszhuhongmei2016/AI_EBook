import { PrismaClient } from '../generated/prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'
import { PrismaPg } from '@prisma/adapter-pg'

// Nitro 全局单例，避免开发热重载时连接数爆增
const globalForPrisma = globalThis as unknown as { _prisma?: PrismaClient }

export function getPrisma(): PrismaClient {
  if (!globalForPrisma._prisma) {
    // 使用 useRuntimeConfig() 而非 process.env，避免 Nitro 打包时把环境变量内联为空值
    const config = useRuntimeConfig()
    const dbUrl = (config.databaseUrl as string) || process.env.DATABASE_URL || ''

    if (dbUrl.startsWith('file:')) {
      // SQLite 本地开发模式，使用 libsql adapter
      const adapter = new PrismaLibSql({ url: dbUrl })
      globalForPrisma._prisma = new PrismaClient({ adapter })
    } else {
      // PostgreSQL / CockroachDB，使用 pg adapter
      const adapter = new PrismaPg({
        connectionString: dbUrl,
        ssl: { rejectUnauthorized: false },
      })
      globalForPrisma._prisma = new PrismaClient({ adapter })
    }
  }
  return globalForPrisma._prisma
}
