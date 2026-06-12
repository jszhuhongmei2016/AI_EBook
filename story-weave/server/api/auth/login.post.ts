/**
 * POST /api/auth/login
 * 登录流程：
 *   1. 以 Basic Auth 调用 Nakama /v2/register/mobile（用户名+密码认证）
 *   2. 用 Nakama session token 调用 /v2/account，获取用户信息
 *   3. 返回 { token: nakamaToken, userId: nakamaUserId, displayName, avatar }
 */
const NAKAMA_BASIC_AUTH = 'Basic QVE3RFNJT0ZCVVVaMUE2UkdPUEZKWUdaV0Q5UkdJOExPU00wWUZISlk1UUNHSlhGMk9ZU1g2TFdGTEdTMEJERDo='

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const username = String(body?.username ?? '').trim()
  const password = String(body?.password ?? '')

  if (!username || !password) {
    throw createError({ statusCode: 400, message: '用户名和密码不能为空' })
  }

  const config = useRuntimeConfig()
  const nakamaUrl = config.nakamaUrl || 'https://ai-api7350.edu-by.com'

  // ── Step 1：Nakama 登录 ────────────────────────────────────────────
  let nakamaToken: string
  try {
    const loginRes = await $fetch<{ code: number; data: string; msg?: string }>(
      `${nakamaUrl}/v2/register/mobile`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: NAKAMA_BASIC_AUTH,
        },
        body: {
          account: { id: username, vars: { verifyCode: '', password } },
          create: false,
          username,
        },
      }
    )

    if (loginRes.code !== 1 || !loginRes.data) {
      throw createError({ statusCode: 401, message: '用户名或密码错误' })
    }

    const tokenJson = JSON.parse(loginRes.data) as { token: string; refresh_token: string }
    nakamaToken = tokenJson.token
  } catch (err: any) {
    if (err.statusCode) throw err
    throw createError({ statusCode: 502, message: '认证服务连接失败，请稍后再试' })
  }

  // ── Step 2：获取 Nakama 账户，提取用户 ID / 昵称 / 头像 ──────────
  try {
    const accountRes = await $fetch<{
      user?: { id?: string; display_name?: string; username?: string; avatar_url?: string }
    }>(
      `${nakamaUrl}/v2/account`,
      { headers: { Authorization: `Bearer ${nakamaToken}` } }
    )

    const nakamaUserId = accountRes.user?.id
    if (!nakamaUserId) {
      throw createError({ statusCode: 401, message: '获取用户信息失败，请重新登录' })
    }

    return {
      token: nakamaToken,
      userId: nakamaUserId,
      displayName: accountRes.user?.display_name || accountRes.user?.username || username,
      avatar: accountRes.user?.avatar_url || '',
    }
  } catch (err: any) {
    if (err.statusCode) throw err
    throw createError({ statusCode: 502, message: '获取账户信息失败，请稍后再试' })
  }
})

