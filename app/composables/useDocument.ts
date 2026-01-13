// composables/useDocument.ts
export const useDocument = () => {
  const { $api } = useNuxtApp()

  const uploadDocument = async (file: File, data: any) => {
    const formData = new FormData()
    formData.append('name', data.name)
    formData.append('file', file)

    return await $api('/documents', {
      method: 'POST',
      body: formData
    })
  }

  return { uploadDocument }
}
