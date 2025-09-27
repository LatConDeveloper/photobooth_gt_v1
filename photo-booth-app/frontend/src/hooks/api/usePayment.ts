import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../services/api'

interface PaymentRequest {
  session_id?: string
  amount: number
  currency?: string
  payment_method: string
  metadata?: Record<string, any>
}

export const usePayment = () => {
  const qc = useQueryClient()
  
  return useMutation({
    mutationFn: async (body: PaymentRequest) => {
      try {
        const response = await api.post('/api/payments', body)
        if (response.data.success) {
          return response.data.data
        }
        throw new Error(response.data.error || 'Payment failed')
      } catch (error) {
        console.error('Payment error:', error)
        throw error
      }
    },
    onSuccess: (data) => {
      // Invalidate related queries
      qc.invalidateQueries({ queryKey: ['payments'] })
      qc.invalidateQueries({ queryKey: ['sessions'] })
      console.log('Payment successful:', data)
    },
    onError: (error) => {
      console.error('Payment mutation failed:', error)
    }
  })
}
