<script setup lang="ts">
import { FileText, Upload, Download, Eye, MessageSquare, Clock, CheckCircle, FolderOpen } from 'lucide-vue-next'

definePageMeta({
  middleware: 'auth' // ✅ INI PENTING
})

const { user, fetchUser } = useAuth()
const { documents, fetchDocuments } = useDocument()

// Fetch user data saat mount
onMounted(async () => {
  await fetchUser()
  await fetchDocuments()
})

// Statistics
const stats = computed(() => [
  { label: 'My Documents', value: documents.value.length.toString(), icon: FileText, color: 'blue' },
  { label: 'Pending Review', value: documents.value.filter(d => d.workflow_status === 'pending').length.toString(), icon: Clock, color: 'yellow' },
  { label: 'Approved', value: documents.value.filter(d => d.workflow_status === 'approved').length.toString(), icon: CheckCircle, color: 'green' },
  { label: 'Comments', value: '12', icon: MessageSquare, color: 'purple' }
])

// Recent documents (latest 5)
const recentDocuments = computed(() => documents.value.slice(0, 5))

const getStatusColor = (status: string) => {
  switch (status) {
    case 'approved': return 'bg-green-100 text-green-800'
    case 'pending': return 'bg-yellow-100 text-yellow-800'
    case 'draft': return 'bg-gray-100 text-gray-800'
    case 'rejected': return 'bg-red-100 text-red-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

const getStatusLabel = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')
}

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const getTimeAgo = (date: string) => {
  const now = new Date()
  const past = new Date(date)
  const diff = now.getTime() - past.getTime()
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 60) return `${minutes} minutes ago`
  if (hours < 24) return `${hours} hours ago`
  return `${days} days ago`
}

const handlePreview = (doc: any) => {
  navigateTo(`/documents/${doc.id}`)
}

const handleDownload = (doc: any) => {
  // TODO: Implement download
  console.log('Download:', doc.name)
}

