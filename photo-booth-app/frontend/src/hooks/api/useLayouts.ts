import { useQuery } from '@tanstack/react-query'
import { api } from '../../services/api'

// Fallback data in case API is not available
const fallback = [
  { id: 'strip3', name: '3‑photo strip', price: 5.0, shots: 3, description: 'Classic 3-photo strip layout', is_enabled: true },
  { id: 'strip4', name: '4‑photo strip', price: 6.0, shots: 4, description: 'Extended 4-photo strip layout', is_enabled: true }
]

export const useLayouts = () => {
  return useQuery({
    queryKey: ['layouts'],
    queryFn: async () => {
      try {
        const response = await api.get('/api/layouts')
        if (response.data.success) {
          return response.data.data
        }
        throw new Error(response.data.error || 'Failed to fetch layouts')
      } catch (error) {
        console.error('Failed to fetch layouts from API, using fallback:', error)
        return fallback
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
    refetchOnWindowFocus: false
  })
}
