/**
 * POST /api/auth/register
 * 注册流程：调用 Nakama /v2/register/mobile (create:true)
 * 同时在 Nakama 侧创建 new-api 账户并赠送初始 token
 *
 * 请求体：{ phone, smsCode, password, username? }
 */
const NAKAMA_BASIC_AUTH = 'Basic QVE3RFNJT0ZCVVVaMUE2UkdPUEZKWUdaV0Q5UkdJOExPU00wWUZISlk1UUNHSlhGMk9ZU1g2TFdGTEdTMEJERDo='

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const phone    = String(body?.phone    ?? '').trim()
  const smsCode  = String(body?.smsCode  ?? '').trim()
  const password = String(body?.password ?? '')
  const username = String(body?.username ?? '').trim()

  if (!/^1[3-9]\d{9}$/.test(phone)) {
    throw createError({ statusCode: 400, message: '请输入正确的11位手机号' })
  }
  if (!smsCode) {
    throw createError({ statusCode: 400, message: '请输入短信验证码' })
  }
  if (password.length < 6) {
    throw createError({ statusCode: 400, message: '密码长度至少 6 位' })
  }
  if (username && !/^[a-zA-Z0-9]{6,32}$/.test(username)) {
    throw createError({ statusCode: 400, message: '账号须为 6-32 位字母和数字' })
  }

  const config = useRuntimeConfig()
  const nakamaUrl = config.nakamaUrl || 'https://ai-api7350.edu-by.com'

  try {
    const res = await $fetch<{ code: number; data?: string; msg?: string }>(
      `${nakamaUrl}/v2/register/mobile`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: NAKAMA_BASIC_AUTH,
        },
        body: {
          account: {
            id: phone,
            vars: { verifyCode: smsCode, mobile: phone, password },
          },
          create: true,
          username: username || undefined,
        },
      }
    )

    if (res.code !== 1) {
      throw createError({ statusCode: 400, message: res.msg || '注册失败，手机号可能已被注册' })
    }

    return { success: true }
  } catch (err: any) {
    if (err.statusCode) throw err
    throw createError({ statusCode: 502, message: '认证服务连接失败，请稍后再试' })
  }
})

