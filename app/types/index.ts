// app/types/index.ts
export interface User {
  id: number
  name: string
  email: string
  role: 'admin' | 'manager' | 'user' | 'viewer'
  department: string
  avatar?: string
}

export interface Project {
  id: number
  code: string
  name: string
  description: string
  status: 'active' | 'completed' | 'on-hold'
  created_at: string
}

export interface Folder {
  id: number
  name: string
  parent_id: number | null
  project_id: number
  created_at: string
  children?: Folder[]
}

export interface DocumentType {
  id: number
  code: string
  name: string
}

export interface Document {
  id: number
  document_no: string
  company_doc_id?: string
  customer_doc_id?: string
  name: string
  file_size: number
  mime_type: string
  
  project_id: number
  project?: Project
  folder_id?: number
  folder?: Folder
  document_type_id: number
  document_type?: DocumentType
  
  classification: string
  restricted: boolean
  
  revision: string
  version: number
  
  issue_date?: string
  expired_date?: string
  
  tag_no?: string
  po_number?: string
  transmittal_no?: string
  
  workflow_status: 'draft' | 'pending' | 'approved' | 'rejected'
  
  uploaded_by: number
  uploader?: User
  created_at: string
  updated_at: string
}

export interface Comment {
  id: number
  document_id: number
  user_id: number
  user?: User
  comment: string
  created_at: string
}