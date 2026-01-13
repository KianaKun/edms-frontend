<script setup lang="ts">
const { user, logout } = useAuth()
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <NuxtLink to="/dashboard" class="text-xl font-bold text-blue-600">
          EDMS
        </NuxtLink>
        
        <nav v-if="user" class="flex items-center gap-6">
          <NuxtLink to="/documents" class="hover:text-blue-600">
            Documents
          </NuxtLink>
          <NuxtLink to="/folders" class="hover:text-blue-600">
            Folders
          </NuxtLink>
          
          <div class="flex items-center gap-3 border-l pl-6">
            <span class="text-sm">{{ user.name }}</span>
            <button @click="logout" class="text-sm text-red-600 hover:text-red-700">
              Logout
            </button>
          </div>
        </nav>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 py-8">
      <slot />
    </main>
  </div>
</template>