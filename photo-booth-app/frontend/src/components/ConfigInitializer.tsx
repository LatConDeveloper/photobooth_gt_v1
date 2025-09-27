import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { PhotoBoothConfig } from '../hooks/useConfig';
import { configService } from '../services/configService';

interface ConfigInitializerProps {
  onConfigReady?: (config: PhotoBoothConfig) => void;
  children?: React.ReactNode;
}

export default function ConfigInitializer({ children, onConfigReady }: ConfigInitializerProps) {
  const [isInitializing, setIsInitializing] = useState(true)
  const [initError, setInitError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    initializeConfiguration()
  }, [])

  const initializeConfiguration = async () => {
    try {
      console.log('[ConfigInitializer] Starting configuration initialization...')
      setIsInitializing(true)
      setInitError(null)

      // Initialize the configuration service
      const config = await configService.initialize()
      
      console.log('[ConfigInitializer] Configuration initialized successfully')
      onConfigReady?.(config)
      setIsInitializing(false)

    } catch (error) {
      console.error('[ConfigInitializer] Failed to initialize configuration:', error)
      setInitError(error instanceof Error ? error.message : 'Unknown initialization error')
      
      // Auto-retry up to 3 times with exponential backoff
      if (retryCount < 3) {
        const delay = Math.pow(2, retryCount) * 1000 // 1s, 2s, 4s
        console.log(`[ConfigInitializer] Retrying in ${delay}ms... (attempt ${retryCount + 1}/3)`)
        
        setTimeout(() => {
          setRetryCount(prev => prev + 1)
          initializeConfiguration()
        }, delay)
      } else {
        // Show error to user after max retries
        Alert.alert(
          'Configuration Error', 
          'Failed to load configuration. The app will use default settings.',
          [
            { 
              text: 'Retry', 
              onPress: () => {
                setRetryCount(0)
                initializeConfiguration()
              }
            },
            { 
              text: 'Continue', 
              onPress: () => {
                // Continue with default config
                try {
                  const defaultConfig = configService.getCurrentConfig()
                  if (defaultConfig) {
                    onConfigReady?.(defaultConfig)
                    setIsInitializing(false)
                  }
                } catch (err) {
                  console.error('[ConfigInitializer] Failed to get default config:', err)
                }
              }
            }
          ]
        )
      }
    }
  }

  if (isInitializing) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <ActivityIndicator size="large" color="#4ade80" />
          <Text style={styles.title}>PhotoBooth</Text>
          <Text style={styles.message}>Loading configuration...</Text>
          
          {retryCount > 0 && (
            <Text style={styles.retryText}>
              Retry attempt {retryCount}/3
            </Text>
          )}
          
          {initError && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>⚠️ {initError}</Text>
            </View>
          )}
          
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>
              • Checking server connection...
            </Text>
            <Text style={styles.statusText}>
              • Loading cached configuration...
            </Text>
            <Text style={styles.statusText}>
              • Initializing services...
            </Text>
          </View>
        </View>
      </View>
    )
  }

  return <>{children}</>
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  title: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 16,
  },
  message: {
    color: '#4ade80',
    fontSize: 18,
    marginBottom: 32,
    textAlign: 'center',
  },
  retryText: {
    color: '#fbbf24',
    fontSize: 14,
    marginBottom: 16,
  },
  errorContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    textAlign: 'center',
  },
  statusContainer: {
    alignItems: 'flex-start',
  },
  statusText: {
    color: '#6b7280',
    fontSize: 14,
    marginBottom: 8,
  },
})