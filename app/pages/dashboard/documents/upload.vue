<!-- app/pages/documents/upload.vue -->
<script setup lang="ts">
import { Upload, X, File, CheckCircle, AlertCircle, Loader, ArrowLeft } from 'lucide-vue-next'

definePageMeta({
  middleware: 'auth'
})

const { uploadDocument } = useDocument()
const { projects } = useProject()
const { documentTypes, folders } = useMockData()

const router = useRouter()
const fileInputRef = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const uploading = ref(false)
const uploadProgress = ref(0)
const uploadSuccess = ref(false)
const error = ref('')

// Form data
const formData = reactive({
  name: '',
  projectId: '',
  folderId: '',
  documentTypeId: '',
  classification: 'Public',
  restricted: false,
  companyDocId: '',
  customerDocId: '',
  tagNo: '',
  poNumber: '',
  issueDate: '',
  description: ''
})

const classifications = [
  { value: 'Public', label: 'Public' },
  { value: 'Confidential', label: 'Confidential' },
  { value: 'Restricted', label: 'Restricted' }
]

// Filtered folders based on selected project
const filteredFolders = computed(() => {
  if (!formData.projectId) return []
  return folders.filter((f: any) => f.project_id === parseInt(formData.projectId))
})

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (file) {
    // Validate file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      error.value = 'File size must be less than 50MB'
      return
    }
    
    selectedFile.value = file
    error.value = ''
    
    // Auto-fill name if empty
    if (!formData.name) {
      formData.name = file.name.replace(/\.[^/.]+$/, '') // Remove extension
    }
  }
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  const file = e.dataTransfer?.files[0]
  if (file && fileInputRef.value) {
    const dataTransfer = new DataTransfer()
    dataTransfer.items.add(file)
    fileInputRef.value.files = dataTransfer.files
    handleFileSelect({ target: fileInputRef.value } as any)
  }
}

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
}

