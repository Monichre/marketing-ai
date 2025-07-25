'use client'

import {ComponentType} from 'react'
import {LucideIcon} from 'lucide-react'

export interface Tab {
  id: string
  label: string
  icon?: LucideIcon | ComponentType<{className?: string}>
}

export interface TabBarProps {
  tabs: Tab[]
  activeTab: string
  onTabChange: (tabId: string) => void
  className?: string
}

export const TabBar = ({
  tabs,
  activeTab,
  onTabChange,
  className = '',
}: TabBarProps) => {
  return (
    <div
      className={`flex h-11 border-b ${className}`}
      style={{borderColor: 'var(--border-primary)'}}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              flex-1 flex items-center justify-center gap-2 text-sm
              transition-colors duration-150 relative
            `}
            style={{
              color: isActive ? 'var(--accent-blue)' : 'var(--text-secondary)',
              borderBottom: isActive ? '2px solid var(--accent-blue)' : 'none',
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                e.currentTarget.style.color = 'var(--text-primary)'
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                e.currentTarget.style.color = 'var(--text-secondary)'
              }
            }}
          >
            {tab.icon && <tab.icon className='w-5 h-5' />}
            <span>{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
