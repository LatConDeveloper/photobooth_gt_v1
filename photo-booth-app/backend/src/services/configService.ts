import { v4 as uuidv4 } from 'uuid'
import { ConfigRecord, supabase } from '../lib/supabase'

interface PhotoBoothConfig {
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

interface ConfigHistory {
  id: string
  timestamp: string
  changes: Partial<PhotoBoothConfig>
  user_name: string
  action: 'update' | 'reset'
}

class SupabaseConfigService {
  private defaultConfig: PhotoBoothConfig

  constructor() {
    this.defaultConfig = {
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
        enabledMethods: ['card', 'square', 'stripe', 'apple_pay', 'google_pay'],
        squareConfig: {
          applicationId: '',
          locationId: ''
        },
        stripeConfig: {
          publicKey: ''
        }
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

    this.initializeConfig()
  }

  private async initializeConfig() {
    // Check if we have an active config, if not create default
    const activeConfig = await this.getActiveConfig()
    if (!activeConfig) {
      await this.createInitialConfig()
    }
  }

  private async getActiveConfig(): Promise<ConfigRecord | null> {
    try {
      const { data, error } = await supabase
        .from('configurations')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error
      }

      return data || null
    } catch (error) {
      console.error('Error getting active config:', error)
      return null
    }
  }

  private async createInitialConfig(): Promise<void> {
    try {
      const configRecord: Omit<ConfigRecord, 'created_at'> = {
        id: uuidv4(),
        config_data: this.defaultConfig,
        version: 1,
        created_by: 'system',
        is_active: true
      }

      const { error } = await supabase
        .from('configurations')
        .insert([configRecord])

      if (error) {
        throw error
      }

      console.log('Initial configuration created')
    } catch (error) {
      console.error('Failed to create initial config:', error)
    }
  }

  async get(): Promise<PhotoBoothConfig> {
    try {
      const activeConfig = await this.getActiveConfig()
      
      if (activeConfig?.config_data) {
        // Merge with default config to ensure all properties exist
        return this.mergeWithDefaults(activeConfig.config_data)
      }

      // Fallback to default configuration
      return { ...this.defaultConfig }
    } catch (error) {
      console.error('Error getting configuration:', error)
      return { ...this.defaultConfig }
    }
  }

  async update(updates: Partial<PhotoBoothConfig>, user: string = 'admin'): Promise<PhotoBoothConfig> {
    try {
      // Get current config
      const currentConfig = await this.get()
      const newConfig = this.deepMerge(currentConfig, updates)
      
      // Validate configuration
      this.validateConfig(newConfig)
      
      // Deactivate current config
      await supabase
        .from('configurations')
        .update({ is_active: false })
        .eq('is_active', true)

      // Get current version number
      const { data: latestConfig } = await supabase
        .from('configurations')
        .select('version')
        .order('version', { ascending: false })
        .limit(1)
        .single()

      const newVersion = (latestConfig?.version || 0) + 1

      // Create new config record
      const configRecord: Omit<ConfigRecord, 'created_at'> = {
        id: uuidv4(),
        config_data: newConfig,
        version: newVersion,
        created_by: user,
        is_active: true
      }

      const { data, error } = await supabase
        .from('configurations')
        .insert([configRecord])
        .select()
        .single()

      if (error) {
        throw error
      }

      // Log change to history
      await this.addToHistory({
        id: uuidv4(),
        timestamp: new Date().toISOString(),
        changes: updates,
        user_name: user,
        action: 'update'
      })
      
      return newConfig
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update configuration'
      throw new Error(errorMessage)
    }
  }

