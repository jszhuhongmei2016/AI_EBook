import type { H3Event } from 'h3'

/**
 * 验证请求头中的 Bearer token（Nakama JWT），返回 Nakama 用户 ID
 * 每次请求都向 Nakama /v2/account 验证，适合 MVP 阶段
 */
export async function verifyAuth(event: H3Event): Promise<string> {
  const authHeader = getHeader(event, 'authorization') ?? ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''

  if (!token) {
    throw createError({ statusCode: 401, message: '未登录，请先登录' })
  }

  const config = useRuntimeConfig()
  const nakamaUrl = config.nakamaUrl || 'https://ai-api7350.edu-by.com'

  try {
    const res = await $fetch<{
      user?: { id?: string }
    }>(`${nakamaUrl}/v2/account`, {
      headers: { Authorization: `Bearer ${token}` },
    })

    const userId = res.user?.id
    if (!userId) {
      throw createError({ statusCode: 401, message: '登录已过期，请重新登录' })
    }

    return userId
  } catch (err: any) {
    // 将 Nakama 的原始 401/403 转为友好错误，避免暴露内部接口地址
    const httpStatus = err.statusCode ?? err.status
    if (httpStatus === 401 || httpStatus === 403) {
      throw createError({ statusCode: 401, message: '登录已过期，请重新登录' })
    }
    // 已经是 createError → 直接抛出
    if (err.statusCode) throw err
    throw createError({ statusCode: 401, message: '身份验证失败，请重新登录' })
  }
}
