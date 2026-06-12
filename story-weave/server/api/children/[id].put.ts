export default defineEventHandler(async (event) => {
  const userId = await verifyAuth(event)
  const id = getRouterParam(event, 'id') ?? ''
  const db = getPrisma()

  const child = await db.childProfile.findUnique({ where: { id } })
  if (!child || child.userId !== userId) {
    throw createError({ statusCode: 404, message: '档案不存在' })
  }

  const body = await readBody(event)
  const updates: Record<string, unknown> = {}

  if (body?.nickname !== undefined) {
    const nickname = String(body.nickname).trim()
    if (!nickname) throw createError({ statusCode: 400, message: '昵称不能为空' })
    if (nickname.length > 20) throw createError({ statusCode: 400, message: '昵称最长 20 个字符' })
    updates.nickname = nickname
  }

  if (body?.age !== undefined) {
    const age = body.age === null ? null : Number(body.age)
    if (age !== null && (isNaN(age) || age < 1 || age > 16)) {
      throw createError({ statusCode: 400, message: '年龄须在 1–16 岁之间' })
    }
    updates.age = age
  }

  if (body?.gender !== undefined) {
    updates.gender = ['male', 'female', 'other'].includes(body.gender)
      ? String(body.gender)
      : null
  }

  if (body?.photoKey !== undefined) updates.photoKey = body.photoKey || null
  if (body?.isPrivate !== undefined) updates.isPrivate = Boolean(body.isPrivate)
  if (body?.avatarDesc !== undefined) updates.avatarDesc = body.avatarDesc ? String(body.avatarDesc).slice(0, 200) : null
  if (body?.cartoonAvatarKey !== undefined) updates.cartoonAvatarKey = body.cartoonAvatarKey || null

  const updated = await db.childProfile.update({ where: { id }, data: updates })
  return updated
})
