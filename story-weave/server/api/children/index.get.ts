export default defineEventHandler(async (event) => {
  const userId = await verifyAuth(event)
  const db = getPrisma()

  const children = await db.childProfile.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      nickname: true,
      age: true,
      gender: true,
      photoKey: true,
      cartoonAvatarKey: true,
      isPrivate: true,
      createdAt: true,
    },
  })

  return children
})
