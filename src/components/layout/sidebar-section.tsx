'use client'

import {useState, ReactNode} from 'react'
import {ChevronRight} from 'lucide-react'

export interface SidebarSectionProps {
  title: string
  children: ReactNode
  defaultExpanded?: boolean
  className?: string
}

export const SidebarSection = ({
  title,
  children,
  defaultExpanded = true,
  className = '',
}: SidebarSectionProps) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)

  return (
    <div className={`px-2 ${className}`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className='flex items-center justify-between w-full h-6 px-3 text-sm transition-colors duration-150'
        style={{color: 'var(--text-secondary)'}}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = 'var(--text-primary)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'var(--text-secondary)'
        }}
      >
        <span>{title}</span>
        <ChevronRight
          className={`w-3 h-3 transition-transform duration-200 ${
            isExpanded ? 'rotate-90' : ''
          }`}
        />
      </button>

      {isExpanded && <div className='mt-1 space-y-1'>{children}</div>}
    </div>
  )
}
