import { useCallback, useEffect, useState } from 'react'
import { Alert } from 'react-native'
import { configService } from '../services/configService'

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
  isOnline: boolean
  updateConfig: (updates: Partial<PhotoBoothConfig>) => Promise<boolean>
  resetConfig: () => Promise<boolean>
  refreshConfig: () => Promise<void>
  getServiceStatus: () => Promise<any>
}

export const useConfig = (): UseConfigReturn => {
  const [config, setConfig] = useState<PhotoBoothConfig | null>(() => 
    configService.getCurrentConfig()
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isOnline, setIsOnline] = useState(true)

  // Initialize configuration service on first load
  useEffect(() => {
    let mounted = true
    
    const initializeConfig = async () => {
      setLoading(true)
      setError(null)
      
      try {
        console.log('[useConfig] Initializing configuration...')
        const initialConfig = await configService.initialize()
        
        if (mounted) {
          setConfig(initialConfig)
          console.log('[useConfig] Configuration initialized:', initialConfig)
        }
      } catch (err) {
        console.error('[useConfig] Failed to initialize configuration:', err)
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to load configuration')
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    // Only initialize if we don't have a current config
    if (!configService.getCurrentConfig()) {
      initializeConfig()
    } else {
      setConfig(configService.getCurrentConfig())
    }

    return () => {
      mounted = false
    }
  }, [])

  // Subscribe to configuration changes
  useEffect(() => {
    console.log('[useConfig] Subscribing to configuration changes...')
    
    const unsubscribe = configService.subscribe((newConfig: PhotoBoothConfig) => {
      console.log('[useConfig] Configuration updated:', newConfig)
      setConfig(newConfig)
    })

    return () => {
      console.log('[useConfig] Unsubscribing from configuration changes...')
      unsubscribe()
    }
  }, [])

  // Monitor network status
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const status = await configService.getServiceStatus()
        setIsOnline(status.network.isOnline)
      } catch (error) {
        console.warn('[useConfig] Failed to get service status:', error)
      }
    }

    // Check status every 10 seconds
    const interval = setInterval(checkStatus, 10000)
    checkStatus() // Initial check

    return () => clearInterval(interval)
  }, [])

  const updateConfig = useCallback(async (updates: Partial<PhotoBoothConfig>): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      console.log('[useConfig] Updating configuration:', updates)
      const success = await configService.updateConfiguration(updates)
      
      if (!success) {
        throw new Error('Failed to update configuration')
      }
      
      return true
    } catch (err) {
      console.error('[useConfig] Update failed:', err)
      const errorMessage = err instanceof Error ? err.message : 'Update failed'
      setError(errorMessage)
      Alert.alert('Configuration Error', errorMessage)
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  const resetConfig = useCallback(async (): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      console.log('[useConfig] Resetting configuration...')
      const success = await configService.resetConfiguration()
      
      if (!success) {
        throw new Error('Failed to reset configuration')
      }
      
      Alert.alert('Success', 'Configuration has been reset to defaults')
      return true
    } catch (err) {
      console.error('[useConfig] Reset failed:', err)
      const errorMessage = err instanceof Error ? err.message : 'Reset failed'
      setError(errorMessage)
      Alert.alert('Reset Error', errorMessage)
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  const refreshConfig = useCallback(async (): Promise<void> => {
    setLoading(true)
    setError(null)
    
    try {
      console.log('[useConfig] Refreshing configuration...')
      // Re-initialize the service to force a fresh load
      const refreshedConfig = await configService.initialize()
      setConfig(refreshedConfig)
    } catch (err) {
      console.error('[useConfig] Refresh failed:', err)
      setError(err instanceof Error ? err.message : 'Refresh failed')
    } finally {
      setLoading(false)
    }
  }, [])

  const getServiceStatus = useCallback(async () => {
    return await configService.getServiceStatus()
  }, [])

  return {
    config,
    loading,
    error,
    isOnline,
    updateConfig,
    resetConfig,
    refreshConfig,
    getServiceStatus
  }
}