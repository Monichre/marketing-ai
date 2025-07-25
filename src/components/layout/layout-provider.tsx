'use client'

import {useState} from 'react'
import {Header} from './header'
import {Sidebar} from './sidebar'
import {cn} from '@/lib/utils/cn'

interface LayoutProviderProps {
  children: React.ReactNode
}

export function LayoutProvider({children}: LayoutProviderProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleMenuClick = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const handleCloseSidebar = () => {
    setSidebarOpen(false)
  }

  return (
    <div className='min-h-screen bg-background p-3'>
      <Header onMenuClick={handleMenuClick} isSidebarOpen={sidebarOpen} />
      <Sidebar isOpen={sidebarOpen} onClose={handleCloseSidebar} />

      {/* Main content */}
      <main
        className={cn(
          'min-h-[calc(100vh-4rem)] transition-all duration-200',
          'lg:pl-64' // Always offset by sidebar width on desktop
        )}
      >
        <div className='container mx-auto'>{children}</div>
      </main>
    </div>
  )
}
