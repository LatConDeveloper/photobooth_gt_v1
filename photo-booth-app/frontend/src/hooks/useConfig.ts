import { useEffect, useState } from 'react'
import { Alert } from 'react-native'
import { api } from '../services/api'

export interface PhotoBoothConfig {
  attract: {
    videoUrl: string
    text: string
    timeoutS: number
  }
  layout: {
    enabledIds: string[]
    defaultId: string
    priceMap: Record<string, number>
  }
  capture: {
    countdownS: number
    maxRetakes: number
  }
  payment: {
    flow: 'pre' | 'post'
    simulationAmount: number
    enabledMethods: string[]
    squareConfig?: {
      applicationId: string
      locationId: string
    }
    stripeConfig?: {
      publicKey: string
    }
  }
  delivery: {
    channels: string[]
    autoSendOnPrint: boolean
  }
  admin: {
    pinCode: string
    sessionTimeoutMinutes: number
  }
}

export interface ConfigHistory {
  id: string
  timestamp: string
  changes: Partial<PhotoBoothConfig>
  user_name: string
  action: 'update' | 'reset'
}

interface UseConfigReturn {
  config: PhotoBoothConfig | null
  loading: boolean
  error: string | null
  history: ConfigHistory[]
  isOnline: boolean
  updateConfig: (updates: Partial<PhotoBoothConfig>) => Promise<boolean>
  resetConfig: () => Promise<boolean>
  refreshConfig: () => Promise<void>
  loadHistory: () => Promise<void>
  getServiceStatus: () => Promise<any>
}

// Default configuration fallback
const getDefaultConfig = (): PhotoBoothConfig => ({
  attract: {
    videoUrl: '',
    text: 'Tap to Start',
    timeoutS: 45
  },
  layout: {
    enabledIds: ['strip3', 'strip4'],
    defaultId: 'strip3',
    priceMap: { strip3: 5.0, strip4: 6.0 }
  },
  capture: {
    countdownS: 3,
    maxRetakes: 1
  },
  payment: {
    flow: 'post',
    simulationAmount: 0.01,
    enabledMethods: ['card', 'square']
  },
  delivery: {
    channels: ['email', 'sms', 'qr'],
    autoSendOnPrint: true
  },
  admin: {
    pinCode: '1234',
    sessionTimeoutMinutes: 30
  }
})

export const useConfig = (): UseConfigReturn => {
  const [config, setConfig] = useState<PhotoBoothConfig | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<ConfigHistory[]>([])

  const refreshConfig = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await api.get('/config')
      
      if (response.data.success) {
        setConfig(response.data.data)
      } else {
        throw new Error(response.data.error || 'Failed to load configuration')
      }
    } catch (err: any) {
      let errorMessage = 'Failed to load configuration'
      
      // Handle different types of network errors
      if (err.code === 'ECONNREFUSED' || err.code === 'NETWORK_ERROR') {
        errorMessage = 'Cannot connect to backend server. Please start the backend server.'
      } else if (err.code === 'TIMEOUT') {
        errorMessage = 'Server request timeout. The backend may be slow or unavailable.'
      } else if (!err.response) {
        errorMessage = 'Network error. Check your internet connection and backend server.'
      } else if (err.response?.status >= 500) {
        errorMessage = 'Server error. There may be an issue with the backend.'
      } else {
        errorMessage = err.message || errorMessage
      }
      
      setError(errorMessage)
      console.error('Config load error:', err)
      
      // Load fallback configuration when backend is not available
      setConfig(getDefaultConfig())
    } finally {
      setLoading(false)
    }
  }

  const updateConfig = async (updates: Partial<PhotoBoothConfig>): Promise<boolean> => {
    setLoading(true)
    setError(null)

    try {
      const response = await api.put('/config', updates)
      
      if (response.data.success) {
        setConfig(response.data.data)
        return true
      } else {
        throw new Error(response.data.error || 'Failed to update configuration')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update configuration'
      setError(errorMessage)
      
      Alert.alert(
        'Configuration Error',
        errorMessage,
        [{ text: 'OK' }]
      )
      
      return false
    } finally {
      setLoading(false)
    }
  }

  const resetConfig = async (): Promise<boolean> => {
    setLoading(true)
    setError(null)

    try {
      const response = await api.post('/config/reset')
      
      if (response.data.success) {
        setConfig(response.data.data)
        
        Alert.alert(
          'Configuration Reset',
          'All settings have been reset to default values.',
          [{ text: 'OK' }]
        )
        
        return true
      } else {
        throw new Error(response.data.error || 'Failed to reset configuration')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reset configuration'
      setError(errorMessage)
      
      Alert.alert(
        'Reset Error',
        errorMessage,
        [{ text: 'OK' }]
      )
      
      return false
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async () => {
    try {
      const response = await api.get('/config/history?limit=50')
      
      if (response.data.success) {
        setHistory(response.data.data)
      }
    } catch (err) {
      console.error('Failed to load config history:', err)
    }
  }

  useEffect(() => {
    refreshConfig()
  }, [])

  return {
    config,
    loading,
    error,
    history,
    isOnline: true, // Default to online, will be updated by new system
    updateConfig,
    resetConfig,
    refreshConfig,
    loadHistory,
    getServiceStatus: async () => ({ network: { isOnline: true }, cache: {}, syncQueueSize: 0 })
  }
}