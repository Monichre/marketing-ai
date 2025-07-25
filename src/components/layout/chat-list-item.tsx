'use client'

import {Pin} from 'lucide-react'

export interface ChatListItemProps {
  title: string
  isPinned?: boolean
  onClick?: () => void
  className?: string
}

export const ChatListItem = ({
  title,
  isPinned = false,
  onClick,
  className = '',
}: ChatListItemProps) => {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 w-full h-11 px-3 rounded-md
        text-left transition-colors duration-150
        ${className}
      `}
      style={{color: 'var(--text-primary)'}}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent'
      }}
    >
      {isPinned && (
        <Pin
          className='w-4 h-4 flex-shrink-0'
          style={{color: 'var(--icon-primary)'}}
        />
      )}
      <span className='truncate text-sm'>{title}</span>
    </button>
  )
}
