'use client'

import {ReactNode, ComponentType} from 'react'
import {LucideIcon} from 'lucide-react'

export interface SidebarNavItemProps {
  icon?: LucideIcon | ComponentType<{className?: string}>
  children: ReactNode
  isActive?: boolean
  onClick?: () => void
  className?: string
}

export const SidebarNavItem = ({
  icon: Icon,
  children,
  isActive = false,
  onClick,
  className = '',
}: SidebarNavItemProps) => {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 w-full h-7 px-3 rounded-md text-sm
        transition-colors duration-150
        ${isActive ? 'text-white' : 'hover:text-white'}
        ${className}
      `}
      style={{
        backgroundColor: isActive ? 'var(--bg-tertiary)' : 'transparent',
        color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'
          e.currentTarget.style.color = 'var(--text-primary)'
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          e.currentTarget.style.backgroundColor = 'transparent'
          e.currentTarget.style.color = 'var(--text-secondary)'
        }
      }}
    >
      {Icon && <Icon className='w-4 h-4' />}
      <span className='truncate'>{children}</span>
    </button>
  )
}
