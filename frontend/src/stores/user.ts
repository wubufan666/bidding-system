import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

interface UserInfo {
  id: string
  username: string
  email: string
  phone: string
  realName: string
  role: {
    id: string
    name: string
    code: string
  } | null
}

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('bidding-token') || '')
  const userInfo = ref<UserInfo | null>(
    JSON.parse(localStorage.getItem('bidding-user') || 'null')
  )

  const isLoggedIn = computed(() => !!token.value)
  const username = computed(() => userInfo.value?.username || '')
  const roleName = computed(() => userInfo.value?.role?.name || '')

  function setToken(newToken: string) {
    token.value = newToken
    localStorage.setItem('bidding-token', newToken)
  }

  function setUserInfo(info: UserInfo) {
    userInfo.value = info
    localStorage.setItem('bidding-user', JSON.stringify(info))
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('bidding-token')
    localStorage.removeItem('bidding-user')
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    username,
    roleName,
    setToken,
    setUserInfo,
    logout
  }
})
