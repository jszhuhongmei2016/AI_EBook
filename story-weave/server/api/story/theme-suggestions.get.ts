/**
 * GET /api/story/theme-suggestions
 * 用 LLM 即兴生成 5 条故事主题建议，面向 6-12 岁儿童
 * 无需登录，缓存 60 秒（同一进程内复用，减少 LLM 调用）
 */

const PROMPT = `你是一位专业的儿童文学策划人，擅长为 6-12 岁儿童设计充满想象力的故事世界。

请即兴生成 5 个故事开篇主题，要求：
- 充满奇思妙想，打破常规认知，让孩子眼前一亮
- 面向 6-12 岁，有一定叙事深度，不低幼、不说教
- 类型多样，覆盖奇幻冒险、科幻悬疑、神话改编、情感成长中至少 3 种
- 每条 10-20 字，像故事的第一句话，制造悬念或画面感
- 不要用"小熊/小兔/公主"等过于常见的形象，多用意外的视角和设定

直接输出 JSON 数组，不要任何额外说明：
["主题1","主题2","主题3","主题4","主题5"]`

// 简单内存缓存：60 秒内同一服务端进程复用结果
let cache: { themes: string[]; expireAt: number } | null = null

export default defineEventHandler(async (_event) => {
  const now = Date.now()
  if (cache && now < cache.expireAt) {
    return { themes: cache.themes }
  }

  const config = useRuntimeConfig()
  if (!config.newApiBase || !config.newApiKey) {
    // 降级：返回内置兜底内容
    return { themes: FALLBACK_THEMES }
  }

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
        messages: [{ role: 'user', content: PROMPT }],
        temperature: 1.0,
        max_tokens: 300,
      },
    })

    const raw = resp.choices?.[0]?.message?.content?.trim() ?? ''
    const match = raw.match(/\[[\s\S]*\]/)
    if (!match) throw new Error('返回内容无法解析')

    const themes: string[] = JSON.parse(match[0])
    if (!Array.isArray(themes) || themes.length < 3) throw new Error('主题数量不足')

    cache = { themes: themes.slice(0, 5), expireAt: now + 60_000 }
    return { themes: cache.themes }
  } catch {
    // 降级兜底
    return { themes: FALLBACK_THEMES }
  }
})

// LLM 不可用时的兜底主题（人工精选，符合 6-12 岁要求）
const FALLBACK_THEMES = [
  '一张地图标注了世界上还没被发现的地方',
  '镇上的时钟停了，只有一个孩子注意到了',
  '外星人来地球的目的，竟是收集人类的笑声',
  '图书馆里有一本书，里面的故事每天都在改变',
  '奶奶留下的旧收音机，能收到来自未来的广播',
]
