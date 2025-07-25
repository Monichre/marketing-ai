'use client'

import {useEffect} from 'react'
import {ThreeColumnLayout} from '@/components/layout/three-column-layout'
import {
  FeatureOrchestratorProvider,
  FeatureOrchestrator,
  registerFeature,
  useFeatureOrchestratorContext,
  useKeyboardShortcuts,
} from '@/features/orchestrator'
import {UnifiedEnrichmentView} from '@/features/fire-enrich/unified-enrichment-view'
import {DocumentProcessor} from '@/features/processing/document-processing/document-processor'
import {ChatbotCreator} from '@/features/firestarter/components/ChatbotCreator'

/**
 * Example: Register features with the orchestrator
 */
function registerExistingFeatures() {
  // Register Fire Enrich feature
  registerFeature({
    metadata: {
      id: 'fire-enrich',
      name: 'Fire Enrich',
      description: 'AI-powered lead enrichment with web scraping',
      icon: '🔥',
      category: 'enrichment',
      tags: ['ai', 'enrichment', 'scraping'],
    },
    component: UnifiedEnrichmentView,
    config: {
      preload: true,
      preserveState: true,
      animationType: 'slide',
    },
  })

  // Register Document Processing feature
  registerFeature({
    metadata: {
      id: 'document-processing',
      name: 'Document Processing',
      description: 'Process and analyze documents with AI',
      icon: '📄',
      category: 'document-processing',
      tags: ['documents', 'ai', 'analysis'],
    },
    component: DocumentProcessor,
    config: {
      preserveState: true,
      animationType: 'slide',
    },
  })

  // Register Firestarter feature
  registerFeature({
    metadata: {
      id: 'firestarter',
      name: 'Firestarter',
      description: 'Create and manage AI chatbots',
      icon: '🤖',
      category: 'ai-agents',
      tags: ['chatbots', 'ai', 'agents'],
    },
    component: ChatbotCreator,
    config: {
      preserveState: false,
      animationType: 'fade',
    },
  })
}

/**
 * Example: Feature navigation component for left sidebar
 */
function FeatureNavigation() {
  const {getAllFeatures, activeFeatureId, activateFeature} =
    useFeatureOrchestratorContext()

  const features = getAllFeatures()

  return (
    <nav className='space-y-1 p-4'>
      {features.map((feature) => (
        <button
          key={feature.metadata.id}
          onClick={() => activateFeature(feature.metadata.id)}
          className={`
            w-full flex items-center gap-3 px-3 py-2 rounded-lg
            transition-all duration-200
            ${
              activeFeatureId === feature.metadata.id
                ? 'bg-blue-50 text-blue-600 font-medium'
                : 'hover:bg-gray-50 text-gray-700'
            }
          `}
        >
          <span className='text-xl'>{feature.metadata.icon}</span>
          <span className='text-sm'>{feature.metadata.name}</span>
        </button>
      ))}
    </nav>
  )
}

/**
 * Example: Context panel for right sidebar
 */
function FeatureContextPanel() {
  const {activeFeatureId, getFeature} = useFeatureOrchestratorContext()

  if (!activeFeatureId) {
    return (
      <div className='p-4 text-gray-500'>Select a feature to see context</div>
    )
  }

  const feature = getFeature(activeFeatureId)

  return (
    <div className='p-4'>
      <h3 className='font-semibold mb-2'>{feature?.metadata.name}</h3>
      <p className='text-sm text-gray-600 mb-4'>
        {feature?.metadata.description}
      </p>

      {/* Feature-specific context panel if available */}
      {feature?.contextPanel && <feature.contextPanel />}
    </div>
  )
}

/**
 * Example: Main application with orchestration
 */
export function OrchestratedApp() {
  // Register features on mount
  useEffect(() => {
    registerExistingFeatures()
  }, [])

  return (
    <FeatureOrchestratorProvider initialFeatureId='fire-enrich'>
      <OrchestratedContent />
    </FeatureOrchestratorProvider>
  )
}

/**
 * Inner component that uses orchestration
 */
function OrchestratedContent() {
  // Enable keyboard shortcuts
  useKeyboardShortcuts()

  return (
    <ThreeColumnLayout
      leftSidebar={<FeatureNavigation />}
      rightSidebar={<FeatureContextPanel />}
      centerContent={
        <FeatureOrchestrator
          className='h-full'
          preserveHeight={true}
          variants={{
            slideForward: {
              initial: {x: '100%', opacity: 0},
              animate: {x: 0, opacity: 1},
              exit: {x: '-100%', opacity: 0},
            },
            slideBackward: {
              initial: {x: '-100%', opacity: 0},
              animate: {x: 0, opacity: 1},
              exit: {x: '100%', opacity: 0},
            },
          }}
        />
      }
    />
  )
}
