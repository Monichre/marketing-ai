'use client'

import {useState} from 'react'
import {
  CreateChatbotRequest,
  CrawlProgress as CrawlProgressType,
  Chatbot,
} from '../lib/types'
import {isValidURL} from '../lib/utils'
import {api} from '../lib/api'
import {CrawlProgress} from './CrawlProgress'
import {FIRESTARTER_CONFIG} from '../config'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Label} from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {Alert, AlertDescription} from '@/components/ui/alert'
import {Bot, Globe, AlertCircle} from 'lucide-react'
import {toast} from 'sonner'

interface ChatbotCreatorProps {
  onCreateComplete: (chatbot: Chatbot) => void
}

export function ChatbotCreator({onCreateComplete}: ChatbotCreatorProps) {
  const [url, setUrl] = useState('')
  const [crawlLimit, setCrawlLimit] = useState(
    FIRESTARTER_CONFIG.crawling.defaultLimit
  )
  const [isCreating, setIsCreating] = useState(false)
  const [progress, setProgress] = useState<CrawlProgressType | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleCreate = async () => {
    setError(null)

    // Validate URL
    if (!url.trim()) {
      setError('Please enter a URL')
      return
    }

    // Add protocol if missing
    let validUrl = url.trim()
    if (!validUrl.startsWith('http://') && !validUrl.startsWith('https://')) {
      validUrl = `https://${validUrl}`
    }

    if (!isValidURL(validUrl)) {
      setError('Please enter a valid URL')
      return
    }

    setIsCreating(true)
    setProgress({
      status: 'crawling',
      current: 0,
      total: crawlLimit,
      pagesProcessed: [],
    })

    try {
      // Create chatbot and start crawl
      const request: CreateChatbotRequest = {
        url: validUrl,
        limit: crawlLimit,
        scrapeOptions: {
          formats: ['markdown', 'html'],
          onlyMainContent: true,
        },
      }

      const {jobId, chatbot} = await api.createChatbot(request)

      // Poll for status
      const pollInterval = setInterval(async () => {
        try {
          const status = await api.checkStatus(jobId)
          setProgress(status)

          if (status.status === 'completed' && status.chatbot) {
            clearInterval(pollInterval)
            toast.success('Chatbot created successfully!')
            onCreateComplete(status.chatbot)
            // Reset form
            setUrl('')
            setProgress(null)
            setIsCreating(false)
          } else if (status.status === 'failed') {
            clearInterval(pollInterval)
            throw new Error('Crawl failed')
          }
        } catch (error) {
          clearInterval(pollInterval)
          throw error
        }
      }, FIRESTARTER_CONFIG.api.pollingInterval)
    } catch (error: any) {
      console.error('Error creating chatbot:', error)
      setError(error.message || 'Failed to create chatbot')
      setProgress(null)
      setIsCreating(false)
      toast.error(error.message || 'Failed to create chatbot')
    }
  }

  return (
    <div className='max-w-2xl mx-auto p-6'>
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Bot className='h-6 w-6' />
            Create Instant AI Chatbot
          </CardTitle>
          <CardDescription>
            Enter any website URL to create a knowledgeable AI chatbot that can
            answer questions about its content.
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          {!isCreating ? (
            <>
              <div className='space-y-2'>
                <Label htmlFor='url'>Website URL</Label>
                <div className='flex gap-2'>
                  <Globe className='h-5 w-5 mt-2.5 text-muted-foreground' />
                  <Input
                    id='url'
                    type='url'
                    placeholder='https://example.com'
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !isCreating) {
                        handleCreate()
                      }
                    }}
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='limit'>Crawl Limit</Label>
                <Select
                  value={crawlLimit.toString()}
                  onValueChange={(value) => setCrawlLimit(Number(value))}
                >
                  <SelectTrigger id='limit'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FIRESTARTER_CONFIG.crawling.limitOptions.map((option) => (
                      <SelectItem key={option} value={option.toString()}>
                        {option} pages
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className='text-xs text-muted-foreground'>
                  More pages = more comprehensive chatbot, but takes longer
                </p>
              </div>

              {error && (
                <Alert variant='destructive'>
                  <AlertCircle className='h-4 w-4' />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                onClick={handleCreate}
                disabled={isCreating}
                className='w-full'
                size='lg'
              >
                Create Chatbot
              </Button>
            </>
          ) : (
            <CrawlProgress progress={progress} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
