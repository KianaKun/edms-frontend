<!-- app/pages/documents/index.vue -->
<script setup lang="ts">
import { Search, Filter, Download, Eye, Edit, Trash2, FileText, Upload, ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-vue-next'

definePageMeta({
  middleware: 'auth'
})

const { documents, fetchDocuments, loading, deleteDocument } = useDocument()
const { projects } = useProject()
const router = useRouter()

// Fetch documents on mount
onMounted(() => {
  fetchDocuments()
})

// Filters
const searchQuery = ref('')
const selectedProject = ref('all')
const selectedStatus = ref('all')
const selectedType = ref('all')
const currentPage = ref(1)
const itemsPerPage = 10

// Filter options
const statuses = [
  { value: 'all', label: 'All Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'pending', label: 'Pending Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' }
]

const documentTypes = [
  { value: 'all', label: 'All Types' },
  { value: 'pdf', label: 'PDF' },
  { value: 'excel', label: 'Excel' },
  { value: 'word', label: 'Word' },
  { value: 'image', label: 'Image' }
]

// Computed filtered documents
const filteredDocuments = computed(() => {
  let result = documents.value

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(doc =>
      doc.name.toLowerCase().includes(query) ||
      doc.document_no.toLowerCase().includes(query) ||
      doc.company_doc_id?.toLowerCase().includes(query)
    )
  }

  // Project filter
  if (selectedProject.value !== 'all') {
    result = result.filter(doc => doc.project_id === parseInt(selectedProject.value))
  }

  // Status filter
  if (selectedStatus.value !== 'all') {
    result = result.filter(doc => doc.workflow_status === selectedStatus.value)
  }

  // Type filter
  if (selectedType.value !== 'all') {
    result = result.filter(doc => doc.mime_type.includes(selectedType.value))
  }

  return result
})

// Pagination
const totalPages = computed(() => Math.ceil(filteredDocuments.value.length / itemsPerPage))
const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage)
const paginatedDocuments = computed(() => {
  return filteredDocuments.value.slice(startIndex.value, startIndex.value + itemsPerPage)
})

// Helper functions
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
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

// Actions
const handlePreview = (doc: any) => {
  navigateTo(`/documents/${doc.id}`)
}

const handleDownload = (doc: any) => {
  // TODO: Implement actual download
  console.log('Download:', doc.name)
  alert(`Downloading: ${doc.name}`)
}

const handleEdit = (doc: any) => {
  navigateTo(`/documents/${doc.id}/edit`)
}

const handleDelete = async (doc: any) => {
  if (confirm(`Are you sure you want to delete "${doc.name}"?`)) {
    try {
      await deleteDocument(doc.id)
      alert('Document deleted successfully')
    } catch (error) {
      alert('Failed to delete document')
    }
  }
}

const clearFilters = () => {
  searchQuery.value = ''
  selectedProject.value = 'all'
  selectedStatus.value = 'all'
  selectedType.value = 'all'
  currentPage.value = 1
}

const handleCancel = () => {
  router.push('/dashboard/')
}