const removeFile = () => {
  selectedFile.value = null
  error.value = ''
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const handleSubmit = async () => {
  if (!selectedFile.value) {
    error.value = 'Please select a file to upload'
    return
  }

  if (!formData.projectId) {
    error.value = 'Please select a project'
    return
  }

  uploading.value = true
  error.value = ''
  uploadProgress.value = 0

  // Simulate upload progress
  const interval = setInterval(() => {
    if (uploadProgress.value < 90) {
      uploadProgress.value += 10
    }
  }, 200)

  try {
    await uploadDocument(selectedFile.value, {
      name: formData.name,
      project_id: parseInt(formData.projectId),
      folder_id: formData.folderId ? parseInt(formData.folderId) : undefined,
      document_type_id: formData.documentTypeId ? parseInt(formData.documentTypeId) : undefined,
      classification: formData.classification,
      restricted: formData.restricted,
      company_doc_id: formData.companyDocId || undefined,
      customer_doc_id: formData.customerDocId || undefined,
      tag_no: formData.tagNo || undefined,
      po_number: formData.poNumber || undefined,
      issue_date: formData.issueDate || undefined
    })
    
    clearInterval(interval)
    uploadProgress.value = 100
    uploadSuccess.value = true
    
    // Navigate back after success
    setTimeout(() => {
      router.push('/documents')
    }, 2000)
  } catch (err: any) {
    clearInterval(interval)
    error.value = err.message || 'Upload failed. Please try again.'
    uploadProgress.value = 0
  } finally {
    uploading.value = false
  }
}

const handleCancel = () => {
  router.push('/dashboard/documents')
}

const handleUploadAnother = () => {
  uploadSuccess.value = false
  selectedFile.value = null
  Object.assign(formData, {
    name: '',
    projectId: '',
    folderId: '',
    documentTypeId: '',
    classification: 'Public',
    restricted: false,
    companyDocId: '',
    customerDocId: '',
    tagNo: '',
    poNumber: '',
    issueDate: '',
    description: ''
  })
  uploadProgress.value = 0
  error.value = ''
}
</script>

<template>
  <!-- Success Screen -->
  <div v-if="uploadSuccess" class="min-h-screen bg-gray-50 flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl shadow-xl p-12 text-center max-w-md w-full">
      <div class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle class="w-10 h-10 text-green-600" />
      </div>
      <h2 class="text-2xl font-bold text-gray-900 mb-2">Upload Successful!</h2>
      <p class="text-gray-600 mb-6">Your document has been uploaded successfully</p>
      <div class="space-y-3">
        <NuxtLink
          to="/documents"
          class="block w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
        >
          View Documents
        </NuxtLink>
        <button
          @click="handleUploadAnother"
          class="w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200 transition"
        >
          Upload Another
        </button>
      </div>
    </div>
  </div>

  <!-- Upload Form -->
  <div v-else class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white shadow">
      <div class="max-w-4xl mx-auto px-4 py-6">
        <div class="flex items-center gap-4">
          <button @click="handleCancel" class="p-2 hover:bg-gray-100 rounded-lg transition">
            <ArrowLeft class="w-5 h-5" />
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Upload Document</h1>
            <p class="text-gray-600 mt-1">Add a new document to the system</p>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-4xl mx-auto px-4 py-8">
      <div class="space-y-6">
        <!-- File Upload Area -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">File Upload</h2>
          
          <div v-if="!selectedFile">
            <div
              @drop="handleDrop"
              @dragover="handleDragOver"
              @click="fileInputRef?.click()"
              class="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-blue-400 transition cursor-pointer"
            >
              <Upload class="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p class="text-lg font-medium text-gray-900 mb-2">
                Drop your file here, or <span class="text-blue-600">browse</span>
              </p>
              <p class="text-sm text-gray-500">
                Supports: PDF, DOCX, XLSX, Images (Max 100MB)
              </p>
              <input
                ref="fileInputRef"
                type="file"
                @change="handleFileSelect"
                class="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
              />
            </div>
          </div>
          
          <div v-else class="border border-gray-200 rounded-xl p-4 flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <File class="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p class="font-medium text-gray-900">{{ selectedFile.name }}</p>
                <p class="text-sm text-gray-500">{{ formatFileSize(selectedFile.size) }}</p>
              </div>
            </div>
            <button
              type="button"
              @click="removeFile"
              class="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <X class="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <!-- Document Information -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Document Information</h2>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Document Name -->
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Document Name <span class="text-red-500">*</span>
              </label>
              <input
                v-model="formData.name"
                type="text"
                required
                placeholder="Enter document name"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <!-- Project -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Project <span class="text-red-500">*</span>
              </label>
              <select
                v-model="formData.projectId"
                required
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="">Select Project</option>
                <option v-for="project in projects" :key="project.id" :value="project.id">
                  {{ project.name }}
                </option>
              </select>
            </div>

            <!-- Folder -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Folder
              </label>
              <select
                v-model="formData.folderId"
                :disabled="!formData.projectId"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-50"
              >
                <option value="">No Folder</option>
                <option v-for="folder in filteredFolders" :key="folder.id" :value="folder.id">
                  {{ folder.name }}
                </option>
              </select>
            </div>

            <!-- Document Type -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Document Type
              </label>
              <select
                v-model="formData.documentTypeId"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="">Select Type</option>
                <option v-for="type in documentTypes" :key="type.id" :value="type.id">
                  {{ type.name }}
                </option>
              </select>
            </div>

            <!-- Classification -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Classification
              </label>
              <select
                v-model="formData.classification"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option v-for="cls in classifications" :key="cls.value" :value="cls.value">
                  {{ cls.label }}
                </option>
              </select>
            </div>

            <!-- Company Doc ID -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Company Document ID
              </label>
              <input
                v-model="formData.companyDocId"
                type="text"
                placeholder="e.g., 3094H10MPVFA048"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <!-- Customer Doc ID -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Customer Document ID
              </label>
              <input
                v-model="formData.customerDocId"
                type="text"
                placeholder="Optional"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <!-- Tag No -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Tag Number
              </label>
              <input
                v-model="formData.tagNo"
                type="text"
                placeholder="e.g., 2C1654"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <!-- PO Number -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                PO Number
              </label>
              <input
                v-model="formData.poNumber"
                type="text"
                placeholder="Purchase Order Number"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <!-- Issue Date -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Issue Date
              </label>
              <input
                v-model="formData.issueDate"
                type="date"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <!-- Restricted Checkbox -->
            <div class="md:col-span-2 flex items-center gap-2">
              <input
                v-model="formData.restricted"
                type="checkbox"
                id="restricted"
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label for="restricted" class="text-sm font-medium text-gray-700">
                Mark as Restricted Document
              </label>
            </div>

            <!-- Description -->
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                v-model="formData.description"
                rows="3"
                placeholder="Add any additional notes or description"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
              />
            </div>
          </div>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle class="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p class="text-sm text-red-700">{{ error }}</p>
        </div>

        <!-- Upload Progress -->
        <div v-if="uploading" class="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div class="flex items-center gap-3 mb-2">
            <Loader class="w-5 h-5 text-blue-600 animate-spin" />
            <p class="text-sm font-medium text-blue-900">Uploading document...</p>
          </div>
          <div class="w-full bg-blue-200 rounded-full h-2">
            <div
              class="bg-blue-600 h-2 rounded-full transition-all duration-300"
              :style="{ width: `${uploadProgress}%` }"
            />
          </div>
          <p class="text-xs text-blue-700 mt-1">{{ uploadProgress }}%</p>
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-4">
          <button
            type="button"
            @click="handleCancel"
            :disabled="uploading"
            class="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            @click="handleSubmit"
            :disabled="uploading || !selectedFile"
            class="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {{ uploading ? 'Uploading...' : 'Upload Document' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>