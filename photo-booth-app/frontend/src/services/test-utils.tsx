import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

export const createQueryClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } })

export const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const qc = createQueryClient()
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>
}
