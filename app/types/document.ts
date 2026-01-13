export interface Document {
  id: number
  name: string
  file_path: string
  file_size: number
  mime_type: string
  folder_id: number | null
  uploaded_by: number
  created_at: string
  updated_at: string
  tags?: string[]
  version?: number
}

export interface Folder {
  id: number
  name: string
  parent_id: number | null
  created_by: number
  created_at: string
  updated_at: string
  children?: Folder[]
}