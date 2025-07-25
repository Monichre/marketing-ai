'use client'

import {motion} from 'framer-motion'
import {cn, getStatusConfig} from '../../lib/utils'
import type {StatusIndicatorProps} from '../../lib/types'

export function StatusIndicator({
  status,
  progress = 0,
  message,
  showIcon = true,
  showProgress = true,
  variant = 'detailed',
  size = 'md',
  className,
}: StatusIndicatorProps) {
  const config = getStatusConfig(status)

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  }

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }

  if (variant === 'inline') {
    return (
      <div className={cn('flex items-center space-x-2', className)}>
        {showIcon && (
          <span className={cn('flex-shrink-0', sizeClasses[size])}>
            {config.icon}
          </span>
        )}
        <span className={cn('font-medium', sizeClasses[size])}>
          {config.label}
        </span>
        {message && (
          <span className={cn('text-slate-600', sizeClasses[size])}>
            - {message}
          </span>
        )}
      </div>
    )
  }

  if (variant === 'compact') {
    return (
      <div
        className={cn(
          'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
          className
        )}
        style={{
          backgroundColor: config.bgColor,
          color: config.color,
        }}
      >
        {showIcon && <span className='mr-1'>{config.icon}</span>}
        {config.label}
      </div>
    )
  }

  // Detailed variant
  return (
    <motion.div
      initial={{opacity: 0, y: 10}}
      animate={{opacity: 1, y: 0}}
      className={cn('p-4 rounded-lg border', className)}
      style={{
        backgroundColor: config.bgColor,
        borderColor: config.color + '40',
      }}
    >
      <div className='flex items-start space-x-3'>
        {showIcon && (
          <div className='flex-shrink-0'>
            <span className={cn('text-lg', sizeClasses[size])}>
              {config.icon}
            </span>
          </div>
        )}

        <div className='flex-1 min-w-0'>
          <div className='flex items-center justify-between mb-2'>
            <h3
              className={cn('font-semibold', sizeClasses[size])}
              style={{color: config.color}}
            >
              {config.label}
            </h3>

            {showProgress && status === 'processing' && (
              <span className={cn('font-mono', sizeClasses[size])}>
                {Math.round(progress)}%
              </span>
            )}
          </div>

          {message && (
            <p className={cn('text-slate-700 mb-3', sizeClasses[size])}>
              {message}
            </p>
          )}

          {showProgress && status === 'processing' && (
            <div className='w-full bg-white/50 rounded-full h-2'>
              <motion.div
                className='h-2 rounded-full'
                style={{backgroundColor: config.color}}
                initial={{width: 0}}
                animate={{width: `${progress}%`}}
                transition={{duration: 0.5}}
              />
            </div>
          )}

          {status === 'loading' && (
            <div className='flex items-center space-x-2 mt-2'>
              <motion.div
                className={cn('rounded-full', iconSizes[size])}
                style={{backgroundColor: config.color}}
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [1, 0.7, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
              <motion.div
                className={cn('rounded-full', iconSizes[size])}
                style={{backgroundColor: config.color}}
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [1, 0.7, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.2,
                }}
              />
              <motion.div
                className={cn('rounded-full', iconSizes[size])}
                style={{backgroundColor: config.color}}
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [1, 0.7, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.4,
                }}
              />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default StatusIndicator
