'use client'

import {CrawlProgress as CrawlProgressType} from '../lib/types'
import {Progress} from '@/components/ui/progress'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {Loader2, CheckCircle2, XCircle} from 'lucide-react'

interface CrawlProgressProps {
  progress: CrawlProgressType | null
}

export function CrawlProgress({progress}: CrawlProgressProps) {
  if (!progress) return null

  const percentage =
    progress.total > 0
      ? Math.round((progress.current / progress.total) * 100)
      : 0

  const getStatusIcon = () => {
    switch (progress.status) {
      case 'crawling':
        return <Loader2 className='h-5 w-5 animate-spin text-primary' />
      case 'completed':
        return <CheckCircle2 className='h-5 w-5 text-green-600' />
      case 'failed':
        return <XCircle className='h-5 w-5 text-destructive' />
    }
  }

  const getStatusText = () => {
    switch (progress.status) {
      case 'crawling':
        return 'Crawling website...'
      case 'completed':
        return 'Crawl completed!'
      case 'failed':
        return 'Crawl failed'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          {getStatusIcon()}
          {getStatusText()}
        </CardTitle>
        <CardDescription>
          {progress.status === 'crawling' && (
            <>
              Processing {progress.current} of {progress.total} pages
            </>
          )}
          {progress.status === 'completed' && (
            <>Successfully crawled {progress.total} pages</>
          )}
          {progress.creditsUsed && <> • {progress.creditsUsed} credits used</>}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Progress value={percentage} className='mb-4' />

        {progress.pagesProcessed.length > 0 && (
          <div className='space-y-1'>
            <p className='text-sm font-medium mb-2'>Recent pages:</p>
            <div className='max-h-32 overflow-y-auto space-y-1'>
              {progress.pagesProcessed.slice(-5).map((page, index) => (
                <p
                  key={index}
                  className='text-xs text-muted-foreground truncate'
                >
                  ✓ {page}
                </p>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
