<!-- pages/index.vue -->
<script setup>
// Redirect ke login jika belum auth, ke dashboard jika sudah
const { user } = useAuth()

if (process.client) {
  if (user.value) {
    navigateTo('/dashboard')
  } else {
    navigateTo('/login')
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center">
    <div class="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
  </div>
</template>