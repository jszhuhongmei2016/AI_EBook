/**
 * GET /api/story/:id
 * 获取故事详情 + 当前节点内容
 * 已发布的故事无需登录；草稿只有作者可见
 */
import { verifyAuth } from '../../../utils/verifyAuth'
import { getPrisma } from '../../../utils/prisma'

export default defineEventHandler(async (event) => {
  const storyId = getRouterParam(event, 'id')!
  const query = getQuery(event)
  const nodeId = query.nodeId as string | undefined

  const prisma = getPrisma()

  // 尝试获取当前用户（可能未登录，用于查看公开故事）
  let userId: string | null = null
  try {
    userId = await verifyAuth(event)
  } catch {
    // 未登录也可以查看公开故事
  }

  const story = await prisma.story.findFirst({
    where: {
      id: storyId,
      OR: [
        { status: 'published', visibility: { in: ['public', 'open'] } },
        ...(userId ? [{ userId }] : []),
      ],
    },
    include: {
      children: {
        select: {
          child: {
            select: {
              id: true,
              nickname: true,
              gender: true,
              cartoonAvatarKey: true,
              avatarDesc: true,
            },
          },
        },
      },
    },
  })

  if (!story) {
    throw createError({ statusCode: 404, message: '故事不存在或无权访问' })
  }

  // 更新阅读计数（公开/开放故事）
  if (story.visibility !== 'private' && story.status === 'published') {
    await prisma.story.update({
      where: { id: storyId },
      data: { viewCount: { increment: 1 } },
    }).catch(() => {})  // 计数失败不影响主流程
  }

  // 获取指定节点，默认取根节点
  const node = await prisma.storyNode.findFirst({
    where: nodeId ? { id: nodeId, storyId } : { storyId, parentNodeId: null },
  })

  // 是否已点赞（需登录）
  let isLiked = false
  if (userId) {
    const like = await prisma.storyLike.findUnique({
      where: { storyId_userId: { storyId, userId } },
    })
    isLiked = !!like
  }

  return {
    story: {
      id: story.id,
      title: story.title,
      theme: story.theme,
      artStyle: story.artStyle,
      status: story.status,
      visibility: story.visibility,   // private | public | open
      likeCount: story.likeCount,
      viewCount: story.viewCount,
      publishedAt: story.publishedAt,
      reviewNote: story.reviewNote,
      isOwner: userId === story.userId,
      characters: story.children.map(c => ({
        id: c.child.id,
        nickname: c.child.nickname,
        gender: c.child.gender,
        avatarDesc: c.child.avatarDesc,
        hasCartoonAvatar: !!c.child.cartoonAvatarKey,
      })),
    },
    node: node ? {
      id: node.id,
      storyText: node.storyText,
      sceneDesc: node.sceneDesc,
      illustrationUrl: node.illustrationUrl,
      choices: node.choices as any[],
      isEnding: node.isEnding,
      parentNodeId: node.parentNodeId,
    } : null,
    isLiked,
  }
})
