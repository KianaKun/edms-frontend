import type { User,Project,Folder } from "~/types"

// app/composables/useMockData.ts
export const useMockData = () => {
  const users: User[] = [
    {
      id: 1,
      name: 'John Admin',
      email: 'admin@example.com',
      role: 'admin',
      department: 'IT'
    },
    {
      id: 2,
      name: 'Jane Manager',
      email: 'manager@example.com',
      role: 'manager',
      department: 'Engineering'
    }
  ]

  const projects: Project[] = [
    {
      id: 1,
      code: 'F445',
      name: 'FLNG Project 445',
      description: 'Floating LNG Project',
      status: 'active',
      created_at: '2025-01-01'
    },
    {
      id: 2,
      code: 'WISON',
      name: 'Wison New Energies',
      description: 'New Energy Project',
      status: 'active',
      created_at: '2025-01-10'
    }
  ]

  const documentTypes: DocumentType[] = [
    { id: 1, code: 'ENG', name: 'Engineering Document' },
    { id: 2, code: 'PO', name: 'Purchase Order' },
    { id: 3, code: 'IOM', name: 'Installation & Operation Manual' },
    { id: 4, code: 'DWG', name: 'Drawing' }
  ]

  const folders: Folder[] = [
    {
      id: 1,
      name: 'Engineering Documents',
      parent_id: null,
      project_id: 1,
      created_at: '2025-01-05'
    },
    {
      id: 2,
      name: 'Procurement',
      parent_id: null,
      project_id: 1,
      created_at: '2025-01-05'
    },
    {
      id: 3,
      name: 'Mechanical',
      parent_id: 1,
      project_id: 1,
      created_at: '2025-01-06'
    }
  ]

  const documents: Document[] = [
    {
      id: 1,
      document_no: 'F445-DOC-00001',
      company_doc_id: '3094H10MPVFA048',
      customer_doc_id: '3094H10MPVFA048',
      name: 'IOM MANUAL FOR FIRE WATER PUMP PACKAGE',
      file_size: 2457600,
      mime_type: 'application/pdf',
      project_id: 1,
      folder_id: 1,
      document_type_id: 3,
      classification: 'Restricted',
      restricted: true,
      revision: 'A',
      version: 1,
      issue_date: '2025-01-10',
      tag_no: '2C1654',
      po_number: 'F445-02-0103-M-258',
      workflow_status: 'approved',
      uploaded_by: 1,
      created_at: '2025-01-10T10:30:00',
      updated_at: '2025-01-10T10:30:00'
    },
    {
      id: 2,
      document_no: 'F445-DOC-00002',
      company_doc_id: '3094HHDNEZMJ010',
      name: 'RECOMMENDED START-UP AND COMMISSIONING SPARES LIST',
      file_size: 1847600,
      mime_type: 'application/vnd.ms-excel',
      project_id: 1,
      folder_id: 2,
      document_type_id: 1,
      classification: 'Public',
      restricted: false,
      revision: 'B',
      version: 2,
      issue_date: '2025-12-23',
      transmittal_no: 'F445-MJ-WBK-TRANSMITTAL-000077',
      workflow_status: 'pending',
      uploaded_by: 2,
      created_at: '2025-12-23T14:20:00',
      updated_at: '2025-12-23T14:20:00'
    },
    {
      id: 3,
      document_no: 'F445-DOC-00003',
      name: 'Project Specification Document',
      file_size: 3200000,
      mime_type: 'application/pdf',
      project_id: 1,
      folder_id: 1,
      document_type_id: 1,
      classification: 'Confidential',
      restricted: true,
      revision: '1.0',
      version: 1,
      issue_date: '2025-01-12',
      workflow_status: 'draft',
      uploaded_by: 1,
      created_at: '2025-01-12T09:15:00',
      updated_at: '2025-01-12T09:15:00'
    }
  ]

  const comments: Comment[] = [
    {
      id: 1,
      document_id: 2,
      user_id: 1,
      comment: 'Please provide accurate Drawing No. by deleting such and updating the tags and quote parts provided.',
      created_at: '2025-12-24T10:00:00'
    },
    {
      id: 2,
      document_id: 2,
      user_id: 2,
      comment: 'The technical details are dimensionally small (not visible). Each of the spare parts listed one one line and is not using tabulated/the line by line table format.',
      created_at: '2025-12-25T14:30:00'
    }
  ]

  return {
    users,
    projects,
    documentTypes,
    folders,
    documents,
    comments
  }
}