import { Hono } from 'hono'
import { 
  getLayouts, 
  getProducts, 
  createPayment, 
  getPayment,
  updatePaymentStatus,
  webhookHandler 
} from '../controllers/apiController'
import { 
  validateAdminPin, 
  extendAdminSession, 
  getAdminSession, 
  logoutAdmin,
  validateAdminSession 
} from '../controllers/adminController'

const api = new Hono()

// Layout endpoints
api.get('/layouts', getLayouts)

// Product endpoints  
api.get('/products', getProducts)

// Payment endpoints
api.post('/payments', createPayment)
api.get('/payments/:id', getPayment)
api.put('/payments/:id/status', updatePaymentStatus)

// Admin endpoints (public)
api.post('/admin/validate-pin', validateAdminPin)
api.post('/admin/extend-session', extendAdminSession)
api.get('/admin/session', getAdminSession)
api.post('/admin/logout', logoutAdmin)

// Protected admin routes (require valid session)
// You can add protected routes here that use validateAdminSession middleware

// Webhook endpoint
api.post('/webhook', webhookHandler)

export default api
