import { createClient } from '@supabase/supabase-js'
import config from '../config'

// Create Supabase client
export const supabase = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey, // Use service role for backend operations
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

// Database types
export interface PhotoRecord {
  id: string
  filename: string
  original_name: string
  file_path: string
  file_size: number
  mime_type: string
  layout_id?: string
  session_id?: string
  created_at: string
  metadata?: Record<string, any>
}

export interface ConfigRecord {
  id: string
  config_data: Record<string, any>
  version: number
  created_at: string
  created_by: string
  is_active: boolean
}

export interface SessionRecord {
  id: string
  session_token: string
  photos: string[] // array of photo IDs
  layout_id?: string
  total_amount?: number
  payment_status?: 'pending' | 'completed' | 'failed'
  created_at: string
  completed_at?: string
}

// Helper function to check Supabase connection
export const testConnection = async (): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('photos')
      .select('count')
      .limit(1)
    
    return !error
  } catch (error) {
    console.error('Supabase connection test failed:', error)
    return false
  }
}

export default supabase