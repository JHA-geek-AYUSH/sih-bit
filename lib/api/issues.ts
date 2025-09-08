import { Issue } from "@/lib/mock-data"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api'

interface CreateIssueData {
  title: string
  description: string
  category: string
  status?: string
  reportedBy?: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  location: string
  images?: string[]  // Add support for uploaded file URLs
  detectedLocation?: any  // For location data with coordinates
  files?: any[]  // For file metadata
}

export const fetchIssues = async (): Promise<Issue[]> => {
  const response = await fetch(`${API_BASE_URL}/issues`, {
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',  // Include cookies for NextAuth
  })
  
  if (!response.ok) {
    throw new Error('Failed to fetch issues')
  }
  
  return response.json()
}

export const fetchIssueById = async (id: string): Promise<Issue> => {
  const response = await fetch(`${API_BASE_URL}/issues/${id}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  })
  
  if (!response.ok) {
    throw new Error('Failed to fetch issue')
  }
  
  return response.json()
}

export const createIssue = async (data: CreateIssueData): Promise<Issue> => {
  const response = await fetch(`${API_BASE_URL}/issues`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data)
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to create issue')
  }
  
  return response.json()
}

export const updateIssue = async (id: string, data: Partial<Issue>): Promise<Issue> => {
  const response = await fetch(`${API_BASE_URL}/issues/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data)
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to update issue')
  }
  
  return response.json()
}

export const deleteIssue = async (id: string): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/issues/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to delete issue')
  }
}
