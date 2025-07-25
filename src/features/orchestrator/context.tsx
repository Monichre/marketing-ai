'use client'

import {createContext, useContext, ReactNode} from 'react'
import {FeatureOrchestratorContextValue} from './types'
import {useFeatureOrchestrator} from './hooks/useFeatureOrchestrator'

// Create context
const FeatureOrchestratorContext =
  createContext<FeatureOrchestratorContextValue | null>(null)

// Context provider props
interface FeatureOrchestratorProviderProps {
  children: ReactNode
  initialFeatureId?: string
  preserveStates?: boolean
}

/**
 * Provider component that wraps the app with feature orchestration capabilities
 */
export function FeatureOrchestratorProvider({
  children,
  initialFeatureId,
  preserveStates = true,
}: FeatureOrchestratorProviderProps) {
  const orchestrator = useFeatureOrchestrator({
    initialFeatureId,
    preserveStates,
  })

  return (
    <FeatureOrchestratorContext.Provider value={orchestrator}>
      {children}
    </FeatureOrchestratorContext.Provider>
  )
}

/**
 * Hook to access the feature orchestrator context
 * @throws {Error} If used outside of FeatureOrchestratorProvider
 */
export function useFeatureOrchestratorContext(): FeatureOrchestratorContextValue {
  const context = useContext(FeatureOrchestratorContext)

  if (!context) {
    throw new Error(
      'useFeatureOrchestratorContext must be used within a FeatureOrchestratorProvider'
    )
  }

  return context
}
