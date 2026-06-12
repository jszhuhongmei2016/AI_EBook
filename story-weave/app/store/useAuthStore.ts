import { defineStore } from 'pinia'

interface AuthState {
  token: string
  userId: string
  displayName: string
  avatar: string
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    token: '',
    userId: '',
    displayName: '',
    avatar: '',
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
  },

  actions: {
    setAuth(token: string, userId: string, displayName: string, avatar = '') {
      this.token = token
      this.userId = userId
      this.displayName = displayName
      this.avatar = avatar
      if (import.meta.client) {
        localStorage.setItem('sw_token', token)
        localStorage.setItem('sw_user_id', userId)
        localStorage.setItem('sw_display_name', displayName)
      }
    },

    loadFromStorage() {
      if (!import.meta.client) return
      const token = localStorage.getItem('sw_token')
      const userId = localStorage.getItem('sw_user_id')
      const displayName = localStorage.getItem('sw_display_name') ?? ''
      if (token && userId) {
        this.token = token
        this.userId = userId
        this.displayName = displayName
      }
    },

    logout() {
      this.token = ''
      this.userId = ''
      this.displayName = ''
      this.avatar = ''
      if (import.meta.client) {
        localStorage.removeItem('sw_token')
        localStorage.removeItem('sw_user_id')
        localStorage.removeItem('sw_display_name')
      }
    },
  },
})
