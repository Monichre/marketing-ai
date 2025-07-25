'use client'

import {cn} from '@/lib/utils/cn'
import {UserCircle2, Menu} from 'lucide-react'
import {useUser} from '@clerk/nextjs'
import {useState} from 'react'
import {Button} from '@/components/ui/button'
import {IconLogo} from '@/components/ui/icons'
import {ModeToggle} from './mode-toggle'
import {AuthDialog} from './auth-dialog'
import Link from 'next/link'

interface HeaderProps {
  onMenuClick?: () => void
  isSidebarOpen?: boolean
}

export const Header = ({onMenuClick, isSidebarOpen}: HeaderProps) => {
  const { user, isLoaded } = useUser()
  const [showAuthDialog, setShowAuthDialog] = useState(false)

  return (
    <header className='fixed w-full h-16 p-4 flex justify-between items-center z-50 backdrop-blur bg-background/80 border-b'>
      <div className='flex items-center gap-4'>
        <Button
          variant='ghost'
          size='icon'
          onClick={onMenuClick}
          className='lg:hidden'
        >
          <Menu className='w-5 h-5' />
        </Button>
        <Link href='/' className='flex items-center gap-2'>
          <IconLogo className={cn('w-6 h-6')} />
          <span className='font-semibold text-lg'>Marketing AI</span>
        </Link>
      </div>

      <div className='flex gap-2 items-center'>
        <ModeToggle />
        {!isLoaded ? (
          <Button
            variant='ghost'
            size='icon'
            disabled
          >
            <UserCircle2 className='w-5 h-5' />
          </Button>
        ) : !user ? (
          <Button
            variant='ghost'
            size='icon'
            onClick={() => setShowAuthDialog(true)}
          >
            <UserCircle2 className='w-5 h-5' />
          </Button>
        ) : (
          <div className='flex items-center gap-2'>
            <span className='text-sm text-muted-foreground hidden sm:inline'>
              {user.fullName || user.emailAddresses?.[0]?.emailAddress}
            </span>
            <Button variant='ghost' size='icon'>
              <UserCircle2 className='w-5 h-5' />
            </Button>
          </div>
        )}
      </div>

      <AuthDialog
        isOpen={showAuthDialog}
        onClose={() => setShowAuthDialog(false)}
        onSuccess={() => setShowAuthDialog(false)}
      />
    </header>
  )
}

export default Header
