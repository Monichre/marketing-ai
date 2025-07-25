'use client'

import type {ScrapedData} from './lib/scraper'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {Badge} from '@/components/ui/badge'
import {Button} from '@/components/ui/button'
import {ScrollArea} from '@/components/ui/scroll-area'
import {ClipboardCopy} from 'lucide-react'

interface ScrapedDataDisplayProps {
  data: ScrapedData
  url: string
}

export function ScrapedDataDisplay({data, url}: ScrapedDataDisplayProps) {
  return (
    <Card className='border-none shadow-none w-full'>
      <CardHeader className='px-0 pt-0 pb-2'>
        <CardTitle className='text-base font-medium'>{data.title}</CardTitle>
        <a
          href={url}
          target='_blank'
          rel='noopener noreferrer'
          className='text-xs text-blue-600 hover:underline'
        >
          {url}
        </a>
        {data.metaDescription && (
          <p className='text-xs text-muted-foreground italic'>
            {data.metaDescription}
          </p>
        )}
      </CardHeader>

      <CardContent className='px-0 space-y-4'>
        {/* Content Section */}
        <div className='mb-4'>
          <div className='flex items-center justify-between mb-1'>
            <div className='text-xs font-medium text-muted-foreground'>
              Content
            </div>
            <Badge variant='outline' className='text-[10px] h-4 rounded-full'>
              {data.content.length} chars
            </Badge>
          </div>
          <ScrollArea className='h-20 w-full rounded-md border bg-muted/20 text-xs p-2'>
            {data.content.length > 0 ? data.content : 'No content extracted'}
          </ScrollArea>
        </div>

        {/* Links and Images Grid */}
        <div className='grid grid-cols-2 gap-4 mb-4'>
          {/* Links */}
          <div>
            <div className='flex items-center justify-between mb-1'>
              <div className='text-xs font-medium text-muted-foreground'>
                Links
              </div>
              <Badge variant='outline' className='text-[10px] h-4 rounded-full'>
                {data.links.length}
              </Badge>
            </div>
            <ScrollArea className='h-24 w-full rounded-md border bg-muted/20 p-2'>
              {data.links.length > 0 ? (
                <div className='space-y-1 text-xs'>
                  {data.links.map((link, index) => (
                    <div key={`link-${index}`} className='truncate'>
                      <a
                        href={link}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='text-blue-600 hover:underline'
                      >
                        {link}
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className='text-xs text-muted-foreground'>
                  No links found
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Images */}
          <div>
            <div className='flex items-center justify-between mb-1'>
              <div className='text-xs font-medium text-muted-foreground'>
                Images
              </div>
              <Badge variant='outline' className='text-[10px] h-4 rounded-full'>
                {data.images.length}
              </Badge>
            </div>
            <ScrollArea className='h-24 w-full rounded-md border bg-muted/20 p-2'>
              {data.images.length > 0 ? (
                <div className='grid grid-cols-2 gap-1'>
                  {data.images.map((image, index) => (
                    <a
                      key={`image-${index}`}
                      href={image}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='h-10 rounded overflow-hidden hover:opacity-80'
                    >
                      <img
                        src={image}
                        alt={`${index + 1}`}
                        className='w-full h-full object-cover'
                        onError={(e) => {
                          e.currentTarget.src =
                            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><rect fill="%23f0f0f0" width="20" height="20"/><text fill="%23999" font-family="sans-serif" font-size="6" text-anchor="middle" x="10" y="12">error</text></svg>'
                        }}
                      />
                    </a>
                  ))}
                </div>
              ) : (
                <div className='text-xs text-muted-foreground'>
                  No images found
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </CardContent>

      <CardFooter className='px-0 pt-2 flex justify-end'>
        <Button
          size='sm'
          variant='outline'
          className='h-7 w-24 text-xs rounded-md'
          onClick={() =>
            navigator.clipboard.writeText(JSON.stringify(data, null, 2))
          }
        >
          <ClipboardCopy className='mr-1 h-3 w-3' />
          Copy JSON
        </Button>
      </CardFooter>
    </Card>
  )
}
