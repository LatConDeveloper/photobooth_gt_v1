import { PhotoBoothConfig } from '../hooks/useConfig'
import { configCache } from './configCache'

export interface NetworkStatus {
  isOnline: boolean
  lastCheck: number
}

export class ConfigurationService {
  private static instance: ConfigurationService
  private networkStatus: NetworkStatus = { isOnline: true, lastCheck: 0 }
  private syncInterval: NodeJS.Timeout | null = null
  private readonly SYNC_INTERVAL_MS = 30000 // 30 seconds
  private readonly NETWORK_CHECK_INTERVAL_MS = 5000 // 5 seconds

  public static getInstance(): ConfigurationService {
    if (!ConfigurationService.instance) {
      ConfigurationService.instance = new ConfigurationService()
    }
    return ConfigurationService.instance
  }

  // Initialize the configuration service
  public async initialize(): Promise<PhotoBoothConfig> {
    console.log('[ConfigService] Initializing configuration service...')
    
    // Start network monitoring
    this.startNetworkMonitoring()
    
    // Try to load from server first
    let config = await this.loadFromServer()
    
    if (!config) {
      console.log('[ConfigService] Server unavailable, loading from cache...')
      config = await configCache.loadFromCache()
    }
    
    if (!config) {
      console.log('[ConfigService] No cached config, using default...')
      config = this.getDefaultConfig()
      await configCache.saveToCache(config)
    }
    
    // Start sync service
    this.startSyncService()
    
    console.log('[ConfigService] Configuration service initialized')
    return config
  }

  // Get default configuration
  private getDefaultConfig(): PhotoBoothConfig {
    return {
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
    }
  }

  // Load configuration from server
  private async loadFromServer(): Promise<PhotoBoothConfig | null> {
    try {
      console.log('[ConfigService] Loading configuration from server...')
      
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000)
      
      const response = await fetch('http://localhost:3000/config', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      
      if (response.ok) {
        const config = await response.json() as PhotoBoothConfig
        await configCache.saveToCache(config)
        await configCache.updateLastSyncTimestamp()
        console.log('[ConfigService] Configuration loaded from server and cached')
        return config
      }
    } catch (error) {
      console.warn('[ConfigService] Failed to load config from server:', error)
      this.networkStatus.isOnline = false
    }
    
    return null
  }

  // Update configuration (admin function)
  public async updateConfiguration(updates: Partial<PhotoBoothConfig>): Promise<boolean> {
    try {
      console.log('[ConfigService] Updating configuration:', updates)
      
      // Get current config
      const currentConfig = configCache.getCurrentConfig() || this.getDefaultConfig()
      
      // Merge updates with current config
      const newConfig: PhotoBoothConfig = {
        attract: { ...currentConfig.attract, ...updates.attract },
        layout: { ...currentConfig.layout, ...updates.layout },
        capture: { ...currentConfig.capture, ...updates.capture },
        payment: { ...currentConfig.payment, ...updates.payment },
        delivery: { ...currentConfig.delivery, ...updates.delivery },
        admin: { ...currentConfig.admin, ...updates.admin }
      }
      
      // Save to cache immediately (for immediate UI updates)
      await configCache.saveToCache(newConfig)
      
      // Try to sync to server
      if (this.networkStatus.isOnline) {
        const success = await this.syncToServer(newConfig)
        if (!success) {
          // Add to sync queue for later
          await configCache.addToSyncQueue({
            timestamp: Date.now(),
            config: updates,
            operation: 'update'
          })
        }
      } else {
        // Add to sync queue
        await configCache.addToSyncQueue({
          timestamp: Date.now(),
          config: updates,
          operation: 'update'
        })
      }
      
      console.log('[ConfigService] Configuration update completed')
      return true
    } catch (error) {
      console.error('[ConfigService] Failed to update configuration:', error)
      return false
    }
  }

  // Sync configuration to server
  private async syncToServer(config: PhotoBoothConfig): Promise<boolean> {
    try {
      console.log('[ConfigService] Syncing configuration to server...')
      
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000)
      
      const response = await fetch('http://localhost:3000/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      
      if (response.ok) {
        console.log('[ConfigService] Configuration synced to server')
        return true
      } else {
        console.warn('[ConfigService] Server rejected configuration sync:', response.status)
        return false
      }
    } catch (error) {
      console.warn('[ConfigService] Failed to sync to server:', error)
      this.networkStatus.isOnline = false
      return false
    }
  }

