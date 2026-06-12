/**
 * POST /api/story/:id/next-node
 * AI 续写下一个故事节点
 * 权限规则：
 *   private - 仅作者可以生成
 *   public  - 他人只能导航已生成的分支，不能触发新生成
 *   open    - 登录且有 token 的用户可生成新分支（消耗自身 token）
 */
import { getPrisma } from '../../../utils/prisma'
import { verifyAuth } from '../../../utils/verifyAuth'

// 约 4 个分支后写结局
const MAX_DEPTH = 4

export default defineEventHandler(async (event) => {
  const storyId = getRouterParam(event, 'id')!
  const body = await readBody(event)
  const { parentNodeId, choiceText, choiceDirection } = body ?? {}

  if (!parentNodeId || !choiceText) {
    throw createError({ statusCode: 400, message: '缺少必要参数' })
  }

  const prisma = getPrisma()

  // 可选鉴权
  let userId: string | null = null
  try {
    userId = await verifyAuth(event)
  } catch { /* 未登录 */ }

  // 加载故事（不先过滤，后面再按权限判断）
  const story = await prisma.story.findFirst({
    where: {
      id: storyId,
      OR: [
        { visibility: { in: ['public', 'open'] }, status: 'published' },
        ...(userId ? [{ userId }] : []),
      ],
    },
    include: {
      children: {
        select: {
          child: { select: { nickname: true, age: true, gender: true } },
        },
      },
    },
  })

  if (!story) {
    throw createError({ statusCode: 404, message: '故事不存在或无权访问' })
  }

  // 加载父节点
  const parentNode = await prisma.storyNode.findFirst({
    where: { id: parentNodeId, storyId },
  })
  if (!parentNode) {
    throw createError({ statusCode: 404, message: '节点不存在' })
  }

  // 检查该选项是否已有 nextNodeId（防止并发重复生成）
  const choices = (parentNode.choices as Array<{
    text: string
    direction?: string
    nextNodeId?: string
  }>)
  const choiceIdx = choices.findIndex((c) => c.text === choiceText)
  if (choiceIdx !== -1 && choices[choiceIdx].nextNodeId) {
    // 已生成过 → 直接返回（所有人可访问）
    return { nodeId: choices[choiceIdx].nextNodeId }
  }

  // ── 权限检查：决定是否允许触发 AI 生成 ────────────────────────────
  const isOwner = !!userId && userId === story.userId

  if (!isOwner) {
    if (story.visibility === 'public') {
      // public 故事：他人不能生成新分支（只能导航已有，上面已处理）
      throw createError({
        statusCode: 403,
        message: '这条路还没被作者探索，请选择其他方向 🔍',
      })
    }

    if (story.visibility === 'open') {
      // open 故事：需要登录才能生成
      if (!userId) {
        throw createError({
          statusCode: 401,
          message: '登录后即可探索新故事分支 ✨',
        })
      }
      // 有 token 的登录用户可以继续（token 不足时 LLM 调用会返回错误）
    }
  }
  // ──────────────────────────────────────────────────────────────────

  // 计算当前深度（已有节点数）
  const nodeCount = await prisma.storyNode.count({ where: { storyId } })
  const isEnding = nodeCount >= MAX_DEPTH

  // 构建人物描述
  const childDesc = story.children
    .map(({ child: c }) => {
      const g = c.gender === 'female' ? '女孩' : c.gender === 'male' ? '男孩' : ''
      return `${c.nickname}${c.age ? `（${c.age}岁${g ? '，' + g : ''}）` : g ? `（${g}）` : ''}`
    })
    .join('、')

  const ART_STYLE_LABELS: Record<string, string> = {
    watercolor: '水彩插画风',
    ghibli: '吉卜力风格',
    flatCartoon: '扁平卡通风',
    oilPastel: '油画蜡笔风',
  }

  const prompt = isEnding
    ? `你是一位专业的儿童绘本作者。请为以下故事写一个温馨美好的结局。

主角：${childDesc}
故事主题：${story.theme}
插图风格：${ART_STYLE_LABELS[story.artStyle] ?? story.artStyle}

上一段故事：
${parentNode.storyText}

孩子的选择：${choiceText}
续写方向：${choiceDirection ?? choiceText}

要求：
- storyText：3-5段，约200字，写出温馨感人的结局，让主角成长或实现愿望
- sceneDesc：英文，20字以内，描述结局场景，用于AI生图
- 结局积极向上、充满爱与温暖

请严格按以下JSON格式输出（只输出JSON，不要markdown代码块或任何其他文字；尖括号内填写实际内容，不要保留尖括号）：
{"storyText":"<结局正文>","sceneDesc":"<ending scene in English, under 20 words>","isEnding":true}`
    : `你是一位专业的儿童绘本作者。请根据孩子的选择，续写故事的下一章节。

主角：${childDesc}
故事主题：${story.theme}
插图风格：${ART_STYLE_LABELS[story.artStyle] ?? story.artStyle}

上一段故事：
${parentNode.storyText}

孩子的选择：${choiceText}
续写方向：${choiceDirection ?? choiceText}

要求：
- storyText：2-4段，约150字，自然承接上段，语言生动有画面感，适合3-8岁儿童
- sceneDesc：英文，20字以内，描述主要场景，用于AI生图
- 提供3个有趣的故事走向选项，每个text不超过15字，direction为AI续写参考方向
- 故事积极向上、充满奇幻色彩

请严格按以下JSON格式输出（只输出JSON，不要markdown代码块或任何其他文字；尖括号内填写实际内容，不要保留尖括号）：
{"storyText":"<故事正文>","sceneDesc":"<main scene in English, under 20 words>","choices":[{"text":"<选项A文字，不超过15字>","direction":"<该选项的续写方向>"},{"text":"<选项B文字，不超过15字>","direction":"<该选项的续写方向>"},{"text":"<选项C文字，不超过15字>","direction":"<该选项的续写方向>"}],"isEnding":false}`

  // 调用 LLM
  const config = useRuntimeConfig()
  if (!config.newApiBase || !config.newApiKey) {
    throw createError({ statusCode: 503, message: 'AI 服务暂未配置，请联系管理员' })
  }

  type LlmNode = {
    storyText: string
    sceneDesc: string
    choices?: Array<{ text: string; direction: string }>
    isEnding: boolean
  }

  let nodeData: LlmNode
  try {
    const resp = await $fetch<{
      choices: [{ message: { content: string } }]
    }>(`${config.newApiBase}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.newApiKey}`,
      },
      body: {
        model: (config as any).newApiModel || 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.85,
        max_tokens: 900,
      },
    })
    const raw = resp.choices?.[0]?.message?.content?.trim() ?? ''
    const jsonStr = raw.match(/\{[\s\S]*\}/)?.[0]
    if (!jsonStr) throw new Error('返回内容不包含 JSON')
    nodeData = JSON.parse(jsonStr)
  } catch (e: any) {
    throw createError({ statusCode: 502, message: `AI 续写失败：${e.message}` })
  }

  if (!nodeData.storyText) {
    throw createError({ statusCode: 502, message: 'AI 返回内容格式不正确，请重试' })
  }

  // 保存新节点
  const newNode = await prisma.storyNode.create({
    data: {
      storyId,
      parentNodeId,
      storyText: nodeData.storyText,
      sceneDesc: (nodeData.sceneDesc ?? '').slice(0, 200),
      choices: isEnding ? [] : (nodeData.choices ?? []).slice(0, 3),
      isEnding,  // 服务端权威：由 nodeCount >= MAX_DEPTH 决定，不依赖 LLM 返回值
    },
  })

  // 更新父节点的 choices，写入 nextNodeId
  const updatedChoices = choices.map((c, i) =>
    i === choiceIdx ? { ...c, nextNodeId: newNode.id } : c,
  )
  await prisma.storyNode.update({
    where: { id: parentNodeId },
    data: { choices: updatedChoices },
  })

  return {
    nodeId: newNode.id,
    node: {
      id: newNode.id,
      storyText: newNode.storyText,
      sceneDesc: newNode.sceneDesc,
      illustrationUrl: newNode.illustrationUrl,
      choices: newNode.choices as any[],
      isEnding: newNode.isEnding,
      parentNodeId: newNode.parentNodeId,
    },
  }
})
