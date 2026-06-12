import { mkdir, writeFile } from 'node:fs/promises'
import { join, extname } from 'node:path'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 5 * 1024 * 1024 // 5 MB

export default defineEventHandler(async (event) => {
  const userId = await verifyAuth(event)

  const parts = await readMultipartFormData(event)
  const filePart = parts?.find((p) => p.name === 'file')

  if (!filePart?.data) {
    throw createError({ statusCode: 400, message: '未找到上传文件' })
  }
  if (!ALLOWED_TYPES.includes(filePart.type ?? '')) {
    throw createError({ statusCode: 400, message: '仅支持 JPG / PNG / WebP 格式' })
  }
  if (filePart.data.length > MAX_SIZE) {
    throw createError({ statusCode: 400, message: '照片大小不能超过 5 MB' })
  }

  const config = useRuntimeConfig()
  const uploadDir = config.uploadDir || './uploads'
  const userDir = join(uploadDir, userId)
  await mkdir(userDir, { recursive: true })

  const extMap: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png':  'png',
    'image/webp': 'webp',
  }
  const ext = extMap[filePart.type!] ?? 'jpg'
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const photoKey = `${userId}/${filename}`

  await writeFile(join(uploadDir, photoKey), filePart.data)

  return { photoKey }
})