  // Reset configuration to defaults (admin function)
  public async resetConfiguration(): Promise<boolean> {
    try {
      console.log('[ConfigService] Resetting configuration to defaults...')
      const defaultConfig = this.getDefaultConfig()
      
      // Save to cache immediately
      await configCache.saveToCache(defaultConfig)
      
      // Try to sync to server
      if (this.networkStatus.isOnline) {
        const success = await this.syncToServer(defaultConfig)
        if (!success) {
          // Add to sync queue
          await configCache.addToSyncQueue({
            timestamp: Date.now(),
            config: defaultConfig,
            operation: 'reset'
          })
        }
      } else {
        // Add to sync queue
        await configCache.addToSyncQueue({
          timestamp: Date.now(),
          config: defaultConfig,
          operation: 'reset'
        })
      }
      
      console.log('[ConfigService] Configuration reset completed')
      return true
    } catch (error) {
      console.error('[ConfigService] Failed to reset configuration:', error)
      return false
    }
  }

  // Get current configuration
  public getCurrentConfig(): PhotoBoothConfig | null {
    return configCache.getCurrentConfig()
  }

  // Subscribe to configuration changes
  public subscribe(listener: (config: PhotoBoothConfig) => void): () => void {
    return configCache.subscribe(listener)
  }

  // Start sync service for offline changes
  private startSyncService(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
    }
    
    this.syncInterval = setInterval(async () => {
      await this.processSyncQueue()
    }, this.SYNC_INTERVAL_MS)
    
    console.log('[ConfigService] Sync service started')
  }

  // Process pending sync queue
  private async processSyncQueue(): Promise<void> {
    if (!this.networkStatus.isOnline) {
      return
    }
    
    try {
      const queue = await configCache.getSyncQueue()
      const pendingItems = queue.filter(item => !item.synced)
      
      if (pendingItems.length === 0) {
        return
      }
      
      console.log(`[ConfigService] Processing ${pendingItems.length} pending sync items...`)
      
      for (const item of pendingItems) {
        const currentConfig = configCache.getCurrentConfig() || this.getDefaultConfig()
        let configToSync: PhotoBoothConfig
        
        if (item.operation === 'reset') {
          configToSync = item.config as PhotoBoothConfig
        } else {
          // Merge partial updates
          configToSync = {
            attract: { ...currentConfig.attract, ...item.config.attract },
            layout: { ...currentConfig.layout, ...item.config.layout },
            capture: { ...currentConfig.capture, ...item.config.capture },
            payment: { ...currentConfig.payment, ...item.config.payment },
            delivery: { ...currentConfig.delivery, ...item.config.delivery },
            admin: { ...currentConfig.admin, ...item.config.admin }
          }
        }
        
        const success = await this.syncToServer(configToSync)
        if (success) {
          await configCache.markSyncComplete(item.id)
        } else {
          // Stop processing if sync fails
          break
        }
      }
      
      // Clean up completed items
      await configCache.cleanSyncQueue()
      
    } catch (error) {
      console.error('[ConfigService] Failed to process sync queue:', error)
    }
  }

  // Start network monitoring
  private startNetworkMonitoring(): void {
    setInterval(async () => {
      await this.checkNetworkStatus()
    }, this.NETWORK_CHECK_INTERVAL_MS)
  }

  // Check network status
  private async checkNetworkStatus(): Promise<void> {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 3000)
      
      const response = await fetch('http://localhost:3000/health', {
        method: 'GET',
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      
      const wasOffline = !this.networkStatus.isOnline
      this.networkStatus.isOnline = response.ok
      this.networkStatus.lastCheck = Date.now()
      
      if (wasOffline && this.networkStatus.isOnline) {
        console.log('[ConfigService] Network connection restored, processing sync queue...')
        await this.processSyncQueue()
      }
      
    } catch (error) {
      this.networkStatus.isOnline = false
      this.networkStatus.lastCheck = Date.now()
    }
  }

  // Get service status for debugging
  public async getServiceStatus(): Promise<{
    network: NetworkStatus
    cache: any
    syncQueueSize: number
  }> {
    const cacheStats = await configCache.getCacheStats()
    const queue = await configCache.getSyncQueue()
    
    return {
      network: this.networkStatus,
      cache: cacheStats,
      syncQueueSize: queue.length
    }
  }

  // Stop all services (cleanup)
  public stop(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
    console.log('[ConfigService] Configuration service stopped')
  }
}

export const configService = ConfigurationService.getInstance()