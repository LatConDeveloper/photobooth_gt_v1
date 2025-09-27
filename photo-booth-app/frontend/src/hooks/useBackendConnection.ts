import { useState, useEffect } from 'react'
import { api } from '../services/api'

interface BackendStatus {
  connected: boolean
  loading: boolean
  error: string | null
  serverInfo?: {
    status: string
    timestamp: string
    services: {
      supabase: string
    }
  }
}

export const useBackendConnection = () => {
  const [status, setStatus] = useState<BackendStatus>({
    connected: false,
    loading: true,
    error: null
  })

  const checkConnection = async () => {
    setStatus(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const response = await api.get('/health')
      
      if (response.data) {
        setStatus({
          connected: true,
          loading: false,
          error: null,
          serverInfo: response.data
        })
      } else {
        throw new Error('Invalid response from server')
      }
    } catch (error) {
      console.error('Backend connection failed:', error)
      setStatus({
        connected: false,
        loading: false,
        error: error instanceof Error ? error.message : 'Connection failed',
        serverInfo: undefined
      })
    }
  }

  // Test all main endpoints
  const testEndpoints = async () => {
    const endpoints = [
      { name: 'Health', path: '/health' },
      { name: 'Config', path: '/config' },
      { name: 'Layouts', path: '/api/layouts' },
      { name: 'Products', path: '/api/products' }
    ]

    const results: Record<string, boolean> = {}

    for (const endpoint of endpoints) {
      try {
        const response = await api.get(endpoint.path, { timeout: 5000 })
        results[endpoint.name] = response.status === 200
      } catch (error) {
        results[endpoint.name] = false
        console.error(`${endpoint.name} endpoint failed:`, error)
      }
    }

    return results
  }

  useEffect(() => {
    checkConnection()
    
    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000)
    
    return () => clearInterval(interval)
  }, [])

  return {
    ...status,
    checkConnection,
    testEndpoints
  }
}