'use client'

import {Chatbot} from '../lib/types'
import {formatTimestamp, truncateText} from '../lib/utils'
import {Button} from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {Badge} from '@/components/ui/badge'
import {Bot, ExternalLink, Loader2, AlertCircle, Trash2} from 'lucide-react'

interface ChatbotCardProps {
  chatbot: Chatbot
  onSelect: (chatbot: Chatbot) => void
  onDelete?: (id: string) => void
  isSelected?: boolean
}

export function ChatbotCard({
  chatbot,
  onSelect,
  onDelete,
  isSelected,
}: ChatbotCardProps) {
  const getStatusBadge = () => {
    switch (chatbot.status) {
      case 'crawling':
        return (
          <Badge variant='secondary' className='flex items-center gap-1'>
            <Loader2 className='h-3 w-3 animate-spin' />
            Crawling
          </Badge>
        )
      case 'indexing':
        return (
          <Badge variant='secondary' className='flex items-center gap-1'>
            <Loader2 className='h-3 w-3 animate-spin' />
            Indexing
          </Badge>
        )
      case 'ready':
        return <Badge variant='default'>Ready</Badge>
      case 'error':
        return (
          <Badge variant='destructive' className='flex items-center gap-1'>
            <AlertCircle className='h-3 w-3' />
            Error
          </Badge>
        )
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onDelete) {
      onDelete(chatbot.id)
    }
  }

  return (
    <Card
      className={`cursor-pointer transition-colors hover:bg-muted/50 ${
        isSelected ? 'border-primary' : ''
      }`}
      onClick={() => onSelect(chatbot)}
    >
      <CardHeader className='pb-3'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center gap-2'>
            {chatbot.favicon ? (
              <img
                src={chatbot.favicon}
                alt=''
                className='h-5 w-5 rounded'
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            ) : (
              <Bot className='h-5 w-5 text-muted-foreground' />
            )}
            <CardTitle className='text-base'>
              {truncateText(chatbot.title, 30)}
            </CardTitle>
          </div>
          {getStatusBadge()}
        </div>
        <CardDescription className='flex items-center gap-1 text-xs'>
          <ExternalLink className='h-3 w-3' />
          {truncateText(chatbot.url, 40)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='flex items-center justify-between text-xs text-muted-foreground'>
          <span>Created {formatTimestamp(chatbot.createdAt)}</span>
          {chatbot.crawlStats && chatbot.status === 'ready' && (
            <span>{chatbot.crawlStats.pagesIndexed} pages indexed</span>
          )}
        </div>
        {chatbot.error && (
          <p className='mt-2 text-xs text-destructive'>{chatbot.error}</p>
        )}
        {chatbot.status === 'ready' && onDelete && (
          <Button
            size='sm'
            variant='ghost'
            className='mt-2 h-7 text-destructive hover:text-destructive'
            onClick={handleDelete}
          >
            <Trash2 className='h-3 w-3 mr-1' />
            Delete
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
