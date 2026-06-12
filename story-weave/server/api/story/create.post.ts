import { verifyAuth } from '../../utils/verifyAuth'
import { getPrisma } from '../../utils/prisma'

const VALID_ART_STYLES = ['watercolor', 'ghibli', 'flatCartoon', 'oilPastel'] as const
const ART_STYLE_LABELS: Record<string, string> = {
  watercolor: '水彩插画风',
  ghibli: '吉卜力风格',
  flatCartoon: '扁平卡通风',
  oilPastel: '油画蜡笔风',
}

export default defineEventHandler(async (event) => {
  // ① 验证登录
  const userId = await verifyAuth(event)

  // ② 解析请求体
  const body = await readBody(event)
  const { theme, childIds, artStyle } = body ?? {}

  // ③ 输入校验
  if (!theme?.trim() || theme.trim().length < 5) {
    throw createError({ statusCode: 400, message: '故事主题至少需要 5 个字' })
  }
  if (!Array.isArray(childIds) || childIds.length === 0 || childIds.length > 3) {
    throw createError({ statusCode: 400, message: '请选择 1–3 个孩子参与故事' })
  }
  if (!VALID_ART_STYLES.includes(artStyle)) {
    throw createError({ statusCode: 400, message: '无效的插图风格' })
  }

  // ④ 查找孩子档案（校验归属）
  const prisma = getPrisma()
  const children = await prisma.childProfile.findMany({
    where: { id: { in: childIds }, userId },
    select: { id: true, nickname: true, age: true, gender: true },
  })
  if (children.length === 0) {
    throw createError({ statusCode: 400, message: '未找到有效的孩子档案' })
  }

  // ⑤ 构造 LLM 提示词
  const config = useRuntimeConfig()
  if (!config.newApiBase || !config.newApiKey) {
    throw createError({ statusCode: 503, message: 'AI 服务暂未配置，请联系管理员' })
  }

  const childDesc = children
    .map((c) => {
      const genderStr = c.gender === 'female' ? '女孩' : c.gender === 'male' ? '男孩' : ''
      return `${c.nickname}${c.age ? `（${c.age}岁${genderStr ? '，' + genderStr : ''}）` : genderStr ? `（${genderStr}）` : ''}`
    })
    .join('、')

  const prompt = `你是一位专业的儿童绘本作者。请为以下孩子创作一个充满想象力的故事开篇。

主角：${childDesc}
故事主题：${theme.trim()}
插图风格：${ART_STYLE_LABELS[artStyle]}

要求：
- storyText：2-4段，约150字，语言生动有画面感，适合3-8岁儿童，自然提及主角名字
- sceneDesc：英文，20字以内，描述主要场景，用于AI生图
- 提供3个有趣的故事走向选项，每个 text 不超过15字，direction 为AI续写参考方向
- 故事积极向上、充满奇幻色彩

请严格按以下JSON格式输出（只输出JSON，不要markdown代码块或任何其他文字；尖括号内填写实际内容，不要保留尖括号）：
{"title":"<故事标题，不超过20字>","storyText":"<故事正文>","sceneDesc":"<main scene in English, under 20 words>","choices":[{"text":"<选项A文字，不超过15字>","direction":"<该选项的故事续写方向>"},{"text":"<选项B文字，不超过15字>","direction":"<该选项的故事续写方向>"},{"text":"<选项C文字，不超过15字>","direction":"<该选项的故事续写方向>"}]}`

  // ⑥ 调用 LLM（new-API / OpenAI 兼容格式）
  type LlmStory = {
    title: string
    storyText: string
    sceneDesc: string
    choices: Array<{ text: string; direction: string }>
  }

  let storyData: LlmStory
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
        max_tokens: 1200,
      },
    })

    const raw = resp.choices?.[0]?.message?.content?.trim() ?? ''
    // 兼容模型把 JSON 包在 ```json ``` 代码块里的情况
    const jsonStr = raw.match(/\{[\s\S]*\}/)?.[0]
    if (!jsonStr) throw new Error('返回内容不包含 JSON')
    storyData = JSON.parse(jsonStr)
  } catch (e: any) {
    throw createError({ statusCode: 502, message: `AI 生成故事失败：${e.message}` })
  }

  // ⑦ 校验 LLM 结果结构
  if (
    typeof storyData.title !== 'string' ||
    typeof storyData.storyText !== 'string' ||
    !Array.isArray(storyData.choices) ||
    storyData.choices.length === 0
  ) {
    throw createError({ statusCode: 502, message: 'AI 返回的故事格式不正确，请重试' })
  }

  // ⑧ 写入数据库
  const story = await prisma.story.create({
    data: {
      userId,
      title:    storyData.title.slice(0, 50),
      theme:    theme.trim(),
      artStyle,
      nodes: {
        create: {
          storyText:   storyData.storyText,
          sceneDesc:   (storyData.sceneDesc ?? '').slice(0, 200),
          choices:     storyData.choices.slice(0, 4),
          isEnding:    false,
        },
      },
      children: {
        create: children.map((c) => ({ childId: c.id })),
      },
    },
    include: { nodes: true },
  })

  return {
    storyId:    story.id,
    rootNodeId: story.nodes[0]?.id,
  }
})
