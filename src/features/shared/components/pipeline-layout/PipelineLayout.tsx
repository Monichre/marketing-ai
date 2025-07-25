'use client'

import {type ReactNode} from 'react'
import {motion, AnimatePresence} from 'framer-motion'
import {cn} from '../../lib/utils'
import {MOTION_VARIANTS} from '../../lib/constants'
import type {PipelineLayoutProps} from '../../lib/types'

export function PipelineLayout({
  title,
  description,
  children,
  sidebar,
  toolbar,
  footer,
  loading = false,
  error,
  className,
}: PipelineLayoutProps) {
  return (
    <div
      className={cn(
        'flex h-full min-h-screen bg-gradient-to-br from-slate-50 to-white',
        className
      )}
    >
      {/* Sidebar */}
      <AnimatePresence mode='wait'>
        {sidebar && (
          <motion.aside
            variants={MOTION_VARIANTS.slideLeft}
            initial='hidden'
            animate='visible'
            exit='exit'
            className='w-64 border-r border-slate-200 bg-white/50 backdrop-blur-sm'
          >
            <div className='flex h-full flex-col'>{sidebar}</div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className='flex-1 flex flex-col overflow-hidden'>
        {/* Header */}
        <motion.header
          variants={MOTION_VARIANTS.item}
          initial='hidden'
          animate='visible'
          className='border-b border-slate-200 bg-white/80 backdrop-blur-sm'
        >
          <div className='px-6 py-4'>
            <div className='flex items-center justify-between'>
              <div className='flex-1 min-w-0'>
                {title && (
                  <h1 className='text-2xl font-bold text-slate-900 truncate'>
                    {title}
                  </h1>
                )}
                {description && (
                  <p className='mt-1 text-sm text-slate-600 truncate'>
                    {description}
                  </p>
                )}
              </div>

              {/* Toolbar */}
              {toolbar && <div className='ml-4 flex-shrink-0'>{toolbar}</div>}
            </div>
          </div>
        </motion.header>

        {/* Content Area */}
        <main className='flex-1 overflow-auto'>
          <div className='h-full'>
            <AnimatePresence mode='wait'>
              {loading && (
                <motion.div
                  key='loading'
                  variants={MOTION_VARIANTS.scale}
                  initial='hidden'
                  animate='visible'
                  exit='exit'
                  className='flex items-center justify-center h-full'
                >
                  <div className='flex flex-col items-center space-y-4'>
                    <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600' />
                    <p className='text-slate-600'>Loading pipeline...</p>
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div
                  key='error'
                  variants={MOTION_VARIANTS.scale}
                  initial='hidden'
                  animate='visible'
                  exit='exit'
                  className='flex items-center justify-center h-full'
                >
                  <div className='max-w-md mx-auto text-center'>
                    <div className='w-16 h-16 mx-auto mb-4 text-red-500'>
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
                          d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.382 16.5c-.77.833.192 2.5 1.732 2.5z'
                        />
                      </svg>
                    </div>
                    <h3 className='text-lg font-semibold text-slate-900 mb-2'>
                      Something went wrong
                    </h3>
                    <p className='text-slate-600 mb-4'>{error}</p>
                    <button
                      onClick={() => window.location.reload()}
                      className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
                    >
                      Reload Page
                    </button>
                  </div>
                </motion.div>
              )}

              {!loading && !error && (
                <motion.div
                  key='content'
                  variants={MOTION_VARIANTS.container}
                  initial='hidden'
                  animate='visible'
                  exit='exit'
                  className='h-full'
                >
                  {children}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>

        {/* Footer */}
        {footer && (
          <motion.footer
            variants={MOTION_VARIANTS.item}
            initial='hidden'
            animate='visible'
            className='border-t border-slate-200 bg-white/80 backdrop-blur-sm'
          >
            <div className='px-6 py-3'>{footer}</div>
          </motion.footer>
        )}
      </div>
    </div>
  )
}

export default PipelineLayout
