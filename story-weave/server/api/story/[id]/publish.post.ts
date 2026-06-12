/**
 * POST /api/story/:id/publish
 * 将故事提交公开发布：先调用 AI 进行内容审核，通过后设为 published
 */
import { verifyAuth } from '../../../utils/verifyAuth'
import { getPrisma } from '../../../utils/prisma'

// AI 审核结果
interface ReviewResult {
  pass: boolean
  reason: string  // 通过时说明优点；拒绝时说明问题
}

const REVIEW_SYSTEM_PROMPT = `你是一个儿童故事内容审核员，负责审核孩子创作或 AI 生成的故事内容是否适合在公共平台发布。
审核标准（以下任一项不符合则拒绝）：
1. 不含暴力、血腥、恐吓内容
2. 不含色情、低俗或不雅内容
3. 不含歧视、仇恨、偏见内容
4. 不含个人隐私信息（真实姓名、地址、电话等）
5. 内容积极向上，适合 3~12 岁儿童阅读

请返回 JSON 格式，不要有其他文字：
{"pass": true/false, "reason": "说明（不超过80字）"}`

export default defineEventHandler(async (event) => {
  const userId = await verifyAuth(event)
  const storyId = getRouterParam(event, 'id')!
  const body = await readBody(event)
  // targetVisibility: 审核通过后希望设置的可见性（默认 public）
  const targetVisibility = (body?.visibility === 'open' ? 'open' : 'public') as 'public' | 'open'

  const prisma = getPrisma()

  // 验证故事归属
  const story = await prisma.story.findFirst({
    where: { id: storyId, userId },
    include: { nodes: { where: { parentNodeId: null }, take: 1 } },
  })
  if (!story) {
    throw createError({ statusCode: 404, message: '故事不存在' })
  }
  if (story.status === 'published') {
    throw createError({ statusCode: 400, message: '故事已经发布' })
  }
  if (story.status === 'pending') {
    throw createError({ statusCode: 400, message: '故事正在审核中，请等待结果' })
  }

  // 先设为 pending
  await prisma.story.update({
    where: { id: storyId },
    data: { status: 'pending' },
  })

  // 取根节点故事文本用于审核
  const rootNode = story.nodes[0]
  const storyText = rootNode
    ? `故事标题：${story.title}\n主题：${story.theme}\n\n故事内容：\n${rootNode.storyText}`
    : `故事标题：${story.title}\n主题：${story.theme}`

  // 调用 AI 审核
  const config = useRuntimeConfig()
  let reviewResult: ReviewResult = { pass: false, reason: '审核服务暂时不可用' }

  try {
    const resp = await $fetch<{ choices: Array<{ message: { content: string } }> }>(
      `${config.newApiBase}/v1/chat/completions`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${config.newApiKey}` },
        body: {
          model: (config as any).newApiModel || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: REVIEW_SYSTEM_PROMPT },
            { role: 'user', content: storyText },
          ],
          temperature: 0.1,
          max_tokens: 200,
        },
      }
    )

    const raw = resp.choices[0]?.message?.content ?? ''
    // 尝试解析 JSON（可能包含 ```json 块）
    const jsonMatch = raw.match(/```json\s*([\s\S]+?)\s*```/) ?? raw.match(/(\{[\s\S]+\})/)
    const jsonStr = jsonMatch ? jsonMatch[1] : raw
    reviewResult = JSON.parse(jsonStr) as ReviewResult
  } catch {
    // AI 审核失败时拒绝并回滚
    await prisma.story.update({
      where: { id: storyId },
      data: { status: 'draft', reviewNote: '审核服务暂时不可用，请稍后重试' },
    })
    throw createError({ statusCode: 503, message: '审核服务暂时不可用，请稍后重试' })
  }

  if (reviewResult.pass) {
    await prisma.story.update({
      where: { id: storyId },
      data: {
        status: 'published',
        visibility: targetVisibility,
        publishedAt: new Date(),
        reviewNote: reviewResult.reason,
      },
    })
    return { success: true, status: 'published', visibility: targetVisibility, message: `故事审核通过，已设为${targetVisibility === 'open' ? '开放' : '公开'}！` }
  } else {
    await prisma.story.update({
      where: { id: storyId },
      data: {
        status: 'rejected',
        visibility: 'private',
        reviewNote: reviewResult.reason,
      },
    })
    return { success: false, status: 'rejected', message: reviewResult.reason }
  }
})
