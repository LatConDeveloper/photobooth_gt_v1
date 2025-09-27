import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { cors } from 'hono/cors';
import photos from './routes/photos';
import config from './routes/config';
import api from './routes/api';
import { share } from './routes/share';
import { testConnection } from './lib/supabase';

const app = new Hono();

// Middleware
app.use(logger());
app.use(cors({
  origin: ['http://localhost:19006', 'http://192.168.1.100:19006', 'http://localhost:3000'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization']
}));

// Health check endpoint
app.get('/health', async (c) => {
  const supabaseConnected = await testConnection()
  
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      supabase: supabaseConnected ? 'connected' : 'disconnected'
    }
  })
})

// Routes
app.route('/photos', photos);
app.route('/config', config);
app.route('/api', api);
app.route('/share', share);

// Root endpoint
app.get('/', (c) => {
  return c.json({
    message: 'PhotoBooth API Server',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      photos: '/photos',
      config: '/config',
      api: '/api',
      share: '/share'
    }
  })
})

export default app;