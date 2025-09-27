import { useQuery } from '@tanstack/react-query'
import { api } from '../../services/api'

// Fallback data in case API is not available
const fallback = [
  { id: 'digital', name: 'Digital Photos', price: 0.0, description: 'Digital copies sent to email', category: 'digital', is_enabled: true },
  { id: 'print', name: 'Physical Prints', price: 5.0, description: 'High-quality printed photos', category: 'print', is_enabled: true },
  { id: 'digital_print_combo', name: 'Digital + Print Bundle', price: 7.0, description: 'Both digital and physical copies', category: 'bundle', is_enabled: true }
]

export const useProducts = () => {
  return useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      try {
        const response = await api.get('/api/products')
        if (response.data.success) {
          return response.data.data
        }
        throw new Error(response.data.error || 'Failed to fetch products')
      } catch (error) {
        console.error('Failed to fetch products from API, using fallback:', error)
        return fallback
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
    refetchOnWindowFocus: false
  })
}
