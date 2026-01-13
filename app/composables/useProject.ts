// composables/useProject.ts
import type { Project } from '~/types'

export const useProject = () => {
  const { $api } = useNuxtApp()
  
  const projects = useState<Project[]>('projects', () => [])
  const loading = useState('projects-loading', () => false)
  const error = useState<string | null>('projects-error', () => null)

  const fetchProjects = async () => {
    loading.value = true
    error.value = null
    
    try {
      projects.value = await $api<Project[]>('/projects')
      return projects.value
    } catch (err: any) {
      console.error('Fetch projects error:', err)
      error.value = err.data?.message || 'Failed to fetch projects'
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchProject = async (id: number) => {
    loading.value = true
    error.value = null
    
    try {
      const project = await $api<Project>(`/projects/${id}`)
      return project
    } catch (err: any) {
      console.error('Fetch project error:', err)
      error.value = err.data?.message || 'Failed to fetch project'
      throw err
    } finally {
      loading.value = false
    }
  }

  const createProject = async (data: Partial<Project>) => {
    loading.value = true
    error.value = null
    
    try {
      const project = await $api<Project>('/projects', {
        method: 'POST',
        body: data
      })
      
      projects.value.push(project)
      return project
    } catch (err: any) {
      console.error('Create project error:', err)
      error.value = err.data?.message || 'Failed to create project'
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateProject = async (id: number, data: Partial<Project>) => {
    loading.value = true
    error.value = null
    
    try {
      const project = await $api<Project>(`/projects/${id}`, {
        method: 'PUT',
        body: data
      })
      
      const index = projects.value.findIndex(p => p.id === id)
      if (index !== -1) {
        projects.value[index] = project
      }
      
      return project
    } catch (err: any) {
      console.error('Update project error:', err)
      error.value = err.data?.message || 'Failed to update project'
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteProject = async (id: number) => {
    loading.value = true
    error.value = null
    
    try {
      await $api(`/projects/${id}`, { 
        method: 'DELETE' 
      })
      
      projects.value = projects.value.filter(p => p.id !== id)
    } catch (err: any) {
      console.error('Delete project error:', err)
      error.value = err.data?.message || 'Failed to delete project'
      throw err
    } finally {
      loading.value = false
    }
  }

  // Auto-fetch projects if not loaded
  if (projects.value.length === 0 && !loading.value) {
    fetchProjects()
  }

  return {
    projects,
    loading,
    error,
    fetchProjects,
    fetchProject,
    createProject,
    updateProject,
    deleteProject
  }
}