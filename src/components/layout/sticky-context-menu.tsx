'use client'

import React, {useRef, useState, useEffect, useMemo, useCallback} from 'react'
import {motion, AnimatePresence} from 'framer-motion'
import {
  LayoutGrid,
  Palette,
  BookOpen,
  Home,
  Users,
  Briefcase,
  Mail,
  Compass,
  CreditCard,
  Settings,
  UserCircle,
  LogOut,
  Upload,
  Database,
  Download,
  Search,
  FileText,
  TrendingUp,
  BarChart,
} from 'lucide-react'
import {cn} from '@/lib/utils/cn'

// Types
export interface MenuItem {
  icon: React.ReactNode
  label: string
  key: string
}

export interface SubMenuItem {
  icon: React.ReactNode
  title: string
  key: string
  action?: () => void
}

export interface MenuContent {
  items: SubMenuItem[]
}

export interface StickyContextMenuProps {
  context?: 'dashboard' | 'fire-enrich' | 'seo-audit' | 'settings'
  onMenuItemClick?: (item: string, subItem?: string) => void
  className?: string
  disabled?: boolean
}

// Menu configurations for different contexts
const CONTEXT_MENUS = {
  dashboard: {
    items: [
      {
        icon: <LayoutGrid className='h-5 w-5' />,
        label: 'Dashboard',
        key: 'dashboard',
      },
      {
        icon: <Palette className='h-5 w-5' />,
        label: 'Resources',
        key: 'resources',
      },
      {
        icon: <BookOpen className='h-5 w-5' />,
        label: 'Account',
        key: 'account',
      },
    ],
    content: [
      {
        items: [
          {
            title: 'Home',
            icon: <Home size={18} />,
            key: 'home',
          },
          {
            title: 'Analytics',
            icon: <BarChart size={18} />,
            key: 'analytics',
          },
        ],
      },
      {
        items: [
          {
            title: 'Fire Enrich',
            icon: <Briefcase size={18} />,
            key: 'fire-enrich',
          },
          {
            title: 'SEO Audit',
            icon: <Search size={18} />,
            key: 'seo-audit',
          },
          {
            title: 'Contact',
            icon: <Mail size={18} />,
            key: 'contact',
          },
          {
            title: 'Explore',
            icon: <Compass size={18} />,
            key: 'explore',
          },
        ],
      },
      {
        items: [
          {
            title: 'Settings',
            icon: <Settings size={18} />,
            key: 'settings',
          },
          {
            title: 'Profile',
            icon: <UserCircle size={18} />,
            key: 'profile',
          },
          {
            title: 'Logout',
            icon: <LogOut size={18} />,
            key: 'logout',
          },
        ],
      },
    ],
  },
  'fire-enrich': {
    items: [
      {
        icon: <Upload className='h-5 w-5' />,
        label: 'Upload',
        key: 'upload',
      },
      {
        icon: <Database className='h-5 w-5' />,
        label: 'Data',
        key: 'data',
      },
      {
        icon: <Download className='h-5 w-5' />,
        label: 'Export',
        key: 'export',
      },
    ],
    content: [
      {
        items: [
          {
            title: 'CSV Upload',
            icon: <Upload size={18} />,
            key: 'csv-upload',
          },
          {
            title: 'Bulk Import',
            icon: <Database size={18} />,
            key: 'bulk-import',
          },
        ],
      },
      {
        items: [
          {
            title: 'View Data',
            icon: <FileText size={18} />,
            key: 'view-data',
          },
          {
            title: 'Enrich Progress',
            icon: <TrendingUp size={18} />,
            key: 'progress',
          },
          {
            title: 'Data Quality',
            icon: <BarChart size={18} />,
            key: 'quality',
          },
        ],
      },
      {
        items: [
          {
            title: 'Export CSV',
            icon: <Download size={18} />,
            key: 'export-csv',
          },
          {
            title: 'Export JSON',
            icon: <Download size={18} />,
            key: 'export-json',
          },
        ],
      },
    ],
  },
  'seo-audit': {
    items: [
      {
        icon: <Search className='h-5 w-5' />,
        label: 'Analyze',
        key: 'analyze',
      },
      {
        icon: <FileText className='h-5 w-5' />,
        label: 'Reports',
        key: 'reports',
      },
      {
        icon: <TrendingUp className='h-5 w-5' />,
        label: 'Optimize',
        key: 'optimize',
      },
    ],
    content: [
      {
        items: [
          {
            title: 'Start Audit',
            icon: <Search size={18} />,
            key: 'start-audit',
          },
          {
            title: 'Quick Check',
            icon: <Compass size={18} />,
            key: 'quick-check',
          },
        ],
      },
      {
        items: [
          {
            title: 'View Reports',
            icon: <FileText size={18} />,
            key: 'view-reports',
          },
          {
            title: 'Download PDF',
            icon: <Download size={18} />,
            key: 'download-pdf',
          },
          {
            title: 'Share Report',
            icon: <Mail size={18} />,
            key: 'share-report',
          },
        ],
      },
      {
        items: [
          {
            title: 'Recommendations',
            icon: <TrendingUp size={18} />,
            key: 'recommendations',
          },
          {
            title: 'Track Progress',
            icon: <BarChart size={18} />,
            key: 'track-progress',
          },
        ],
      },
    ],
  },
  settings: {
    items: [
      {
        icon: <Settings className='h-5 w-5' />,
        label: 'General',
        key: 'general',
      },
      {
        icon: <UserCircle className='h-5 w-5' />,
        label: 'Account',
        key: 'account',
      },
      {
        icon: <CreditCard className='h-5 w-5' />,
        label: 'Billing',
        key: 'billing',
      },
    ],
    content: [
      {
        items: [
          {
            title: 'Preferences',
            icon: <Settings size={18} />,
            key: 'preferences',
          },
          {
            title: 'API Keys',
            icon: <CreditCard size={18} />,
            key: 'api-keys',
          },
        ],
      },
      {
        items: [
          {
            title: 'Profile',
            icon: <UserCircle size={18} />,
            key: 'profile',
          },
          {
            title: 'Security',
            icon: <Settings size={18} />,
            key: 'security',
          },
        ],
      },
      {
        items: [
          {
            title: 'Subscription',
            icon: <CreditCard size={18} />,
            key: 'subscription',
          },
          {
            title: 'Usage',
            icon: <BarChart size={18} />,
            key: 'usage',
          },
        ],
      },
    ],
  },
}

