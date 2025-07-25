import { useState, useCallback, useEffect, useRef } from 'react'
import {
  Feature,
  FeatureState,
  FeatureStatus,
  FeatureOrchestratorContextValue
} from '../types'
import { featureRegistry } from '../FeatureRegistry'

interface UseFeatureOrchestratorOptions {
  initialFeatureId?: string
  preserveStates?: boolean
}

/**
 * Main hook for managing feature orchestration
 */
export function useFeatureOrchestrator(
  options: UseFeatureOrchestratorOptions = {}
): FeatureOrchestratorContextValue {
  const { initialFeatureId, preserveStates = true } = options

  // Feature state
  const [state, setState] = useState<FeatureState>( {
    features: new Map(),
    activeFeatureId: initialFeatureId || null,
    previousFeatureId: null,
    featureStates: new Map(),
    status: 'idle',
    error: null,
    transitionDirection: 'forward',
  } )

  // Refs for async operations
  const transitionTimeoutRef = useRef<NodeJS.Timeout>()

  // Sync with feature registry
  useEffect( () => {
    const syncFeatures = () => {
      setState( ( prev ) => ( {
        ...prev,
        features: new Map(
          featureRegistry.getAll().map( ( f ) => [f.metadata.id, f] )
        ),
      } ) )
    }

    // Initial sync
    syncFeatures()

    // Subscribe to changes
    const unsubscribe = featureRegistry.subscribe( syncFeatures )

    return () => {
      unsubscribe()
      if ( transitionTimeoutRef.current ) {
        clearTimeout( transitionTimeoutRef.current )
      }
    }
  }, [] )

  // Activate a feature
  const activateFeature = useCallback( async ( featureId: string ) => {
    const feature = state.features.get( featureId )
    if ( !feature ) {
      console.error( `Feature ${featureId} not found` )
      return
    }

    // Set loading state
    setState( ( prev ) => ( {
      ...prev,
      status: 'loading',
      transitionDirection: 'forward',
    } ) )

    try {
      // Call onActivate hook if provided
      if ( feature.onActivate ) {
        await feature.onActivate()
      }

      // Update state to active
      setState( ( prev ) => ( {
        ...prev,
        activeFeatureId: featureId,
        previousFeatureId: prev.activeFeatureId,
        status: 'active',
        error: null,
      } ) )

      // If feature doesn't preserve state and has no saved state, initialize it
      if ( !feature.config?.preserveState && !state.featureStates.has( featureId ) ) {
        setState( ( prev ) => ( {
          ...prev,
          featureStates: new Map( prev.featureStates ).set( featureId, {} ),
        } ) )
      }
    } catch ( error ) {
      console.error( `Error activating feature ${featureId}:`, error )
      setState( ( prev ) => ( {
        ...prev,
        status: 'error',
        error: error as Error,
      } ) )
    }
  }, [state.features, state.featureStates] )

  // Deactivate current feature
  const deactivateFeature = useCallback( async () => {
    const currentFeatureId = state.activeFeatureId
    if ( !currentFeatureId ) return

    const feature = state.features.get( currentFeatureId )
    if ( !feature ) return

    try {
      // Call onDeactivate hook if provided
      if ( feature.onDeactivate ) {
        await feature.onDeactivate()
      }

      // Clear state if not preserving
      if ( !feature.config?.preserveState ) {
        setState( ( prev ) => {
          const newStates = new Map( prev.featureStates )
          newStates.delete( currentFeatureId )
          return {
            ...prev,
            featureStates: newStates,
          }
        } )
      }

      setState( ( prev ) => ( {
        ...prev,
        activeFeatureId: null,
        status: 'idle',
      } ) )
    } catch ( error ) {
      console.error( `Error deactivating feature ${currentFeatureId}:`, error )
    }
  }, [state.activeFeatureId, state.features] )

  // Switch between features
  const switchFeature = useCallback( async ( featureId: string ) => {
    if ( featureId === state.activeFeatureId ) return

    // Determine transition direction
    const currentIndex = Array.from( state.features.keys() ).indexOf(
      state.activeFeatureId || ''
    )
    const targetIndex = Array.from( state.features.keys() ).indexOf( featureId )
    const direction = targetIndex > currentIndex ? 'forward' : 'backward'

    setState( ( prev ) => ( {
      ...prev,
      transitionDirection: direction,
    } ) )

    // Deactivate current feature if any
    if ( state.activeFeatureId ) {
      await deactivateFeature()
    }

    // Small delay for smooth transition
    await new Promise( ( resolve ) => {
      transitionTimeoutRef.current = setTimeout( resolve, 50 )
    } )

    // Activate new feature
    await activateFeature( featureId )
  }, [state.activeFeatureId, state.features, activateFeature, deactivateFeature] )

  // Get feature state
  const getFeatureState = useCallback( ( featureId: string ) => {
    return state.featureStates.get( featureId ) || {}
  }, [state.featureStates] )

  // Set feature state
  const setFeatureState = useCallback( ( featureId: string, newState: any ) => {
    setState( ( prev ) => ( {
      ...prev,
      featureStates: new Map( prev.featureStates ).set( featureId, newState ),
    } ) )
  }, [] )

  // Clear feature state
  const clearFeatureState = useCallback( ( featureId: string ) => {
    setState( ( prev ) => {
      const newStates = new Map( prev.featureStates )
      newStates.delete( featureId )
      return {
        ...prev,
        featureStates: newStates,
      }
    } )
  }, [] )

  // Registry actions (delegate to featureRegistry)
  const registerFeature = useCallback( ( feature: Feature ) => {
    featureRegistry.register( feature )
  }, [] )

  const unregisterFeature = useCallback( ( featureId: string ) => {
    featureRegistry.unregister( featureId )
  }, [] )

  const getFeature = useCallback( ( featureId: string ) => {
    return state.features.get( featureId )
  }, [state.features] )

  const getAllFeatures = useCallback( () => {
    return Array.from( state.features.values() )
  }, [state.features] )

  // Utility functions
  const isFeatureActive = useCallback( ( featureId: string ) => {
    return state.activeFeatureId === featureId
  }, [state.activeFeatureId] )

  const canActivateFeature = useCallback( ( featureId: string ) => {
    const feature = state.features.get( featureId )
    if ( !feature ) return false

    // Check auth requirements
    if ( feature.config?.requiresAuth ) {
      // TODO: Implement auth check
      return true
    }

    return true
  }, [state.features] )

  return {
    // State
    ...state,

    // Navigation actions
    activateFeature,
    deactivateFeature,
    switchFeature,

    // State management
    getFeatureState,
    setFeatureState,
    clearFeatureState,

    // Registry actions
    registerFeature,
    unregisterFeature,
    getFeature,
    getAllFeatures,

    // Utility
    isFeatureActive,
    canActivateFeature,
  }
} 