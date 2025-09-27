import AsyncStorage from '@react-native-async-storage/async-storage'
import { PhotoBoothConfig } from '../hooks/useConfig'

const CONFIG_CACHE_KEY = '@photobooth_config'
const CONFIG_SYNC_QUEUE_KEY = '@photobooth_sync_queue'
const LAST_SYNC_KEY = '@photobooth_last_sync'

export interface ConfigSyncItem {
  id: string
  timestamp: number
  config: Partial<PhotoBoothConfig>
  operation: 'update' | 'reset'
  synced: boolean
}

export class ConfigCacheService {
  private static instance: ConfigCacheService
  private listeners: Array<(config: PhotoBoothConfig) => void> = []
  private currentConfig: PhotoBoothConfig | null = null
  
  public static getInstance(): ConfigCacheService {
    if (!ConfigCacheService.instance) {
      ConfigCacheService.instance = new ConfigCacheService()
    }
    return ConfigCacheService.instance
  }

  // Subscribe to configuration changes
  public subscribe(listener: (config: PhotoBoothConfig) => void): () => void {
    this.listeners.push(listener)
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener)
    }
  }

  // Notify all subscribers of config changes
  private notifyListeners(config: PhotoBoothConfig) {
    this.currentConfig = config
    this.listeners.forEach(listener => listener(config))
  }

  // Get current config from memory
  public getCurrentConfig(): PhotoBoothConfig | null {
    return this.currentConfig
  }

  // Save configuration to local cache
  public async saveToCache(config: PhotoBoothConfig): Promise<void> {
    try {
      await AsyncStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify(config))
      this.notifyListeners(config)
      console.log('[ConfigCache] Configuration saved to local cache')
    } catch (error) {
      console.error('[ConfigCache] Failed to save config to cache:', error)
      throw error
    }
  }

  // Load configuration from local cache
  public async loadFromCache(): Promise<PhotoBoothConfig | null> {
    try {
      const cachedConfig = await AsyncStorage.getItem(CONFIG_CACHE_KEY)
      if (cachedConfig) {
        const config = JSON.parse(cachedConfig) as PhotoBoothConfig
        this.currentConfig = config
        console.log('[ConfigCache] Configuration loaded from local cache')
        return config
      }
      return null
    } catch (error) {
      console.error('[ConfigCache] Failed to load config from cache:', error)
      return null
    }
  }

  // Clear local cache
  public async clearCache(): Promise<void> {
    try {
      await AsyncStorage.removeItem(CONFIG_CACHE_KEY)
      this.currentConfig = null
      console.log('[ConfigCache] Local cache cleared')
    } catch (error) {
      console.error('[ConfigCache] Failed to clear cache:', error)
      throw error
    }
  }

  // Add item to sync queue
  public async addToSyncQueue(item: Omit<ConfigSyncItem, 'id' | 'synced'>): Promise<void> {
    try {
      const queue = await this.getSyncQueue()
      const newItem: ConfigSyncItem = {
        id: `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        synced: false,
        ...item
      }
      queue.push(newItem)
      await AsyncStorage.setItem(CONFIG_SYNC_QUEUE_KEY, JSON.stringify(queue))
      console.log('[ConfigCache] Item added to sync queue:', newItem.id)
    } catch (error) {
      console.error('[ConfigCache] Failed to add item to sync queue:', error)
      throw error
    }
  }

  // Get sync queue
  public async getSyncQueue(): Promise<ConfigSyncItem[]> {
    try {
      const queueData = await AsyncStorage.getItem(CONFIG_SYNC_QUEUE_KEY)
      return queueData ? JSON.parse(queueData) : []
    } catch (error) {
      console.error('[ConfigCache] Failed to get sync queue:', error)
      return []
    }
  }

  // Mark sync item as completed
  public async markSyncComplete(itemId: string): Promise<void> {
    try {
      const queue = await this.getSyncQueue()
      const updatedQueue = queue.map(item => 
        item.id === itemId ? { ...item, synced: true } : item
      )
      await AsyncStorage.setItem(CONFIG_SYNC_QUEUE_KEY, JSON.stringify(updatedQueue))
      console.log('[ConfigCache] Sync item marked as complete:', itemId)
    } catch (error) {
      console.error('[ConfigCache] Failed to mark sync complete:', error)
      throw error
    }
  }

  // Remove synced items from queue
  public async cleanSyncQueue(): Promise<void> {
    try {
      const queue = await this.getSyncQueue()
      const pendingQueue = queue.filter(item => !item.synced)
      await AsyncStorage.setItem(CONFIG_SYNC_QUEUE_KEY, JSON.stringify(pendingQueue))
      console.log(`[ConfigCache] Cleaned sync queue, ${queue.length - pendingQueue.length} items removed`)
    } catch (error) {
      console.error('[ConfigCache] Failed to clean sync queue:', error)
      throw error
    }
  }

  // Get last sync timestamp
  public async getLastSyncTimestamp(): Promise<number> {
    try {
      const timestamp = await AsyncStorage.getItem(LAST_SYNC_KEY)
      return timestamp ? parseInt(timestamp, 10) : 0
    } catch (error) {
      console.error('[ConfigCache] Failed to get last sync timestamp:', error)
      return 0
    }
  }

  // Update last sync timestamp
  public async updateLastSyncTimestamp(): Promise<void> {
    try {
      await AsyncStorage.setItem(LAST_SYNC_KEY, Date.now().toString())
      console.log('[ConfigCache] Last sync timestamp updated')
    } catch (error) {
      console.error('[ConfigCache] Failed to update last sync timestamp:', error)
      throw error
    }
  }

  // Get cache stats for debugging
  public async getCacheStats(): Promise<{
    hasCache: boolean
    lastSync: number
    queueSize: number
    pendingSync: number
  }> {
    const cachedConfig = await AsyncStorage.getItem(CONFIG_CACHE_KEY)
    const queue = await this.getSyncQueue()
    const lastSync = await this.getLastSyncTimestamp()
    
    return {
      hasCache: !!cachedConfig,
      lastSync,
      queueSize: queue.length,
      pendingSync: queue.filter(item => !item.synced).length
    }
  }
}

export const configCache = ConfigCacheService.getInstance()