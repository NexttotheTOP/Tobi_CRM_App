/**
 * Database types for the CRM application.
 * These types mirror the Supabase database schema.
 */

export interface Client {
  id: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  postal_code: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Document {
  id: string
  client_id: string
  type: 'invoice' | 'quote' | 'photo'
  file_name: string
  file_path: string
  uploaded_at: string
}

// Form types for creating/updating clients
export interface ClientFormData {
  name: string
  email: string
  phone: string
  address: string
  city: string
  postal_code: string
  notes: string
}
