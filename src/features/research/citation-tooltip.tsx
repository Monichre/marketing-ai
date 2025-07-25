'use client'

interface CitationTooltipProps {
  sources: Array<{ url: string; title: string; description?: string }>
}

export function CitationTooltip({ sources }: CitationTooltipProps) {
  if (sources.length === 0) return null

  return (
    <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
      Citations: {sources.length} source{sources.length > 1 ? 's' : ''}
    </div>
  )
}