  async reset(user: string = 'admin'): Promise<PhotoBoothConfig> {
    try {
      // Deactivate current config
      await supabase
        .from('configurations')
        .update({ is_active: false })
        .eq('is_active', true)

      // Get next version number
      const { data: latestConfig } = await supabase
        .from('configurations')
        .select('version')
        .order('version', { ascending: false })
        .limit(1)
        .single()

      const newVersion = (latestConfig?.version || 0) + 1

      // Create new config with defaults
      const configRecord: Omit<ConfigRecord, 'created_at'> = {
        id: uuidv4(),
        config_data: this.defaultConfig,
        version: newVersion,
        created_by: user,
        is_active: true
      }

      const { error } = await supabase
        .from('configurations')
        .insert([configRecord])

      if (error) {
        throw error
      }

      // Log reset to history
      await this.addToHistory({
        id: uuidv4(),
        timestamp: new Date().toISOString(),
        changes: this.defaultConfig,
        user_name: user,
        action: 'reset'
      })
      
      return { ...this.defaultConfig }
    } catch (error) {
      throw new Error('Failed to reset configuration')
    }
  }

  async getHistory(limit: number = 50): Promise<ConfigHistory[]> {
    try {
      const { data, error } = await supabase
        .from('configuration_history')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(limit)

      if (error) {
        throw error
      }

      return data || []
    } catch (error) {
      console.error('Error getting config history:', error)
      return []
    }
  }

  private async addToHistory(entry: ConfigHistory): Promise<void> {
    try {
      const { error } = await supabase
        .from('configuration_history')
        .insert([entry])

      if (error) {
        console.error('Failed to add config history entry:', error)
      }
    } catch (error) {
      console.error('Error adding to history:', error)
    }
  }

  private mergeWithDefaults(config: any): PhotoBoothConfig {
    return this.deepMerge(this.defaultConfig, config)
  }

  private deepMerge(target: any, source: any): any {
    const result = { ...target }
    
    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this.deepMerge(target[key] || {}, source[key])
      } else {
        result[key] = source[key]
      }
    }
    
    return result
  }

  private validateConfig(config: PhotoBoothConfig): void {
    const errors: string[] = []

    // Validate attract settings
    if (config.attract.timeoutS < 10 || config.attract.timeoutS > 300) {
      errors.push('Attract timeout must be between 10 and 300 seconds')
    }

    // Validate capture settings
    if (config.capture.countdownS < 0 || config.capture.countdownS > 10) {
      errors.push('Countdown must be between 0 and 10 seconds')
    }

    if (config.capture.maxRetakes < 0 || config.capture.maxRetakes > 5) {
      errors.push('Max retakes must be between 0 and 5')
    }

    // Validate layout settings
    if (!config.layout.enabledIds || config.layout.enabledIds.length === 0) {
      errors.push('At least one layout must be enabled')
    }

    if (!config.layout.enabledIds.includes(config.layout.defaultId)) {
      errors.push('Default layout must be in enabled layouts list')
    }

    // Validate payment settings
    if (!['pre', 'post'].includes(config.payment.flow)) {
      errors.push('Payment flow must be either "pre" or "post"')
    }

    if (config.payment.simulationAmount < 0) {
      errors.push('Simulation amount cannot be negative')
    }

    // Validate admin settings
    if (!config.admin.pinCode || config.admin.pinCode.length < 4) {
      errors.push('Admin PIN must be at least 4 characters')
    }

    if (errors.length > 0) {
      throw new Error(`Configuration validation failed: ${errors.join(', ')}`)
    }
  }

  // Utility method to get configuration statistics
  async getConfigStats(): Promise<{
    totalConfigs: number,
    currentVersion: number,
    lastUpdated: string,
    updatedBy: string
  }> {
    try {
      const { count } = await supabase
        .from('configurations')
        .select('*', { count: 'exact', head: true })

      const activeConfig = await this.getActiveConfig()

      return {
        totalConfigs: count || 0,
        currentVersion: activeConfig?.version || 1,
        lastUpdated: activeConfig?.created_at || new Date().toISOString(),
        updatedBy: activeConfig?.created_by || 'system'
      }
    } catch (error) {
      console.error('Error getting config stats:', error)
      return {
        totalConfigs: 0,
        currentVersion: 1,
        lastUpdated: new Date().toISOString(),
        updatedBy: 'system'
      }
    }
  }
}

export const configService = new SupabaseConfigService()
export type { ConfigHistory, PhotoBoothConfig }
