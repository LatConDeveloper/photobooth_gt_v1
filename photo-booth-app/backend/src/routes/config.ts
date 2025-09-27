import { Hono } from 'hono'
import { 
  getConfiguration, 
  updateConfiguration,
  resetConfiguration,
  getConfigurationHistory 
} from '../controllers/configController'

const config = new Hono()

// GET /config - Get current configuration
config.get('/', getConfiguration)

// PUT /config - Update configuration (full or partial)
config.put('/', updateConfiguration)

// POST /config/reset - Reset configuration to defaults
config.post('/reset', resetConfiguration)

// GET /config/history - Get configuration change history (for admin audit)
config.get('/history', getConfigurationHistory)

export default config