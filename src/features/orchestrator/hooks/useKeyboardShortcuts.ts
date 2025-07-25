'use client'

import { useEffect, useCallback } from 'react'
import { KeyboardShortcut } from '../types'
import { useFeatureOrchestratorContext } from '../context'

interface UseKeyboardShortcutsOptions {
  enabled?: boolean
  shortcuts?: KeyboardShortcut[]
}

/**
 * Hook for managing keyboard shortcuts for feature navigation
 */
export function useKeyboardShortcuts(
  options: UseKeyboardShortcutsOptions = {}
) {
  const { enabled = true, shortcuts = [] } = options
  const {
    getAllFeatures,
    activateFeature,
    activeFeatureId,
  } = useFeatureOrchestratorContext()

  // Default shortcuts for feature navigation
  const defaultShortcuts: KeyboardShortcut[] = [
    // Navigate between features with Alt+1-9
    ...getAllFeatures().slice( 0, 9 ).map( ( feature, index ) => ( {
      key: String( index + 1 ),
      alt: true,
      action: () => activateFeature( feature.metadata.id ),
      description: `Switch to ${feature.metadata.name}`,
    } ) ),
    // Previous/Next navigation
    {
      key: 'ArrowLeft',
      alt: true,
      action: () => {
        const features = getAllFeatures()
        const currentIndex = features.findIndex( f => f.metadata.id === activeFeatureId )
        if ( currentIndex > 0 ) {
          activateFeature( features[currentIndex - 1].metadata.id )
        }
      },
      description: 'Previous feature',
    },
    {
      key: 'ArrowRight',
      alt: true,
      action: () => {
        const features = getAllFeatures()
        const currentIndex = features.findIndex( f => f.metadata.id === activeFeatureId )
        if ( currentIndex < features.length - 1 ) {
          activateFeature( features[currentIndex + 1].metadata.id )
        }
      },
      description: 'Next feature',
    },
    // Quick search with Cmd/Ctrl+K
    {
      key: 'k',
      cmd: true,
      ctrl: true,
      action: () => {
        // Trigger feature search modal
        const event = new CustomEvent( 'feature-search-open' )
        window.dispatchEvent( event )
      },
      description: 'Open feature search',
    },
  ]

  // Combine default and custom shortcuts
  const allShortcuts = [...defaultShortcuts, ...shortcuts]

  // Handle keyboard events
  const handleKeyDown = useCallback( ( event: KeyboardEvent ) => {
    if ( !enabled ) return

    // Find matching shortcut
    const matchingShortcut = allShortcuts.find( shortcut => {
      const keyMatch = shortcut.key.toLowerCase() === event.key.toLowerCase()
      const ctrlMatch = shortcut.ctrl ? event.ctrlKey : true
      const cmdMatch = shortcut.cmd ? event.metaKey : true
      const altMatch = shortcut.alt ? event.altKey : true
      const shiftMatch = shortcut.shift ? event.shiftKey : true

      return keyMatch && ctrlMatch && cmdMatch && altMatch && shiftMatch
    } )

    // Execute action if found
    if ( matchingShortcut ) {
      event.preventDefault()
      matchingShortcut.action()
    }
  }, [enabled, allShortcuts] )

  // Register keyboard listeners
  useEffect( () => {
    if ( !enabled ) return

    window.addEventListener( 'keydown', handleKeyDown )

    return () => {
      window.removeEventListener( 'keydown', handleKeyDown )
    }
  }, [enabled, handleKeyDown] )

  return {
    shortcuts: allShortcuts,
    enabled,
  }
} 