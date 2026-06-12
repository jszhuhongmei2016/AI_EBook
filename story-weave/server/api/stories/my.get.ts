/**
 * GET /api/stories/my
 * 获取当前登录用户的所有故事（书架）
 * 包含所有状态：draft / pending / published / rejected
 */
import { verifyAuth } from '../../utils/verifyAuth'
import { getPrisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const userId = await verifyAuth(event)

  const prisma = getPrisma()

  const stories = await prisma.story.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    include: {
      nodes: {
        where: { parentNodeId: null }, // 根节点
        select: { storyText: true, illustrationUrl: true },
        take: 1,
      },
      children: {
        select: {
          child: {
            select: { nickname: true, gender: true },
          },
        },
      },
    },
  })

  return stories.map((s) => ({
    id: s.id,
    title: s.title,
    theme: s.theme,
    artStyle: s.artStyle,
    status: s.status,
    visibility: s.visibility,
    viewCount: s.viewCount,
    likeCount: s.likeCount,
    publishedAt: s.publishedAt,
    reviewNote: s.reviewNote,
    updatedAt: s.updatedAt,
    preview: s.nodes[0]?.storyText?.slice(0, 80) ?? '',
    coverUrl: s.nodes[0]?.illustrationUrl ?? null,
    characters: s.children.map(({ child: c }) => ({
      nickname: c.nickname,
      gender: c.gender,
    })),
  }))
})
