'use client'

import {useMemo} from 'react'
import {AssistantRuntimeProvider} from '@assistant-ui/react'
import {useChatRuntime} from '@assistant-ui/react-ai-sdk'
import {Thread} from '@/components/assistant-ui/thread'
import {
  ApplicationContext,
  getContextualSystemMessage,
} from '@/lib/ai/providers/assistant-context'

interface ContextAwareAssistantProps {
  context: ApplicationContext
  className?: string
}

export function ContextAwareAssistant({
  context,
  className = '',
}: ContextAwareAssistantProps) {
  const systemMessage = useMemo(() => {
    return getContextualSystemMessage(context)
  }, [context])

  const runtime = useChatRuntime({
    api: '/api/chat',
    initialMessages: [
      {
        id: 'system',
        role: 'system',
        content: systemMessage,
      },
    ],
  })

  return (
    <div className={`h-full ${className}`}>
      <AssistantRuntimeProvider runtime={runtime}>
        <Thread />
      </AssistantRuntimeProvider>
    </div>
  )
}
