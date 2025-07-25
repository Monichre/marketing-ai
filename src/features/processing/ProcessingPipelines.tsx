'use client'

import {useState, useEffect, useMemo} from 'react'
import {AnimatePresence} from 'framer-motion'
import {PipelineLayout} from '../shared/components/pipeline-layout/PipelineLayout'
import {PipelineRouter} from '../shared/components/navigation/PipelineRouter'
import {StatusIndicator} from '../shared/components/status-indicators/StatusIndicator'
import {usePipelineRegistry} from '../shared/lib/registry'
import {parseUrlParams, storage} from '../shared/lib/utils'
import {STORAGE_KEYS} from '../shared/lib/constants'
import type {
  PipelineId,
  Pipeline,
  PipelineExecutionStatus,
  ExecutionState,
} from '../shared/lib/types'

export function ProcessingPipelines() {
  const {get: getPipeline, getActive} = usePipelineRegistry()
  const [activePipelineId, setActivePipelineId] = useState<PipelineId | null>(
    null
  )
  const [executionStatus, setExecutionStatus] =
    useState<PipelineExecutionStatus>({
      state: 'idle',
      progress: 0,
    })

  // Get active pipeline
  const activePipeline = useMemo(() => {
    return activePipelineId ? getPipeline(activePipelineId) : null
  }, [activePipelineId, getPipeline])

  // Initialize from URL params or localStorage
  useEffect(() => {
    const {pipelineId} = parseUrlParams()
    const storedPipelineId = storage.get<PipelineId>(
      STORAGE_KEYS.ACTIVE_PIPELINE
    )
    const availablePipelines = getActive()

    const initialPipelineId =
      pipelineId && getPipeline(pipelineId)
        ? pipelineId
        : storedPipelineId && getPipeline(storedPipelineId)
        ? storedPipelineId
        : availablePipelines.length > 0
        ? availablePipelines[0].id
        : null

    if (initialPipelineId) {
      setActivePipelineId(initialPipelineId)
    }
  }, [getPipeline, getActive])

  // Save active pipeline to localStorage
  useEffect(() => {
    if (activePipelineId) {
      storage.set(STORAGE_KEYS.ACTIVE_PIPELINE, activePipelineId)
    }
  }, [activePipelineId])

  // Handle pipeline change
  const handlePipelineChange = (pipelineId: PipelineId) => {
    setActivePipelineId(pipelineId)
    setExecutionStatus({state: 'idle', progress: 0})

    // Update URL without page reload
    const url = new URL(window.location.href)
    url.searchParams.set('pipeline', pipelineId)
    window.history.replaceState({}, '', url.toString())
  }

  // Render active pipeline component
  const renderPipelineContent = () => {
    if (!activePipeline) {
      return (
        <div className='flex items-center justify-center h-full'>
          <div className='text-center'>
            <div className='w-24 h-24 mx-auto mb-6 text-slate-300'>
              <svg
                className='w-full h-full'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={1.5}
                  d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
            </div>
            <h3 className='text-xl font-semibold text-slate-700 mb-2'>
              Welcome to Processing Pipelines
            </h3>
            <p className='text-slate-500 mb-6 max-w-md'>
              Select a pipeline from the sidebar to get started with AI-powered
              processing and automation.
            </p>
            <div className='text-sm text-slate-400'>
              Choose from document processing, AI agents, data analysis, and
              more.
            </div>
          </div>
        </div>
      )
    }

    const PipelineComponent = activePipeline.component

    return (
      <div className='h-full flex flex-col'>
        {/* Pipeline Status */}
        {executionStatus.state !== 'idle' && (
          <div className='px-6 py-4 border-b border-slate-200'>
            <StatusIndicator
              status={executionStatus.state}
              progress={executionStatus.progress}
              message={executionStatus.message}
              variant='compact'
            />
          </div>
        )}

        {/* Pipeline Content */}
        <div className='flex-1 overflow-auto'>
          <AnimatePresence mode='wait'>
            <PipelineComponent
              key={activePipeline.id}
              pipelineId={activePipeline.id}
              onStatusChange={setExecutionStatus}
            />
          </AnimatePresence>
        </div>
      </div>
    )
  }

  return (
    <PipelineLayout
      title={activePipeline?.name}
      description={activePipeline?.description}
      sidebar={
        <PipelineRouter
          defaultPipeline={activePipelineId}
          onPipelineChange={handlePipelineChange}
        />
      }
      toolbar={
        activePipeline && (
          <div className='flex items-center space-x-4'>
            {/* Pipeline Info */}
            <div className='flex items-center space-x-2'>
              <span className='text-sm text-slate-500'>
                {activePipeline.category.charAt(0).toUpperCase() +
                  activePipeline.category.slice(1).replace('-', ' ')}
              </span>
              {activePipeline.status === 'beta' && (
                <span className='inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800'>
                  Beta
                </span>
              )}
            </div>

            {/* Execution Status */}
            {executionStatus.state !== 'idle' && (
              <StatusIndicator
                status={executionStatus.state}
                progress={executionStatus.progress}
                variant='inline'
                size='sm'
              />
            )}
          </div>
        )
      }
      footer={
        activePipeline && (
          <div className='flex items-center justify-between text-xs text-slate-500'>
            <div className='flex items-center space-x-4'>
              <span>Pipeline: {activePipeline.name}</span>
              {activePipeline.estimatedTime && (
                <span>
                  Est. time: ~{Math.ceil(activePipeline.estimatedTime / 60)}min
                </span>
              )}
            </div>

            <div className='flex items-center space-x-2'>
              {activePipeline.features.slice(0, 3).map((feature, index) => (
                <span
                  key={index}
                  className='px-2 py-1 bg-slate-100 rounded text-xs'
                >
                  {feature}
                </span>
              ))}
              {activePipeline.features.length > 3 && (
                <span className='text-slate-400'>
                  +{activePipeline.features.length - 3} more
                </span>
              )}
            </div>
          </div>
        )
      }
      className='min-h-screen'
    >
      {renderPipelineContent()}
    </PipelineLayout>
  )
}

export default ProcessingPipelines
