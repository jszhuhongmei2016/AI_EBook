/**
 * GET /api/stories
 * 公开故事列表，支持按热度（likeCount）或时间（publishedAt）排序
 * 无需登录
 */
import { getPrisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const sort = (query.sort as string) === 'hot' ? 'hot' : 'latest'
  const page = Math.max(1, Number(query.page) || 1)
  const pageSize = 20

  const prisma = getPrisma()

  const stories = await prisma.story.findMany({
    where: { status: 'published', visibility: { in: ['public', 'open'] } },
    orderBy: sort === 'hot'
      ? [{ likeCount: 'desc' }, { publishedAt: 'desc' }]
      : { publishedAt: 'desc' },
    skip: (page - 1) * pageSize,
    take: pageSize,
    select: {
      id: true,
      title: true,
      theme: true,
      artStyle: true,
      viewCount: true,
      likeCount: true,
      publishedAt: true,
      // 取根节点的前50字用于预览
      nodes: {
        where: { parentNodeId: null },
        take: 1,
        select: { storyText: true, illustrationUrl: true },
      },
      // 参与故事的孩子昵称（不含照片，保护隐私）
      children: {
        select: {
          child: {
            select: { nickname: true, gender: true },
          },
        },
      },
    },
  })

  const total = await prisma.story.count({
    where: { status: 'published', visibility: { in: ['public', 'open'] } },
  })

  return {
    stories: stories.map(s => ({
      id: s.id,
      title: s.title,
      theme: s.theme,
      artStyle: s.artStyle,
      viewCount: s.viewCount,
      likeCount: s.likeCount,
      publishedAt: s.publishedAt,
      preview: s.nodes[0]?.storyText?.slice(0, 80) ?? '',
      coverUrl: s.nodes[0]?.illustrationUrl ?? null,
      characters: s.children.map(c => ({
        nickname: c.child.nickname,
        gender: c.child.gender,
      })),
    })),
    page,
    pageSize,
    total,
    hasMore: page * pageSize < total,
  }
})
