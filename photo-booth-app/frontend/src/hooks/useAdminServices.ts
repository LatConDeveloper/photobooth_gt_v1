import { useCallback, useState } from 'react'
import { api } from '../services/api'
import { useConfig } from './useConfig'

// Enable debugging logs
const DEBUG = true
const log = (message: string, ...args: any[]) => {
  if (DEBUG) {
    const timestamp = new Date().toLocaleTimeString()
    console.log(`[useAdminServices ${timestamp}] ${message}`, ...args)
  }
}

interface AdminSession {
  isAuthenticated: boolean
  expiresAt: Date | null
  sessionId: string | null
}

interface UseAdminServicesReturn {
  session: AdminSession
  loading: boolean
  error: string | null
  validatePin: (pin: string) => Promise<boolean>
  logout: () => void
  extendSession: () => Promise<boolean>
  getSessionTimeRemaining: () => number
}

export const useAdminServices = (): UseAdminServicesReturn => {
  log('useAdminServices hook initialized')
  const { config } = useConfig()
  const [session, setSession] = useState<AdminSession>({
    isAuthenticated: false,
    expiresAt: null,
    sessionId: null
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const validatePin = useCallback(async (pin: string): Promise<boolean> => {
    log('=== PIN VALIDATION STARTED ===')
    log('PIN received (masked):', pin.replace(/./g, '*'))
    setLoading(true)
    setError(null)

    try {
      log('Making API call to /admin/validate-pin...')
      const requestStart = Date.now()
      
      // Try to validate with backend first
      const response = await api.post('/admin/validate-pin', { pin })
      
      const requestDuration = Date.now() - requestStart
      log('API call completed:', { duration: requestDuration + 'ms', status: response.status })
      log('Response data:', response.data)
      
      if (response.data.success) {
        const sessionTimeoutMinutes = config?.admin?.sessionTimeoutMinutes || 30
        const expiresAt = new Date()
        expiresAt.setMinutes(expiresAt.getMinutes() + sessionTimeoutMinutes)

        const newSession = {
          isAuthenticated: true,
          expiresAt,
          sessionId: response.data.sessionId || Date.now().toString()
        }
        
        log('PIN validation SUCCESS - setting session:', newSession)
        setSession(newSession)
        
        return true
      } else {
        log('PIN validation FAILED - incorrect PIN')
        return false
      }
      
    } catch (error) {
      log('Backend validation ERROR - falling back to offline validation:', error)
      
      // Fallback to offline validation using config
      const configPin = config?.admin?.pinCode || '1234'
      log('Using offline validation with config PIN (masked):', configPin.replace(/./g, '*'))
      
      if (pin === configPin) {
        log('Offline PIN validation SUCCESS')
        const sessionTimeoutMinutes = config?.admin?.sessionTimeoutMinutes || 30
        const expiresAt = new Date()
        expiresAt.setMinutes(expiresAt.getMinutes() + sessionTimeoutMinutes)

        const offlineSession = {
          isAuthenticated: true,
          expiresAt,
          sessionId: `offline_${Date.now()}`
        }
        
        log('Setting offline session:', offlineSession)
        setSession(offlineSession)
        
        return true
      }
      
      log('Offline PIN validation FAILED - incorrect PIN')
      setError('Invalid PIN')
      return false
    } finally {
      log('=== PIN VALIDATION COMPLETED ===')
      setLoading(false)
    }
  }, [config])

  const logout = useCallback(() => {
    log('Admin logout called')
    setSession({
      isAuthenticated: false,
      expiresAt: null,
      sessionId: null
    })
    setError(null)
  }, [])

  const extendSession = useCallback(async (): Promise<boolean> => {
    log('Session extension requested')
    if (!session.isAuthenticated || !session.sessionId) {
      log('Session extension FAILED - no active session')
      return false
    }

    try {
      const response = await api.post('/admin/extend-session', {
        sessionId: session.sessionId
      })

      if (response.data.success) {
        const sessionTimeoutMinutes = config?.admin?.sessionTimeoutMinutes || 30
        const expiresAt = new Date()
        expiresAt.setMinutes(expiresAt.getMinutes() + sessionTimeoutMinutes)

        setSession(prev => ({
          ...prev,
          expiresAt
        }))
        
        return true
      }
      
      return false
    } catch (error) {
      // Offline mode - extend session locally
      const sessionTimeoutMinutes = config?.admin?.sessionTimeoutMinutes || 30
      const expiresAt = new Date()
      expiresAt.setMinutes(expiresAt.getMinutes() + sessionTimeoutMinutes)

      setSession(prev => ({
        ...prev,
        expiresAt
      }))
      
      return true
    }
  }, [session, config])

  const getSessionTimeRemaining = useCallback((): number => {
    if (!session.expiresAt) return 0
    
    const now = new Date()
    const timeRemaining = session.expiresAt.getTime() - now.getTime()
    
    return Math.max(0, Math.floor(timeRemaining / 1000)) // seconds
  }, [session.expiresAt])

  // Auto-logout when session expires
  useState(() => {
    if (session.isAuthenticated && session.expiresAt) {
      const timeRemaining = getSessionTimeRemaining()
      
      if (timeRemaining <= 0) {
        logout()
      } else {
        const timeout = setTimeout(() => {
          logout()
        }, timeRemaining * 1000)
        
        return () => clearTimeout(timeout)
      }
    }
  })

  return {
    session,
    loading,
    error,
    validatePin,
    logout,
    extendSession,
    getSessionTimeRemaining
  }
}