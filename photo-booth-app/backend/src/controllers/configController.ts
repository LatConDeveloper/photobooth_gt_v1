import { Context } from 'hono'
import { configService } from '../services/configService'

export const getConfiguration = async (c: Context) => {
  try {
    const config = await configService.get()
    return c.json({
      success: true,
      data: config,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return c.json({
      success: false,
      error: 'Failed to retrieve configuration'
    }, 500)
  }
}

export const updateConfiguration = async (c: Context) => {
  try {
    const updates = await c.req.json()
    const result = await configService.update(updates)
    
    return c.json({
      success: true,
      data: result,
      message: 'Configuration updated successfully',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update configuration'
    return c.json({
      success: false,
      error: errorMessage
    }, 400)
  }
}

export const resetConfiguration = async (c: Context) => {
  try {
    const result = await configService.reset()
    
    return c.json({
      success: true,
      data: result,
      message: 'Configuration reset to defaults',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return c.json({
      success: false,
      error: 'Failed to reset configuration'
    }, 500)
  }
}

export const getConfigurationHistory = async (c: Context) => {
  try {
    const limit = c.req.query('limit') ? parseInt(c.req.query('limit')!) : 50
    const history = await configService.getHistory(limit)
    
    return c.json({
      success: true,
      data: history,
      count: history.length,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return c.json({
      success: false,
      error: 'Failed to retrieve configuration history'
    }, 500)
  }
}