export default defineEventHandler(async (event) => {
  const userId = await verifyAuth(event)
  const id = getRouterParam(event, 'id') ?? ''
  const db = getPrisma()

  const child = await db.childProfile.findUnique({ where: { id } })
  if (!child || child.userId !== userId) {
    throw createError({ statusCode: 404, message: '档案不存在' })
  }

  await db.childProfile.delete({ where: { id } })
  return { success: true }
})