export const StickyContextMenu: React.FC<StickyContextMenuProps> = ({
  context = 'dashboard',
  onMenuItemClick,
  className,
  disabled = false,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // Get current menu configuration
  const currentMenu = useMemo(() => {
    return CONTEXT_MENUS[context] || CONTEXT_MENUS.dashboard
  }, [context])

  // Calculate dynamic height based on context and active index
  const getMenuHeight = useCallback(
    (index: number | null) => {
      if (index === null) return 64

      const itemCounts = currentMenu.content.map(
        (content) => content.items.length
      )
      const itemHeight = 44 // Height per submenu item
      const padding = 32 // Top/bottom padding
      const menuButtonHeight = 64 // Height of main menu buttons

      return itemCounts[index] * itemHeight + padding + menuButtonHeight
    },
    [currentMenu]
  )

  const handleMouseEnter = useCallback(
    (index: number) => {
      if (!disabled) {
        setActiveIndex(index)
      }
    },
    [disabled]
  )

  const handleMouseLeave = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.relatedTarget as Node)
      ) {
        setActiveIndex(null)
      }
    },
    []
  )

  const handleMenuItemClick = useCallback(
    (itemKey: string, subItemKey?: string) => {
      if (onMenuItemClick) {
        onMenuItemClick(itemKey, subItemKey)
      }

      // Close menu after action
      setActiveIndex(null)
    },
    [onMenuItemClick]
  )

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setActiveIndex(null)
    }
  }, [])

  if (disabled) {
    return null
  }

  return (
    <div className='fixed bottom-6 left-1/2 z-50 -translate-x-1/2'>
      <motion.div
        className={cn(
          'relative flex w-[480px] items-center justify-between gap-2 bg-transparent',
          className
        )}
        initial={{y: 100, opacity: 0}}
        animate={{y: 0, opacity: 1}}
        exit={{y: 100, opacity: 0}}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 25,
        }}
      >
        {/* Menu Buttons */}
        {currentMenu.items.map((item, index) => (
          <motion.button
            key={item.key}
            className='relative flex items-center justify-center gap-2 px-6 py-3 transition-colors duration-300'
            style={{
              color: 'var(--text-secondary)',
            }}
            onMouseEnter={() => handleMouseEnter(index)}
            onKeyDown={handleKeyDown}
            onClick={() => handleMenuItemClick(item.key)}
            whileHover={{
              color: 'var(--text-primary)',
            }}
            whileTap={{scale: 0.95}}
          >
            <div className='relative z-[2] flex items-center justify-center gap-3'>
              {item.icon}
              <span className='text-sm font-medium'>{item.label}</span>
            </div>
            {activeIndex === index && (
              <motion.div
                className='absolute inset-0 size-full'
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-primary)',
                  borderRadius: '12px',
                }}
                layoutId='indicator'
                transition={{
                  type: 'spring',
                  stiffness: 500,
                  damping: 30,
                }}
              />
            )}
          </motion.button>
        ))}
      </motion.div>

      {/* Expanded Menu Container */}
      <motion.div
        ref={menuRef}
        className='absolute bottom-0 left-1/2 -translate-x-1/2 overflow-hidden'
        style={{
          backgroundColor: 'var(--bg-secondary, #2C2C2E)',
          border: '1px solid var(--border-primary, #38383A)',
          borderRadius: '20px',
          backdropFilter: 'blur(12px)',
        }}
        animate={{
          width: activeIndex !== null ? 500 : 480,
          height: getMenuHeight(activeIndex),
        }}
        transition={{
          type: 'spring',
          stiffness: 500,
          damping: 30,
        }}
        onMouseLeave={handleMouseLeave}
      >
        <AnimatePresence mode='wait'>
          {activeIndex !== null && (
            <motion.div
              key={`${context}-${activeIndex}`}
              className='absolute bottom-16 flex w-full items-end justify-start'
              initial={{opacity: 0, y: 20}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: 20}}
              transition={{duration: 0.2}}
            >
              {currentMenu.content.map((content, index) => (
                <div
                  className='w-full shrink-0 px-2'
                  key={index}
                  style={{
                    transform: `translateX(${activeIndex * -100}%)`,
                    transition: 'transform 0.3s ease',
                  }}
                >
                  {content.items.map((item, idx) => (
                    <motion.div
                      key={`${item.key}-${idx}`}
                      className='group flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300'
                      style={{
                        color: 'var(--text-secondary)',
                      }}
                      onClick={() =>
                        handleMenuItemClick(
                          currentMenu.items[activeIndex].key,
                          item.key
                        )
                      }
                      whileHover={{
                        backgroundColor: 'var(--bg-tertiary)',
                        color: 'var(--text-primary)',
                      }}
                      whileTap={{scale: 0.98}}
                    >
                      <div
                        className='transition-colors duration-300'
                        style={{
                          color: 'var(--icon-secondary)',
                        }}
                      >
                        {item.icon}
                      </div>
                      <p className='transition-all duration-300 group-hover:pl-2'>
                        {item.title}
                      </p>
                    </motion.div>
                  ))}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
