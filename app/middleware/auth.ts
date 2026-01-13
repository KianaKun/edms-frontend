export default defineNuxtRouteMiddleware((to) => {
  const token = useCookie('token')
  const user = useState('user')

  // ✅ TAMBAH: cegah redirect saat fetchUser masih jalan
  if (token.value && user.value === null) {
    return
  }

  if (to.path === '/') {
    return token.value
      ? navigateTo('/dashboard')
      : navigateTo('/login')
  }

  if (!token.value && to.path !== '/login') {
    return navigateTo('/login')
  }

  if (token.value && to.path === '/login') {
    return navigateTo('/dashboard')
  }
})
