/**
 * POST /api/auth/sms-code
 * 发送短信验证码（通过 Nakama /v2/sms/sendcode）
 * 用于注册/找回密码
 */
const NAKAMA_BASIC_AUTH = 'Basic QVE3RFNJT0ZCVVVaMUE2UkdPUEZKWUdaV0Q5UkdJOExPU00wWUZISlk1UUNHSlhGMk9ZU1g2TFdGTEdTMEJERDo='

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const phone = String(body?.phone ?? '').trim()
  const template = String(body?.template ?? 'register') // register | forget

  if (!/^1[3-9]\d{9}$/.test(phone)) {
    throw createError({ statusCode: 400, message: '请输入正确的11位手机号' })
  }

  const config = useRuntimeConfig()
  const nakamaUrl = config.nakamaUrl || 'https://ai-api7350.edu-by.com'

  try {
    const res = await $fetch<{ code: number; msg?: string }>(
      `${nakamaUrl}/v2/sms/sendcode`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: NAKAMA_BASIC_AUTH,
        },
        body: { phone, template },
      }
    )

    if (res.code !== 1) {
      throw createError({ statusCode: 400, message: res.msg || '发送失败，请稍后重试' })
    }

    return { success: true, message: '验证码已发送' }
  } catch (err: any) {
    if (err.statusCode) throw err
    throw createError({ statusCode: 502, message: '短信服务连接失败，请稍后再试' })
  }
})
