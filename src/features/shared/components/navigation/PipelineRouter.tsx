'use client'

import {useState, useEffect, useMemo} from 'react'
import {motion, AnimatePresence} from 'framer-motion'

import {cn, getCategoryMetadata, getStatusConfig} from '../../lib/utils'
import {MOTION_VARIANTS} from '../../lib/constants'

import type {PipelineRouterProps, PipelineId, Pipeline} from '../../lib/types'
import {usePipelineRegistry} from '@/features/shared/lib/registry'
import {ChevronLeftIcon, ChevronRightIcon} from 'lucide-react'

export function PipelineRouter({
  defaultPipeline,
  onPipelineChange,
  className,
}: PipelineRouterProps) {
  const {getActive, getFeatured, getByCategory, subscribe} =
    usePipelineRegistry()
  const [activePipeline, setActivePipeline] = useState<PipelineId | null>(
    defaultPipeline || null
  )
  const [pipelines, setPipelines] = useState<Pipeline[]>([])
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  // Load pipelines
  useEffect(() => {
    const loadPipelines = () => {
      const availablePipelines = getActive()
      setPipelines(availablePipelines)

      // Set default pipeline if none selected
      if (!activePipeline && availablePipelines.length > 0) {
        const defaultId = defaultPipeline || availablePipelines[0].id
        setActivePipeline(defaultId)
        onPipelineChange?.(defaultId)
      }
    }

    loadPipelines()

    // Subscribe to pipeline changes
    const unsubscribe = subscribe(loadPipelines)
    return unsubscribe
  }, [defaultPipeline, activePipeline, onPipelineChange, getActive, subscribe])

  // Filter pipelines based on search and category
  const filteredPipelines = useMemo(() => {
    let filtered = pipelines

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (pipeline) =>
          pipeline.name.toLowerCase().includes(query) ||
          pipeline.description.toLowerCase().includes(query) ||
          pipeline.tags?.some((tag) => tag.toLowerCase().includes(query))
      )
    }

    if (selectedCategory) {
      filtered = filtered.filter(
        (pipeline) => pipeline.category === selectedCategory
      )
    }

    return filtered
  }, [pipelines, searchQuery, selectedCategory])

  // Get unique categories
  const categories = useMemo(() => {
    const categorySet = new Set(pipelines.map((p) => p.category))
    return Array.from(categorySet).map((category) => ({
      id: category,
      ...getCategoryMetadata(category),
    }))
  }, [pipelines])

  // Handle pipeline selection
  const handlePipelineSelect = (pipelineId: PipelineId) => {
    setActivePipeline(pipelineId)
    onPipelineChange?.(pipelineId)
  }

  // Get featured pipelines
  const featuredPipelines = useMemo(() => getFeatured(), [])

  return (
    <div
      className={cn(
        'flex h-full transition-all duration-300',
        isCollapsed ? 'w-16' : 'w-80',
        className
      )}
    >
      <div className='flex-1 flex flex-col bg-white border-r border-slate-200'>
        {/* Header */}
        <div className='flex items-center justify-between p-4 border-b border-slate-200'>
          {!isCollapsed && (
            <motion.h2
              variants={MOTION_VARIANTS.slideLeft}
              initial='hidden'
              animate='visible'
              className='text-lg font-semibold text-slate-900'
            >
              Processing Pipelines
            </motion.h2>
          )}

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className='p-1 rounded-md hover:bg-slate-100 transition-colors'
          >
            {isCollapsed ? (
              <ChevronRightIcon className='w-5 h-5' />
            ) : (
              <ChevronLeftIcon className='w-5 h-5' />
            )}
          </button>
        </div>

        {/* Search and Filters */}
        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              variants={MOTION_VARIANTS.slideLeft}
              initial='hidden'
              animate='visible'
              exit='exit'
              className='p-4 space-y-3 border-b border-slate-200'
            >
              {/* Search */}
              <div className='relative'>
                <input
                  type='text'
                  placeholder='Search pipelines...'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className='w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                />
                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                  <svg
                    className='w-4 h-4 text-slate-400'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
                    />
                  </svg>
                </div>
              </div>

              {/* Category Filter */}
              <div className='flex flex-wrap gap-2'>
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={cn(
                    'px-3 py-1 text-xs font-medium rounded-full transition-colors',
                    selectedCategory === null
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  )}
                >
                  All
                </button>

                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      'px-3 py-1 text-xs font-medium rounded-full transition-colors',
                      selectedCategory === category.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    )}
                  >
                    {category.icon} {category.name}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pipeline List */}
        <div className='flex-1 overflow-y-auto'>
          <AnimatePresence>
            {!isCollapsed ? (
              <motion.div
                variants={MOTION_VARIANTS.container}
                initial='hidden'
                animate='visible'
                exit='exit'
                className='p-2'
              >
                {/* Featured Section */}
                {featuredPipelines.length > 0 &&
                  !searchQuery &&
                  !selectedCategory && (
                    <div className='mb-6'>
                      <h3 className='text-sm font-medium text-slate-700 mb-3 px-2'>
                        Featured
                      </h3>
                      <div className='space-y-1'>
                        {featuredPipelines.map((pipeline) => (
                          <PipelineItem
                            key={pipeline.id}
                            pipeline={pipeline}
                            isActive={activePipeline === pipeline.id}
                            onClick={() => handlePipelineSelect(pipeline.id)}
                            collapsed={false}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                {/* All Pipelines */}
                <div>
                  <h3 className='text-sm font-medium text-slate-700 mb-3 px-2'>
                    {searchQuery || selectedCategory
                      ? 'Results'
                      : 'All Pipelines'}
                  </h3>

                  {filteredPipelines.length === 0 ? (
                    <div className='text-center py-8 text-slate-500'>
                      <div className='w-16 h-16 mx-auto mb-4 opacity-50'>
                        <svg
                          className='w-full h-full'
                          fill='none'
                          stroke='currentColor'
                          viewBox='0 0 24 24'
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.291-1.007-5.691-2.611C6.824 11.565 7.277 11 8 11h8c.723 0 1.176.565 1.691 1.389z'
                          />
                        </svg>
                      </div>
                      <p className='text-sm'>No pipelines found</p>
                    </div>
                  ) : (
                    <div className='space-y-1'>
                      {filteredPipelines.map((pipeline) => (
                        <PipelineItem
                          key={pipeline.id}
                          pipeline={pipeline}
                          isActive={activePipeline === pipeline.id}
                          onClick={() => handlePipelineSelect(pipeline.id)}
                          collapsed={false}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              // Collapsed view
              <motion.div
                variants={MOTION_VARIANTS.slideRight}
                initial='hidden'
                animate='visible'
                exit='exit'
                className='p-2 space-y-1'
              >
                {pipelines.slice(0, 8).map((pipeline) => (
                  <PipelineItem
                    key={pipeline.id}
                    pipeline={pipeline}
                    isActive={activePipeline === pipeline.id}
                    onClick={() => handlePipelineSelect(pipeline.id)}
                    collapsed={true}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

// Pipeline Item Component
interface PipelineItemProps {
  pipeline: Pipeline
  isActive: boolean
  onClick: () => void
  collapsed: boolean
}

function PipelineItem({
  pipeline,
  isActive,
  onClick,
  collapsed,
}: PipelineItemProps) {
  const categoryMetadata = getCategoryMetadata(pipeline.category)
  const statusConfig = getStatusConfig(
    pipeline.status === 'active' ? 'idle' : 'inactive'
  )

  return (
    <motion.button
      variants={MOTION_VARIANTS.item}
      whileHover={{scale: 1.02}}
      whileTap={{scale: 0.98}}
      onClick={onClick}
      className={cn(
        'w-full p-3 text-left rounded-lg transition-all duration-200 group',
        isActive
          ? 'bg-blue-100 border-blue-200 border shadow-sm'
          : 'hover:bg-slate-50 border border-transparent',
        collapsed && 'p-2'
      )}
    >
      {collapsed ? (
        <div className='flex items-center justify-center'>
          <span className='text-lg' title={pipeline.name}>
            {categoryMetadata.icon}
          </span>
        </div>
      ) : (
        <div className='space-y-2'>
          <div className='flex items-start justify-between'>
            <div className='flex items-center space-x-2 min-w-0'>
              <span className='text-sm'>{categoryMetadata.icon}</span>
              <h4 className='font-medium text-slate-900 truncate'>
                {pipeline.name}
              </h4>
            </div>

            {pipeline.status === 'beta' && (
              <span className='inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800'>
                Beta
              </span>
            )}
          </div>

          <p className='text-xs text-slate-600 line-clamp-2'>
            {pipeline.shortDescription || pipeline.description}
          </p>

          <div className='flex items-center justify-between'>
            <span
              className='text-xs text-slate-500'
              style={{color: categoryMetadata.color}}
            >
              {categoryMetadata.name}
            </span>

            {pipeline.estimatedTime && (
              <span className='text-xs text-slate-400'>
                ~{Math.ceil(pipeline.estimatedTime / 60)}min
              </span>
            )}
          </div>
        </div>
      )}
    </motion.button>
  )
}

export default PipelineRouter
