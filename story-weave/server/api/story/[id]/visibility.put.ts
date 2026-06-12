/**
 * PUT /api/story/:id/visibility
 * 修改故事可见性（仅作者）
 *
 * 规则：
 *   - private  → 随时可设置（已发布故事也可撤回到私密）
 *   - public / open → 故事必须是 published 状态（需已通过审核）
 *
 * 注意：从 private 切换到 public/open 需要先经过 publish 审核流程
 */
import { verifyAuth } from '../../../utils/verifyAuth'
import { getPrisma } from '../../../utils/prisma'

const VALID_VISIBILITY = ['private', 'public', 'open'] as const
type Visibility = (typeof VALID_VISIBILITY)[number]

export default defineEventHandler(async (event) => {
  const userId = await verifyAuth(event)
  const storyId = getRouterParam(event, 'id')!
  const body = await readBody(event)
  const visibility = body?.visibility as Visibility | undefined

  if (!visibility || !VALID_VISIBILITY.includes(visibility)) {
    throw createError({ statusCode: 400, message: '无效的可见性值，应为 private / public / open' })
  }

  const prisma = getPrisma()

  const story = await prisma.story.findFirst({
    where: { id: storyId, userId },
    select: { id: true, status: true, visibility: true },
  })
  if (!story) {
    throw createError({ statusCode: 404, message: '故事不存在或无权操作' })
  }

  // public / open 需要先通过审核
  if (visibility !== 'private' && story.status !== 'published') {
    throw createError({
      statusCode: 403,
      message: '故事尚未通过审核，请先提交发布申请',
    })
  }

  await prisma.story.update({
    where: { id: storyId },
    data: { visibility },
  })

  const LABELS: Record<Visibility, string> = {
    private: '私密',
    public: '公开',
    open: '开放',
  }

  return { success: true, visibility, message: `可见性已更新为「${LABELS[visibility]}」` }
})
