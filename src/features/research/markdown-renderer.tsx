'use client'

import { cn } from '@/lib/utils/cn'

interface MarkdownRendererProps {
  content: string
  sources?: Array<{ url: string; title: string; description?: string }>
  className?: string
}

export function MarkdownRenderer({ content, sources = [], className }: MarkdownRendererProps) {
  // Simple markdown rendering - convert basic markdown to HTML
  const renderMarkdown = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm">$1</code>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>')
  }

  return (
    <div className={cn("prose prose-sm max-w-none dark:prose-invert", className)}>
      <div 
        dangerouslySetInnerHTML={{ 
          __html: `<p>${renderMarkdown(content)}</p>` 
        }} 
      />
      
      {sources.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sources:</h4>
          <ul className="space-y-1">
            {sources.map((source, index) => (
              <li key={index}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}