// Supabase configuration
export const supabaseConfig = {
  url: process.env.SUPABASE_URL || 'https://your-project.supabase.co',
  anonKey: process.env.SUPABASE_ANON_KEY || 'your-anon-key',
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || 'your-service-role-key'
}

// Storage bucket names
export const storageBuckets = {
  photos: 'photo-booth-images',
  layouts: 'layout-templates', 
  configs: 'configuration-backups'
}

// General app configuration 
export const appConfig = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp'],
}

export default {
  supabase: supabaseConfig,
  storage: storageBuckets,
  app: appConfig
}