'use client'

import {useEffect, useState} from 'react'
import type {FallbackProps} from 'react-error-boundary'
import {useFeatureOrchestratorContext} from '../context'
import {AnimatedFeature} from './AnimatedFeature'
import {TransitionVariants} from '../types'
import {ErrorBoundary} from 'react-error-boundary'
// Add import for experimental ViewTransition
import {unstable_ViewTransition as ViewTransition} from 'react'

interface FeatureOrchestratorProps {
  className?: string
  variants?: TransitionVariants
  preserveHeight?: boolean
}

// Error fallback component
function DefaultErrorFallback({error, resetErrorBoundary}: FallbackProps) {
  return (
    <div className='flex flex-col items-center justify-center p-8 text-center'>
      <h2 className='text-xl font-semibold text-red-600 mb-2'>Feature Error</h2>
      <p className='text-gray-600 mb-4'>{error.message}</p>
      <button
        onClick={resetErrorBoundary}
        className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors'
      >
        Reload
      </button>
    </div>
  )
}

/**
 * Main orchestrator component that renders the active feature with transitions
 */
export function FeatureOrchestrator({
  className = '',
  variants,
  preserveHeight = true,
}: FeatureOrchestratorProps) {
  const {
    activeFeatureId,
    features,
    status,
    error,
    transitionDirection,
    getFeature,
    getFeatureState,
  } = useFeatureOrchestratorContext()

  // Get the active feature
  const activeFeature = activeFeatureId ? getFeature(activeFeatureId) : null
  const featureState = activeFeatureId ? getFeatureState(activeFeatureId) : null

  // Detect ViewTransition API support (client-side only)
  const [hasViewTransition, setHasViewTransition] = useState(false)
  useEffect(() => {
    if (typeof document !== 'undefined' && 'startViewTransition' in document) {
      setHasViewTransition(true)
    }
  }, [])

  // Handle loading state
  if (status === 'loading') {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500' />
      </div>
    )
  }

  // Handle error state
  if (status === 'error' && error) {
    return <DefaultErrorFallback error={error} resetErrorBoundary={() => {}} />
  }

  // Handle no active feature
  if (!activeFeature) {
    return (
      <div
        className={`flex items-center justify-center p-8 text-gray-500 ${className}`}
      >
        <p>Select a feature to get started</p>
      </div>
    )
  }

  const FeatureComponent = activeFeature.component

  // Main render: use ViewTransition if supported, else fallback to AnimatedFeature
  return (
    <div className={className}>
      <ErrorBoundary
        FallbackComponent={DefaultErrorFallback}
        resetKeys={[activeFeatureId]}
      >
        {hasViewTransition ? (
          <ViewTransition key={activeFeatureId}>
            <AnimatedFeature
              isActive={true}
              direction={transitionDirection || 'forward'}
              preserveHeight={preserveHeight}
              variants={variants}
              className='w-full h-full'
            >
              <FeatureComponent {...featureState} />
            </AnimatedFeature>
          </ViewTransition>
        ) : (
          <AnimatedFeature
            isActive={true}
            direction={transitionDirection || 'forward'}
            preserveHeight={preserveHeight}
            variants={variants}
            className='w-full h-full'
          >
            <FeatureComponent {...featureState} />
          </AnimatedFeature>
        )}
      </ErrorBoundary>
    </div>
  )
}
