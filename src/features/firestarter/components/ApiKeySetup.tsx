'use client'

import {useState, useEffect} from 'react'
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
import {Alert, AlertDescription} from '@/components/ui/alert'
import {Key, ExternalLink, CheckCircle} from 'lucide-react'

interface ApiKeySetupProps {
  onKeysConfigured: () => void
}

export function ApiKeySetup({onKeysConfigured}: ApiKeySetupProps) {
  const [firecrawlKey, setFirecrawlKey] = useState('')
  const [openaiKey, setOpenaiKey] = useState('')
  const [hasKeys, setHasKeys] = useState(false)

  useEffect(() => {
    // Check if keys already exist
    const savedFirecrawl = localStorage.getItem('firecrawl_api_key')
    const savedOpenAI = localStorage.getItem('openai_api_key')

    if (savedFirecrawl && savedOpenAI) {
      setHasKeys(true)
      setFirecrawlKey(savedFirecrawl.substring(0, 8) + '...')
      setOpenaiKey(savedOpenAI.substring(0, 8) + '...')
    }
  }, [])

  const handleSave = () => {
    if (firecrawlKey.trim() && openaiKey.trim()) {
      localStorage.setItem('firecrawl_api_key', firecrawlKey.trim())
      localStorage.setItem('openai_api_key', openaiKey.trim())
      setHasKeys(true)
      onKeysConfigured()
    }
  }

  const handleClear = () => {
    localStorage.removeItem('firecrawl_api_key')
    localStorage.removeItem('openai_api_key')
    setFirecrawlKey('')
    setOpenaiKey('')
    setHasKeys(false)
  }

  if (hasKeys) {
    return (
      <Card className='max-w-2xl mx-auto mb-6'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-green-600'>
            <CheckCircle className='h-5 w-5' />
            API Keys Configured
          </CardTitle>
          <CardDescription>
            Your API keys are set and ready to use.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-2'>
            <div className='flex justify-between items-center text-sm'>
              <span>Firecrawl API Key:</span>
              <span className='font-mono text-muted-foreground'>
                {firecrawlKey}
              </span>
            </div>
            <div className='flex justify-between items-center text-sm'>
              <span>OpenAI API Key:</span>
              <span className='font-mono text-muted-foreground'>
                {openaiKey}
              </span>
            </div>
          </div>
          <Button variant='outline' onClick={handleClear} className='mt-4'>
            Update Keys
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className='max-w-2xl mx-auto mb-6'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Key className='h-5 w-5' />
          API Keys Required
        </CardTitle>
        <CardDescription>
          Enter your API keys to create AI chatbots. These will be stored
          locally in your browser.
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-4'>
        <Alert>
          <AlertDescription>
            <strong>Note:</strong> For production use, add these keys to your{' '}
            <code>.env.local</code> file instead.
          </AlertDescription>
        </Alert>

        <div className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='firecrawl'>
              Firecrawl API Key
              <a
                href='https://firecrawl.dev'
                target='_blank'
                rel='noopener noreferrer'
                className='ml-2 inline-flex items-center gap-1 text-sm text-blue-500 hover:text-blue-600'
              >
                Get Key <ExternalLink className='h-3 w-3' />
              </a>
            </Label>
            <Input
              id='firecrawl'
              type='password'
              placeholder='fc-...'
              value={firecrawlKey}
              onChange={(e) => setFirecrawlKey(e.target.value)}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='openai'>
              OpenAI API Key
              <a
                href='https://platform.openai.com/api-keys'
                target='_blank'
                rel='noopener noreferrer'
                className='ml-2 inline-flex items-center gap-1 text-sm text-blue-500 hover:text-blue-600'
              >
                Get Key <ExternalLink className='h-3 w-3' />
              </a>
            </Label>
            <Input
              id='openai'
              type='password'
              placeholder='sk-...'
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
            />
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={!firecrawlKey.trim() || !openaiKey.trim()}
          className='w-full'
        >
          Save API Keys
        </Button>
      </CardContent>
    </Card>
  )
}
