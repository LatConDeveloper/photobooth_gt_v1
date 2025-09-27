import { Context } from 'hono'
import { layoutsService, productsService, paymentsService } from '../services/dataServices'

export const getLayouts = async (c: Context) => {
  try {
    const layouts = await layoutsService.getAll()
    return c.json({
      success: true,
      data: layouts,
      count: layouts.length
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch layouts'
    return c.json({
      success: false,
      error: errorMessage
    }, 500)
  }
}

export const getProducts = async (c: Context) => {
  try {
    const products = await productsService.getAll()
    return c.json({
      success: true,
      data: products,
      count: products.length
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch products'
    return c.json({
      success: false,
      error: errorMessage
    }, 500)
  }
}

export const createPayment = async (c: Context) => {
  try {
    const body = await c.req.json()
    
    // Validate required fields
    if (!body.amount || !body.payment_method) {
      return c.json({
        success: false,
        error: 'Amount and payment method are required'
      }, 400)
    }

    const result = await paymentsService.create({
      session_id: body.session_id,
      amount: body.amount,
      currency: body.currency || 'USD',
      payment_method: body.payment_method,
      metadata: body.metadata || {}
    })

    if (result.success) {
      return c.json({
        success: true,
        data: { id: result.id },
        message: 'Payment created successfully'
      }, 201)
    } else {
      return c.json({
        success: false,
        error: result.error || 'Payment creation failed'
      }, 400)
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Payment processing failed'
    return c.json({
      success: false,
      error: errorMessage
    }, 500)
  }
}

export const getPayment = async (c: Context) => {
  try {
    const paymentId = c.req.param('id')
    
    if (!paymentId) {
      return c.json({
        success: false,
        error: 'Payment ID is required'
      }, 400)
    }

    const payment = await paymentsService.getById(paymentId)
    
    if (!payment) {
      return c.json({
        success: false,
        error: 'Payment not found'
      }, 404)
    }

    return c.json({
      success: true,
      data: payment
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch payment'
    return c.json({
      success: false,
      error: errorMessage
    }, 500)
  }
}

export const updatePaymentStatus = async (c: Context) => {
  try {
    const paymentId = c.req.param('id')
    const body = await c.req.json()
    
    if (!paymentId || !body.status) {
      return c.json({
        success: false,
        error: 'Payment ID and status are required'
      }, 400)
    }

    const success = await paymentsService.updateStatus(
      paymentId,
      body.status,
      body.transaction_id,
      body.provider_data
    )

    if (success) {
      return c.json({
        success: true,
        message: 'Payment status updated successfully'
      })
    } else {
      return c.json({
        success: false,
        error: 'Failed to update payment status'
      }, 400)
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update payment status'
    return c.json({
      success: false,
      error: errorMessage
    }, 500)
  }
}

export const webhookHandler = async (c: Context) => {
  try {
    const payload = await c.req.json()
    
    // Log webhook for debugging
    console.log('Webhook received:', JSON.stringify(payload, null, 2))
    
    // Here you would implement specific webhook handling logic
    // For example, handling Square, Stripe, or other payment provider webhooks
    
    // For now, just acknowledge receipt
    return c.json({ 
      success: true, 
      message: 'Webhook received successfully'
    })
  } catch (error) {
    console.error('Webhook handler error:', error)
    return c.json({
      success: false,
      error: 'Webhook processing failed'
    }, 500)
  }
}
