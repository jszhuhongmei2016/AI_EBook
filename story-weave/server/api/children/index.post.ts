export default defineEventHandler(async (event) => {
  const userId = await verifyAuth(event)
  const db = getPrisma()

  // 最多 3 个孩子
  const count = await db.childProfile.count({ where: { userId } })
  if (count >= 3) {
    throw createError({ statusCode: 400, message: '最多可添加 3 个孩子档案' })
  }

  const body = await readBody(event)
  const nickname = String(body?.nickname ?? '').trim()
  if (!nickname) {
    throw createError({ statusCode: 400, message: '昵称不能为空' })
  }
  if (nickname.length > 20) {
    throw createError({ statusCode: 400, message: '昵称最长 20 个字符' })
  }

  const age = body?.age != null ? Number(body.age) : null
  if (age !== null && (isNaN(age) || age < 1 || age > 16)) {
    throw createError({ statusCode: 400, message: '年龄须在 1–16 岁之间' })
  }

  const gender = ['male', 'female', 'other'].includes(body?.gender)
    ? String(body.gender)
    : null

  const child = await db.childProfile.create({
    data: {
      userId,
      nickname,
      age,
      gender,
      photoKey: body?.photoKey ?? null,
      isPrivate: body?.isPrivate !== false,
      avatarDesc: body?.avatarDesc ? String(body.avatarDesc).slice(0, 200) : null,
      cartoonAvatarKey: body?.cartoonAvatarKey ?? null,
    },
  })

  return child
})
