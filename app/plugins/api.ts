// plugins/api.ts
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const token = useCookie('token', {
    maxAge: 60 * 60 * 24 * 7, // 7 days
    sameSite: 'lax'
  })
  
  const api = $fetch.create({
    baseURL: config.public.apiBase,
    
  async onRequest({ options }) {
    options.headers = {
      ...options.headers,
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    }

    if (token.value) {
      options.headers.Authorization = `Bearer ${token.value}`
    }
  },
    
    async onResponseError({ response }) {
      // Handle 401 Unauthorized
      if (response.status === 401) {
        token.value = null
        if (process.client) {
          await navigateTo('/login')
        }
      }
      
      // Handle 403 Forbidden
      if (response.status === 403) {
        console.error('Access forbidden')
      }
      
      // Handle 500 Server Error
      if (response.status === 500) {
        console.error('Server error:', response._data)
      }
    }
  })

  return {
    provide: {
      api
    }
  }
})