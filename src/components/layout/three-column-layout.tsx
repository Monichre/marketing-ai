'use client'

import {ReactNode} from 'react'
import {cn} from '@/lib/utils/cn'

export interface ThreeColumnLayoutProps {
  leftSidebar?: ReactNode
  centerContent: ReactNode
  rightSidebar?: ReactNode
  leftSidebarWidth?: number
  rightSidebarWidth?: number
  showLeftSidebar?: boolean
  showRightSidebar?: boolean
  collapsible?: boolean
  className?: string
  leftSidebarClassName?: string
  centerContentClassName?: string
  rightSidebarClassName?: string
  minCenterWidth?: number
}

export const ThreeColumnLayout = ({
  leftSidebar,
  centerContent,
  rightSidebar,
  leftSidebarWidth = 256,
  rightSidebarWidth = 504,
  showLeftSidebar = true,
  showRightSidebar = true,
  collapsible = true,
  className,
  leftSidebarClassName,
  centerContentClassName,
  rightSidebarClassName,
  minCenterWidth = 400,
}: ThreeColumnLayoutProps) => {
  // Calculate if sidebars should be shown
  const hasLeftSidebar = leftSidebar && showLeftSidebar
  const hasRightSidebar = rightSidebar && showRightSidebar

  return (
    <div
      className={cn(
        'flex flex-row w-screen h-screen overflow-hidden',
        className
      )}
      style={{backgroundColor: '#161618'}}
    >
      {/* Left Sidebar */}
      {hasLeftSidebar && (
        <aside
          className={cn(
            'flex flex-col flex-shrink-0 border-r border-[#38383A] overflow-hidden',
            collapsible && 'left-sidebar-responsive',
            leftSidebarClassName
          )}
          style={{
            width: `${leftSidebarWidth}px`,
            backgroundColor: '#161618',
            minWidth: collapsible ? '0px' : `${leftSidebarWidth}px`,
          }}
        >
          <div className='flex flex-col h-full overflow-y-auto'>
            {leftSidebar}
          </div>
        </aside>
      )}

      {/* Center Content - Expands to fill available space */}
      <main
        className={cn(
          'flex-1 flex flex-col overflow-hidden',
          hasRightSidebar && 'border-r border-[#38383A]',
          centerContentClassName
        )}
        style={{
          backgroundColor: '#1C1C1E',
          minWidth: `${minCenterWidth}px`,
        }}
      >
        <div className='flex flex-col h-full w-full overflow-y-auto'>
          {centerContent}
        </div>
      </main>

      {/* Right Sidebar */}
      <aside
        className={cn(
          'flex flex-col flex-shrink-0 overflow-hidden transition-all duration-300 ease-in-out',
          collapsible && 'right-sidebar-responsive',
          rightSidebarClassName
        )}
        style={{
          width: hasRightSidebar ? `${rightSidebarWidth}px` : '0px',
          backgroundColor: '#2C2C2E',
          minWidth: collapsible ? '0px' : `${rightSidebarWidth}px`,
          transform: hasRightSidebar ? 'translateX(0)' : 'translateX(100%)',
        }}
      >
        <div className='flex flex-col h-full overflow-y-auto'>
          {rightSidebar}
        </div>
      </aside>
    </div>
  )
}