const hasActiveFilters = computed(() => {
  return searchQuery.value || selectedProject.value !== 'all' || selectedStatus.value !== 'all' || selectedType.value !== 'all'
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 py-6">
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-4">
              <button @click="handleCancel" class="p-2 hover:bg-gray-100 rounded-lg transition">
                <ArrowLeft class="w-5 h-5" />
              </button>
            <div>
              <h1 class="text-2xl font-bold text-gray-900">Documents</h1>
              <p class="text-gray-600 mt-1">Manage and organize your documents</p>
            </div>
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
      <!-- Filters Bar -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <!-- Search -->
          <div class="md:col-span-2">
            <div class="relative">
              <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search documents..."
                class="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <!-- Project Filter -->
          <div>
            <select
              v-model="selectedProject"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="all">All Projects</option>
              <option v-for="project in projects" :key="project.id" :value="project.id">
                {{ project.name }}
              </option>
            </select>
          </div>

          <!-- Status Filter -->
          <div>
            <select
              v-model="selectedStatus"
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option v-for="status in statuses" :key="status.value" :value="status.value">
                {{ status.label }}
              </option>
            </select>
          </div>
        </div>

        <!-- Active Filters Summary -->
        <div v-if="hasActiveFilters" class="mt-4 flex items-center gap-2 text-sm text-gray-600">
          <Filter class="w-4 h-4" />
          <span>Showing {{ filteredDocuments.length }} of {{ documents.length }} documents</span>
          <button
            @click="clearFilters"
            class="text-blue-600 hover:text-blue-700 font-medium ml-2"
          >
            Clear filters
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
        <div class="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
        <p class="text-gray-600 mt-4">Loading documents...</p>
      </div>

      <!-- Documents Table -->
      <div v-else class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 border-b border-gray-200">
              <tr>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Document
                </th>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company Doc ID
                </th>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project
                </th>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Size
                </th>
                <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Uploaded
                </th>
                <th class="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="doc in paginatedDocuments" :key="doc.id" class="hover:bg-gray-50 transition">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="flex-shrink-0 w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                      <FileText class="w-5 h-5 text-blue-600" />
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2">
                        <p class="text-sm font-medium text-gray-900 truncate">
                          {{ doc.name }}
                        </p>
                        <span v-if="doc.restricted" class="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded">
                          Restricted
                        </span>
                      </div>
                      <p class="text-xs text-gray-500 font-mono mt-0.5">{{ doc.document_no }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <p class="text-sm text-gray-900 font-mono">{{ doc.company_doc_id || '-' }}</p>
                </td>
                <td class="px-6 py-4">
                  <p class="text-sm text-gray-600">{{ doc.project?.name || '-' }}</p>
                </td>
                <td class="px-6 py-4">
                  <span :class="`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(doc.workflow_status)}`">
                    {{ getStatusLabel(doc.workflow_status) }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <p class="text-sm text-gray-600">{{ formatFileSize(doc.file_size) }}</p>
                </td>
                <td class="px-6 py-4">
                  <div>
                    <p class="text-sm text-gray-900">{{ doc.uploader?.name || 'Unknown' }}</p>
                    <p class="text-xs text-gray-500">{{ formatDate(doc.created_at) }}</p>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      @click="handlePreview(doc)"
                      class="p-2 hover:bg-gray-100 rounded-lg transition"
                      title="Preview"
                    >
                      <Eye class="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                      @click="handleDownload(doc)"
                      class="p-2 hover:bg-gray-100 rounded-lg transition"
                      title="Download"
                    >
                      <Download class="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                      @click="handleEdit(doc)"
                      class="p-2 hover:bg-gray-100 rounded-lg transition"
                      title="Edit"
                    >
                      <Edit class="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                      @click="handleDelete(doc)"
                      class="p-2 hover:bg-red-100 rounded-lg transition"
                      title="Delete"
                    >
                      <Trash2 class="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty State -->
        <div v-if="paginatedDocuments.length === 0" class="text-center py-12">
          <FileText class="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 class="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
          <p class="text-gray-600 mb-4">Try adjusting your search or filters</p>
          <button @click="clearFilters" class="text-blue-600 hover:text-blue-700 font-medium">
            Clear all filters
          </button>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div class="text-sm text-gray-600">
            Showing {{ startIndex + 1 }} to {{ Math.min(startIndex + itemsPerPage, filteredDocuments.length) }} of {{ filteredDocuments.length }} results
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="currentPage = Math.max(1, currentPage - 1)"
              :disabled="currentPage === 1"
              class="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft class="w-5 h-5" />
            </button>
            <div class="flex gap-1">
              <button
                v-for="page in totalPages"
                :key="page"
                @click="currentPage = page"
                :class="`px-4 py-2 rounded-lg font-medium transition ${
                  currentPage === page
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`"
              >
                {{ page }}
              </button>
            </div>
            <button
              @click="currentPage = Math.min(totalPages, currentPage + 1)"
              :disabled="currentPage === totalPages"
              class="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ChevronRight class="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>