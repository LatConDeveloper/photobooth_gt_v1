import 'dotenv/config'
import { serve } from '@hono/node-server'
import app from './app'
import config from './config'

const port = Number(config.app.port)

console.log('🚀 Starting PhotoBooth API Server...')
console.log(`📡 Environment: ${config.app.nodeEnv}`)
console.log(`🔗 Supabase URL: ${config.supabase.url}`)

serve({
  fetch: app.fetch,
  port: port,
}, (info) => {
  console.log(`✅ Server is running on http://localhost:${info.port}`)
  console.log(`🏥 Health check: http://localhost:${info.port}/health`)
  console.log(`📸 Photos API: http://localhost:${info.port}/photos`)
  console.log(`⚙️  Config API: http://localhost:${info.port}/config`)
})