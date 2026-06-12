import { readFile } from 'node:fs/promises'
import { join, extname } from 'node:path'

const MIME_TYPES: Record<string, string> = {
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png':  'image/png',
  '.webp': 'image/webp',
}

export default defineEventHandler(async (event) => {
  const userId = await verifyAuth(event)
  const childId = getRouterParam(event, 'id') ?? ''
  const db = getPrisma()

  const child = await db.childProfile.findUnique({
    where: { id: childId },
    select: { userId: true, photoKey: true, isPrivate: true },
  })

  if (!child || !child.photoKey) {
    throw createError({ statusCode: 404, message: '照片不存在' })
  }
  // 私密照片仅本人可查看
  if (child.isPrivate && child.userId !== userId) {
    throw createError({ statusCode: 403, message: '无权访问此照片' })
  }

  const config = useRuntimeConfig()
  const filePath = join(config.uploadDir || './uploads', child.photoKey)

  try {
    const data = await readFile(filePath)
    const mime = MIME_TYPES[extname(child.photoKey).toLowerCase()] ?? 'image/jpeg'
    setHeader(event, 'Content-Type', mime)
    setHeader(event, 'Cache-Control', 'private, max-age=3600')
    return data
  } catch {
    throw createError({ statusCode: 404, message: '照片文件不存在' })
  }
})
