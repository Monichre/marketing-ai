import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useUser } from '@clerk/nextjs'

interface BrandAnalysis {
  id: string
  url: string
  companyName?: string
  industry?: string
  analysisData?: any
  competitors?: any
  prompts?: any
  creditsUsed: number
  createdAt: string
  updatedAt: string
}

interface CreateBrandAnalysisData {
  url: string
  companyName?: string
  industry?: string
  analysisData?: any
  competitors?: any
  prompts?: any
  creditsUsed: number
}

export function useBrandAnalyses() {
  const { user } = useUser()
  
  return useQuery({
    queryKey: ['brand-analyses', user?.id],
    queryFn: async (): Promise<BrandAnalysis[]> => {
      const response = await fetch('/api/v1/brand-monitor/analyses')
      if (!response.ok) throw new Error('Failed to fetch analyses')
      const data = await response.json()
      return data.analyses || []
    },
    enabled: !!user,
  })
}

export function useBrandAnalysis(analysisId: string | null) {
  const { user } = useUser()
  
  return useQuery({
    queryKey: ['brand-analysis', analysisId],
    queryFn: async (): Promise<BrandAnalysis | null> => {
      if (!analysisId) return null
      const response = await fetch(`/api/v1/brand-monitor/analyses/${analysisId}`)
      if (!response.ok) throw new Error('Failed to fetch analysis')
      return response.json()
    },
    enabled: !!user && !!analysisId,
  })
}

export function useSaveBrandAnalysis() {
  const queryClient = useQueryClient()
  const { user } = useUser()
  
  return useMutation({
    mutationFn: async (data: CreateBrandAnalysisData): Promise<BrandAnalysis> => {
      const response = await fetch('/api/v1/brand-monitor/analyses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error('Failed to save analysis')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand-analyses', user?.id] })
    },
  })
}

export function useDeleteBrandAnalysis() {
  const queryClient = useQueryClient()
  const { user } = useUser()
  
  return useMutation({
    mutationFn: async (analysisId: string): Promise<void> => {
      const response = await fetch(`/api/v1/brand-monitor/analyses/${analysisId}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete analysis')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand-analyses', user?.id] })
    },
  })
}