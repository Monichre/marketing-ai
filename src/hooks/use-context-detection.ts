import { useState, useEffect } from 'react'

export type AppContext = 'dashboard' | 'fire-enrich' | 'seo-audit' | 'settings'

/**
 * Custom hook to detect the current context/section based on scroll position
 * Uses Intersection Observer to determine which section is currently visible
 */
export const useContextDetection = (): AppContext => {
  const [context, setContext] = useState<AppContext>('dashboard')

  useEffect(() => {
    // Create intersection observer to detect visible sections
    const observer = new IntersectionObserver(
      (entries) => {
        // Find the entry with the highest intersection ratio
        let mostVisibleEntry = entries[0]
        let highestRatio = entries[0]?.intersectionRatio || 0

        entries.forEach((entry) => {
          if (entry.intersectionRatio > highestRatio) {
            highestRatio = entry.intersectionRatio
            mostVisibleEntry = entry
          }
        })

        // Update context based on the most visible section
        if (mostVisibleEntry && highestRatio > 0.3) {
          const sectionContext = mostVisibleEntry.target.getAttribute(
            'data-section'
          ) as AppContext
          
          if (sectionContext && sectionContext !== context) {
            setContext(sectionContext)
          }
        }
      },
      {
        threshold: [0.1, 0.3, 0.5, 0.7, 0.9], // Multiple thresholds for smooth detection
        rootMargin: '-20% 0px -20% 0px', // Only consider center 60% of viewport
      }
    )

    // Find all elements with data-section attributes
    const sections = document.querySelectorAll('[data-section]')
    
    if (sections.length === 0) {
      // If no sections found, default to dashboard
      setContext('dashboard')
      return
    }

    // Observe all sections
    sections.forEach((section) => observer.observe(section))

    // Cleanup function
    return () => {
      observer.disconnect()
    }
  }, [context])

  // Fallback: if no sections are detected, check URL or other indicators
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname
      const hash = window.location.hash

      // URL-based context detection as fallback
      if (path.includes('fire-enrich') || hash.includes('fire-enrich')) {
        setContext('fire-enrich')
      } else if (path.includes('seo-audit') || hash.includes('seo-audit')) {
        setContext('seo-audit')
      } else if (path.includes('settings') || hash.includes('settings')) {
        setContext('settings')
      } else {
        setContext('dashboard')
      }
    }
  }, [])

  return context
}

/**
 * Manual context setter hook for programmatic context changes
 * Useful when you need to force a context change
 */
export const useManualContext = (initialContext: AppContext = 'dashboard') => {
  const [manualContext, setManualContext] = useState<AppContext>(initialContext)
  const autoContext = useContextDetection()
  
  // Return manual context if set, otherwise auto-detected context
  return {
    context: manualContext || autoContext,
    setContext: setManualContext,
    autoContext,
    isManual: !!manualContext,
  }
} 