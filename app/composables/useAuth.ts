// composables/useAuth.ts
import type { User } from '~/types'

export const useAuth = () => {
  const { $api } = useNuxtApp()
  const config = useRuntimeConfig()
  
  const user = useState<User | null>('user', () => null)
  const token = useCookie('token', {
    maxAge: 60 * 60 * 24 * 7, // 7 days
    sameSite: 'lax'
  })
  const loading = useState('auth-loading', () => false)

  const login = async (email: string, password: string) => {
    loading.value = true
    try {
      // Laravel Sanctum login
      const response = await $api<{ user: User; token: string }>('/login', {
        method: 'POST',
        body: { email, password }
      })
      
      user.value = response.user
      token.value = response.token
      
      return response.user
    } catch (error: any) {
      console.error('Login error:', error)
      throw new Error(error.data?.message || 'Login failed')
    } finally {
      loading.value = false
    }
  }

  const register = async (data: {
    name: string
    email: string
    password: string
    password_confirmation: string
    department?: string
    phone?: string
  }) => {
    loading.value = true
    try {
      const response = await $api<{ user: User; token: string }>('/register', {
        method: 'POST',
        body: data
      })
      
      user.value = response.user
      token.value = response.token
      
      return response.user
    } catch (error: any) {
      console.error('Register error:', error)
      throw new Error(error.data?.message || 'Registration failed')
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    try {
      await $api('/logout', { method: 'POST' })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      user.value = null
      token.value = null
      await navigateTo('/login')
    }
  }

  const fetchUser = async () => {
    if (!token.value) {
      user.value = null
      return null
    }

    loading.value = true
    try {
      const userData = await $api<User>('/me')
      user.value = userData
      return userData
    } catch (error) {
      console.error('Fetch user error:', error)
      user.value = null
      token.value = null
      if (process.client) {
        await navigateTo('/login')
      }
      return null
    } finally {
      loading.value = false
    }
  }

  // Auto-fetch user on app init
  const initialized = useState('auth-initialized', () => false)
  
  if (!initialized.value && token.value && !user.value) {
    fetchUser().then(() => {
      initialized.value = true
    })
  }

  return {
    user,
    token,
    loading,
    login,
    register,
    logout,
    fetchUser
  }
}