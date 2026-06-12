/**
 * POST /api/story/:id/like
 * 点赞 / 取消点赞（切换）
 */
import { verifyAuth } from '../../../utils/verifyAuth'
import { getPrisma } from '../../../utils/prisma'

export default defineEventHandler(async (event) => {
  const userId = await verifyAuth(event)
  const storyId = getRouterParam(event, 'id')!

  const prisma = getPrisma()

  const story = await prisma.story.findFirst({
    where: { id: storyId, status: 'published', visibility: { in: ['public', 'open'] } },
  })
  if (!story) {
    throw createError({ statusCode: 404, message: '故事不存在' })
  }

  const existing = await prisma.storyLike.findUnique({
    where: { storyId_userId: { storyId, userId } },
  })

  if (existing) {
    // 取消点赞
    await prisma.$transaction([
      prisma.storyLike.delete({ where: { id: existing.id } }),
      prisma.story.update({ where: { id: storyId }, data: { likeCount: { decrement: 1 } } }),
    ])
    return { liked: false, likeCount: Math.max(0, story.likeCount - 1) }
  } else {
    // 点赞
    await prisma.$transaction([
      prisma.storyLike.create({ data: { storyId, userId } }),
      prisma.story.update({ where: { id: storyId }, data: { likeCount: { increment: 1 } } }),
    ])
    return { liked: true, likeCount: story.likeCount + 1 }
  }
})
