'use client'

import { useState } from 'react'
import { Globe, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface SearchResult {
  title: string
  url: string
  description?: string
  markdown?: string
  screenshot?: string
  dateFound?: string
}

interface SearchResultsDisplayProps {
  query?: string
  results?: SearchResult[]
  isActive?: boolean
  currentUrl?: string
  screenshots?: Array<{ url: string; screenshot?: string }>
  onClose?: () => void
}

export function SearchResultsDisplay({ 
  query = '', 
  results = [], 
  isActive = false,
  currentUrl = '',
  screenshots = [],
  onClose
}: SearchResultsDisplayProps) {
  const [showScreenshot, setShowScreenshot] = useState(false)
  const [currentScreenshot, setCurrentScreenshot] = useState<string | null>(null)

  const handleResultClick = (result: SearchResult) => {
    window.open(result.url, '_blank')
  }

  const handleScreenshotClick = (screenshot: string) => {
    setCurrentScreenshot(screenshot)
    setShowScreenshot(true)
  }

  return (
    <div className="h-full bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden">
      {/* Browser Header */}
      <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {currentUrl || query || 'Search Results'}
            </span>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <X className="h-4 w-4 text-gray-500" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="h-full overflow-y-auto p-4">
        {isActive && results.length === 0 && (
          <div className="flex items-center justify-center h-32">
            <div className="text-gray-500 dark:text-gray-400">Searching...</div>
          </div>
        )}

        {/* Search Results */}
        {results.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Search Results ({results.length})
            </h3>
            {results.map((result, index) => (
              <div
                key={index}
                className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                onClick={() => handleResultClick(result)}
              >
                <h4 className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                  {result.title}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {result.url}
                </p>
                {result.description && (
                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
                    {result.description}
                  </p>
                )}
                {result.dateFound && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Date: {result.dateFound}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Screenshots */}
        {screenshots.length > 0 && (
          <div className="mt-6 space-y-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Screenshots ({screenshots.length})
            </h3>
            <div className="grid grid-cols-1 gap-4">
              {screenshots.map((screenshot, index) => (
                <div key={index} className="space-y-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {screenshot.url}
                  </p>
                  {screenshot.screenshot && (
                    <img
                      src={screenshot.screenshot}
                      alt={`Screenshot of ${screenshot.url}`}
                      className="w-full rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => handleScreenshotClick(screenshot.screenshot!)}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Screenshot Modal */}
      {showScreenshot && currentScreenshot && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={() => setShowScreenshot(false)}
        >
          <div className="max-w-4xl max-h-4xl p-4">
            <img
              src={currentScreenshot}
              alt="Screenshot"
              className="max-w-full max-h-full rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  )
}