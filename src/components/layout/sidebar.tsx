'use client'

import {cn} from '@/lib/utils/cn'
import {Building2, Search, BarChart3, Bot, Home, X} from 'lucide-react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {Button} from '@/components/ui/button'
import {Separator} from '@/components/ui/separator'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const navigationItems = [
  {
    title: 'Dashboard',
    href: '/',
    icon: Home,
    description: 'Overview and quick access',
  },
  {
    title: 'Fire Enrich',
    href: '/fire-enrich',
    icon: Building2,
    description: 'Company enrichment pipeline',
  },
  {
    title: 'Sentient Search',
    href: '/sentient-search',
    icon: Search,
    description: 'AI-powered search engine',
  },
  {
    title: 'SEO Audit',
    href: '/seo-audit',
    icon: BarChart3,
    description: 'Website SEO analysis',
  },
  {
    title: 'Agent Console',
    href: '/agent-console',
    icon: Bot,
    description: 'Custom agents management',
  },
]

export function Sidebar({isOpen, onClose}: SidebarProps) {
  const pathname = usePathname()

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className='fixed inset-0 bg-black/50 z-40 lg:hidden'
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-16 z-50 h-[calc(100vh-4rem)] w-64 transform bg-background border-r transition-transform duration-200 ease-in-out lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className='flex h-full flex-col'>
          {/* Mobile close button */}
          <div className='flex h-16 items-center justify-between px-4 lg:hidden'>
            <span className='font-medium'>Navigation</span>
            <Button variant='ghost' size='icon' onClick={onClose}>
              <X className='w-5 h-5' />
            </Button>
          </div>

          <Separator className='lg:hidden' />

          {/* Navigation */}
          <nav className='flex-1 px-4 py-6'>
            <ul className='space-y-2'>
              {navigationItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/' && pathname.startsWith(item.href))

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground',
                        isActive
                          ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                          : 'text-muted-foreground'
                      )}
                    >
                      <item.icon className='w-5 h-5' />
                      <div className='flex flex-col'>
                        <span>{item.title}</span>
                        <span className='text-xs opacity-70'>
                          {item.description}
                        </span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className='border-t p-4'>
            <div className='text-xs text-muted-foreground'>
              Marketing AI Platform
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
