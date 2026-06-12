/**
 * new-API 请求工具
 * 参考现有项目的 NakamaUtils 模式
 */
export const useNewApi = () => {
  const config = useRuntimeConfig()
  const BASE = config.public.newApiBase || ''

  // 公开接口（无需 token）
  const basePost = async <T = unknown>(endpoint: string, data: unknown): Promise<T> => {
    return await $fetch<T>(`${BASE}${endpoint}`, {
      method: 'POST',
      body: data,
    })
  }

  // 需要 token 的 GET
  const apiGet = async <T = unknown>(token: string, endpoint: string): Promise<T> => {
    return await $fetch<T>(`${BASE}${endpoint}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  // 需要 token 的 POST
  const apiPost = async <T = unknown>(token: string, endpoint: string, data: unknown): Promise<T> => {
    return await $fetch<T>(`${BASE}${endpoint}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: data,
    })
  }

  return { basePost, apiGet, apiPost }
}
