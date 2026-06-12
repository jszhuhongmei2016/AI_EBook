export interface ChildProfile {
  id: string
  nickname: string
  age: number | null
  gender: string | null   // 'male' | 'female' | 'other' | null
  photoKey: string | null
  cartoonAvatarKey: string | null  // 由外貌描述生成的卡通头像，绝不含真实人脸
  avatarDesc: string | null        // 外貌描述，如"黑色短发，大眼睛，白皮肤"
  isPrivate: boolean
  createdAt: string
}

export interface ChildInput {
  nickname: string
  age?: number | null
  gender?: string | null
  photoKey?: string | null
  cartoonAvatarKey?: string | null
  avatarDesc?: string | null
  isPrivate?: boolean
}

export const useChildren = () => {
  const authStore = useAuthStore()

  function authHeaders() {
    return { Authorization: `Bearer ${authStore.token}` }
  }

  /** 获取当前用户的孩子列表 */
  const fetchAll = () =>
    $fetch<ChildProfile[]>('/api/children', { headers: authHeaders() })

  /** 新建孩子档案 */
  const create = (data: ChildInput) =>
    $fetch<ChildProfile>('/api/children', {
      method: 'POST',
      headers: authHeaders(),
      body: data,
    })

  /** 更新孩子档案 */
  const update = (id: string, data: Partial<ChildInput>) =>
    $fetch<ChildProfile>(`/api/children/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: data,
    })

  /** 删除孩子档案 */
  const remove = (id: string) =>
    $fetch(`/api/children/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    })

  /**
   * 上传照片，返回 photoKey
   * img.src 不能携带 Authorization 头，所以通过 $fetch + Blob URL 来显示照片
   */
  const uploadPhoto = async (file: File): Promise<string> => {
    const fd = new FormData()
    fd.append('file', file)
    const res = await $fetch<{ photoKey: string }>('/api/children/photo/upload', {
      method: 'POST',
      headers: authHeaders(),
      body: fd,
    })
    return res.photoKey
  }

  /**
   * 获取孩子照片 Blob URL（用于 <img :src="...">）
   * 调用方负责在组件卸载时 URL.revokeObjectURL()
   */
  const fetchPhotoUrl = async (childId: string): Promise<string> => {
    const blob = await $fetch<Blob>(`/api/children/photo/${childId}`, {
      headers: authHeaders(),
      responseType: 'blob',
    })
    return URL.createObjectURL(blob)
  }

  /** 根据年龄/性别自动生成二次元奇幻头像，返回 { key, previewPath } */
  const generateCartoonAvatar = (childId: string | undefined, nickname: string, age: number | null, gender: string | null) =>
    $fetch<{ key: string; previewPath: string }>('/api/photo/cartoonify', {
      method: 'POST',
      headers: authHeaders(),
      body: { childId, nickname, age, gender },
    })

  return { fetchAll, create, update, remove, uploadPhoto, fetchPhotoUrl, generateCartoonAvatar }
}