const handleComment = (doc: any) => {
  navigateTo(`/documents/${doc.id}#comments`)
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 py-6">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Welcome back, {{ user?.name }}!</h1>
            <p class="text-gray-600 mt-1">Manage your documents efficiently</p>
          </div>
          <NuxtLink 
            to="/dashboard/documents/upload"
            class="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition flex items-center gap-2 shadow-lg"
          >
            <Upload class="w-5 h-5" />
            Upload Document
          </NuxtLink>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 py-8">
      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div 
          v-for="(stat, index) in stats" 
          :key="index" 
          class="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-600 text-sm font-medium">{{ stat.label }}</p>
              <p class="text-3xl font-bold text-gray-900 mt-2">{{ stat.value }}</p>
            </div>
            <div :class="`p-3 rounded-lg bg-${stat.color}-100`">
              <component :is="stat.icon" :class="`w-6 h-6 text-${stat.color}-600`" />
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <NuxtLink
          to="/dashboard/documents/upload"
          class="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition group"
        >
          <div class="flex items-center gap-4">
            <div class="p-3 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition">
              <Upload class="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 class="font-semibold text-gray-900">Upload New</h3>
              <p class="text-sm text-gray-600">Add documents</p>
            </div>
          </div>
        </NuxtLink>

        <NuxtLink
          to="/dashboard/documents"
          class="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition group"
        >
          <div class="flex items-center gap-4">
            <div class="p-3 bg-green-100 rounded-lg group-hover:bg-green-200 transition">
              <FolderOpen class="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 class="font-semibold text-gray-900">Browse All</h3>
              <p class="text-sm text-gray-600">View all documents</p>
            </div>
          </div>
        </NuxtLink>

        <NuxtLink
          to="/dashboard/comments"
          class="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition group"
        >
          <div class="flex items-center gap-4">
            <div class="p-3 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition">
              <MessageSquare class="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 class="font-semibold text-gray-900">My Comments</h3>
              <p class="text-sm text-gray-600">View discussions</p>
            </div>
          </div>
        </NuxtLink>
      </div>

      <!-- Recent Documents -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100">
        <div class="p-6 border-b border-gray-100">
          <div class="flex justify-between items-center">
            <h2 class="text-xl font-bold text-gray-900">Recent Documents</h2>
            <NuxtLink 
              to="/documents"
              class="text-blue-600 hover:text-blue-700 font-medium text-sm"
            >
              View all →
            </NuxtLink>
          </div>
        </div>

        <div class="divide-y divide-gray-100">
          <div 
            v-for="doc in recentDocuments" 
            :key="doc.id" 
            class="p-6 hover:bg-gray-50 transition"
          >
            <div class="flex items-start justify-between">
              <div class="flex items-start gap-4 flex-1">
                <!-- Document Icon -->
                <div class="p-3 bg-blue-50 rounded-lg">
                  <FileText class="w-6 h-6 text-blue-600" />
                </div>

                <!-- Document Info -->
                <div class="flex-1 min-w-0">
                  <h3 class="font-semibold text-gray-900 mb-1 truncate">
                    {{ doc.name }}
                  </h3>
                  <div class="flex items-center gap-4 text-sm text-gray-600">
                    <span class="font-mono">{{ doc.document_no }}</span>
                    <span>•</span>
                    <span>{{ doc.mime_type.split('/')[1].toUpperCase() }}</span>
                    <span>•</span>
                    <span>{{ formatFileSize(doc.file_size) }}</span>
                    <span>•</span>
                    <span>{{ getTimeAgo(doc.updated_at) }}</span>
                  </div>
                  <div class="flex items-center gap-3 mt-3">
                    <span :class="`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(doc.workflow_status)}`">
                      {{ getStatusLabel(doc.workflow_status) }}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div class="flex items-center gap-2 ml-4">
                <button 
                  @click="handlePreview(doc)"
                  class="p-2 hover:bg-gray-100 rounded-lg transition" 
                  title="Preview"
                >
                  <Eye class="w-5 h-5 text-gray-600" />
                </button>
                <button 
                  @click="handleDownload(doc)"
                  class="p-2 hover:bg-gray-100 rounded-lg transition" 
                  title="Download"
                >
                  <Download class="w-5 h-5 text-gray-600" />
                </button>
                <button 
                  @click="handleComment(doc)"
                  class="p-2 hover:bg-gray-100 rounded-lg transition" 
                  title="Comment"
                >
                  <MessageSquare class="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </div>

          <div v-if="recentDocuments.length === 0" class="p-12 text-center">
            <FileText class="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p class="text-gray-600 mb-2">No documents yet</p>
            <NuxtLink to="/documents/upload" class="text-blue-600 hover:text-blue-700 font-medium">
              Upload your first document →
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 class="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
        <div class="space-y-4">
          <div class="flex gap-4">
            <div class="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
            <div class="flex-1">
              <p class="text-gray-900">
                <span class="font-semibold">You</span> uploaded <span class="font-medium">Project Specification Document</span>
              </p>
              <p class="text-sm text-gray-600">1 day ago</p>
            </div>
          </div>
          <div class="flex gap-4">
            <div class="flex-shrink-0 w-2 h-2 bg-green-500 rounded-full mt-2"></div>
            <div class="flex-1">
              <p class="text-gray-900">
                <span class="font-semibold">Jane Manager</span> approved <span class="font-medium">IOM MANUAL FOR FIRE WATER PUMP</span>
              </p>
              <p class="text-sm text-gray-600">2 days ago</p>
            </div>
          </div>
          <div class="flex gap-4">
            <div class="flex-shrink-0 w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
            <div class="flex-1">
              <p class="text-gray-900">
                <span class="font-semibold">Admin</span> commented on <span class="font-medium">SPARES LIST</span>
              </p>
              <p class="text-sm text-gray-600">3 days ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>