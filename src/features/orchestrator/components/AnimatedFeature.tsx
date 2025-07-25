'use client'

import {ReactNode, useEffect, useRef} from 'react'
import {motion, AnimatePresence} from 'framer-motion'
import {TransitionVariants} from '../types'

interface AnimatedFeatureProps {
  children: ReactNode
  isActive: boolean
  direction: 'forward' | 'backward'
  preserveHeight?: boolean
  variants?: TransitionVariants
  className?: string
}

// Default animation variants
const defaultVariants: TransitionVariants = {
  // Slide animations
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
  // Fade animations
  fade: {
    initial: {opacity: 0},
    animate: {opacity: 1},
    exit: {opacity: 0},
  },
  // Scale animations
  scale: {
    initial: {scale: 0.9, opacity: 0},
    animate: {scale: 1, opacity: 1},
    exit: {scale: 1.1, opacity: 0},
  },
}

/**
 * Component that wraps features with smooth animations
 */
export function AnimatedFeature({
  children,
  isActive,
  direction,
  preserveHeight = false,
  variants = defaultVariants,
  className = '',
}: AnimatedFeatureProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const heightRef = useRef<number>(0)

  // Preserve height during transitions
  useEffect(() => {
    if (preserveHeight && containerRef.current && isActive) {
      heightRef.current = containerRef.current.offsetHeight
    }
  }, [isActive, preserveHeight])

  // Select animation variant based on direction
  const selectedVariant =
    direction === 'forward'
      ? variants.slideForward || defaultVariants.slideForward
      : variants.slideBackward || defaultVariants.slideBackward

  return (
    <AnimatePresence mode='wait'>
      {isActive && (
        <motion.div
          ref={containerRef}
          className={className}
          initial={selectedVariant?.initial}
          animate={selectedVariant?.animate}
          exit={selectedVariant?.exit}
          transition={{
            duration: 0.3,
            ease: [0.4, 0, 0.2, 1], // Smooth easing
          }}
          style={{
            minHeight: preserveHeight ? heightRef.current : undefined,
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
