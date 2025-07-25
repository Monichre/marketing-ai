'use client'

import {useState} from 'react'
import {useRouter, usePathname} from 'next/navigation'
import {
  Flame,
  FileText,
  Search as SearchIcon,
  Bot,
  Sparkles,
  Monitor,
} from 'lucide-react'
import {SearchBar} from './search-bar'
import {SidebarNavItem} from './sidebar-nav-item'
import {SidebarSection} from './sidebar-section'
import {ChatListItem} from './chat-list-item'
import {Button} from '@/components/ui/button'

export interface LeftSidebarProps {
  className?: string
  children?: React.ReactNode
}

export const LeftSidebar = ({className = ''}: LeftSidebarProps) => {
  const router = useRouter()
  const pathname = usePathname()

  // Mock chat history data
  const chatHistory = [
    {id: '1', title: 'New Chat', isPinned: false},
    {id: '2', title: 'Discussing the Merriam-Webster Dict...', isPinned: true},
    {
      id: '3',
      title: 'High-Level Overview: How to Use Kort...',
      isPinned: false,
    },
    {id: '4', title: 'Positive App Feedback', isPinned: false},
    {id: '5', title: 'Inquiring About Document Upload Cap...', isPinned: false},
  ]

  const handleSearch = (query: string) => {
    console.log('Search query:', query)
    // Implement search functionality
  }

  const handleNavClick = (navId: string) => {
    const routes: Record<string, string> = {
      'fire-enrich': '/',
      'document-hub': '/document-hub',
      'seo-audit': '/seo-audit',
      'ai-chatbots': '/ai-chatbots',
      'brand-monitor': '/firegeo/brand-monitor',
    }

    if (routes[navId]) {
      router.push(routes[navId])
    }
  }

  const handleChatClick = (chatId: string) => {
    console.log('Chat clicked:', chatId)
    // Implement chat selection
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Search Bar */}
      <SearchBar onSearch={handleSearch} placeholder='Search' />

      {/* Navigation Section */}
      <div className='px-2 space-y-1'>
        <SidebarNavItem
          icon={Flame}
          isActive={pathname === '/'}
          onClick={() => handleNavClick('fire-enrich')}
        >
          Fire Enrich
        </SidebarNavItem>

        <SidebarNavItem
          icon={FileText}
          isActive={pathname === '/document-hub'}
          onClick={() => handleNavClick('document-hub')}
        >
          Document Hub
        </SidebarNavItem>

        <SidebarNavItem
          icon={SearchIcon}
          isActive={pathname === '/seo-audit'}
          onClick={() => handleNavClick('seo-audit')}
        >
          SEO Audit
        </SidebarNavItem>

        <SidebarNavItem
          icon={Bot}
          isActive={pathname === '/ai-chatbots'}
          onClick={() => handleNavClick('ai-chatbots')}
        >
          AI Chatbots
        </SidebarNavItem>

        <SidebarNavItem
          icon={Monitor}
          isActive={pathname === '/firegeo/brand-monitor'}
          onClick={() => handleNavClick('brand-monitor')}
        >
          Brand Monitor
        </SidebarNavItem>
      </div>

      {/* Chat History Section */}
      <div className='flex-1 mt-4 overflow-hidden'>
        <SidebarSection title='June 2025'>
          {chatHistory.slice(0, 4).map((chat) => (
            <ChatListItem
              key={chat.id}
              title={chat.title}
              isPinned={chat.isPinned}
              onClick={() => handleChatClick(chat.id)}
            />
          ))}
        </SidebarSection>

        <SidebarSection title='May 2025' className='mt-4'>
          {chatHistory.slice(4).map((chat) => (
            <ChatListItem
              key={chat.id}
              title={chat.title}
              isPinned={chat.isPinned}
              onClick={() => handleChatClick(chat.id)}
            />
          ))}
        </SidebarSection>

        {/* Show all button */}
        <div className='px-2 mt-2'>
          <button
            className='w-full text-left px-3 py-1 text-sm rounded-md transition-colors duration-150'
            style={{color: 'var(--text-secondary)'}}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--text-primary)'
              e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-secondary)'
              e.currentTarget.style.backgroundColor = 'transparent'
            }}
          >
            Show all (1 more)
          </button>
        </div>
      </div>
    </div>
  )
}
