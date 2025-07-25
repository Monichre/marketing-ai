'use client'

import {useState, useEffect, useRef} from 'react'
import {Chatbot, ChatMessage} from '../lib/types'
import {api} from '../lib/api'
import {storage} from '../lib/storage'
import {formatTimestamp, generateId} from '../lib/utils'
import {FIRESTARTER_CONFIG} from '../config'
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card'
import {Button} from '@/components/ui/button'
import {Textarea} from '@/components/ui/textarea'
import {ScrollArea} from '@/components/ui/scroll-area'
import {Avatar, AvatarFallback} from '@/components/ui/avatar'
import {Bot, Send, User, Loader2, ExternalLink} from 'lucide-react'
import {toast} from 'sonner'

interface ChatInterfaceProps {
  chatbot: Chatbot
}

export function ChatInterface({chatbot}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Load chat history on mount
  useEffect(() => {
    const loadHistory = async () => {
      const history = await storage.getChatHistory(chatbot.namespace)
      if (history.length > 0) {
        setMessages(history)
      }
    }
    loadHistory()
  }, [chatbot.namespace])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  // Save messages to storage whenever they change
  useEffect(() => {
    if (messages.length > 0) {
      storage.saveChatHistory(chatbot.namespace, messages)
    }
  }, [messages, chatbot.namespace])

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    // Create assistant message placeholder
    const assistantMessage: ChatMessage = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, assistantMessage])

    try {
      // Query the chatbot
      const response = await api.queryChatbot({
        namespace: chatbot.namespace,
        question: userMessage.content,
        stream: FIRESTARTER_CONFIG.ui.streamingEnabled,
      })

      if (FIRESTARTER_CONFIG.ui.streamingEnabled) {
        // Handle streaming response
        let fullContent = ''
        for await (const chunk of api.streamResponse(response)) {
          fullContent += chunk
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessage.id
                ? {...msg, content: fullContent}
                : msg
            )
          )
        }
      } else {
        // Handle non-streaming response
        const data = await response.json()
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessage.id
              ? {
                  ...msg,
                  content: data.answer || 'Sorry, I could not find an answer.',
                }
              : msg
          )
        )
      }

      // Update last used timestamp
      await storage.updateChatbot(chatbot.id, {
        lastUsed: new Date().toISOString(),
      })
    } catch (error: any) {
      console.error('Error querying chatbot:', error)
      toast.error(error.message || 'Failed to get response')

      // Update assistant message with error
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessage.id
            ? {
                ...msg,
                content: 'Sorry, I encountered an error. Please try again.',
              }
            : msg
        )
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className='flex flex-col h-full'>
      <Card className='flex-1 flex flex-col'>
        <CardHeader className='border-b'>
          <CardTitle className='flex items-center justify-between'>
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
                <Bot className='h-5 w-5' />
              )}
              <span>{chatbot.title}</span>
            </div>
            <a
              href={chatbot.url}
              target='_blank'
              rel='noopener noreferrer'
              className='text-sm text-muted-foreground hover:text-primary flex items-center gap-1'
            >
              <ExternalLink className='h-3 w-3' />
              Visit site
            </a>
          </CardTitle>
        </CardHeader>

        <CardContent className='flex-1 flex flex-col p-0'>
          <ScrollArea className='flex-1 p-4' ref={scrollAreaRef}>
            <div className='space-y-4'>
              {messages.length === 0 ? (
                <div className='text-center py-8 text-muted-foreground'>
                  <Bot className='h-12 w-12 mx-auto mb-4 opacity-20' />
                  <p>Start a conversation about {chatbot.title}</p>
                  <p className='text-sm mt-2'>
                    I can answer questions based on the content from{' '}
                    {chatbot.url}
                  </p>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {message.role === 'assistant' && (
                      <Avatar className='h-8 w-8'>
                        <AvatarFallback>
                          <Bot className='h-4 w-4' />
                        </AvatarFallback>
                      </Avatar>
                    )}

                    <div
                      className={`rounded-lg px-4 py-2 max-w-[80%] ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <p className='whitespace-pre-wrap'>{message.content}</p>
                      <p className='text-xs opacity-70 mt-1'>
                        {formatTimestamp(message.timestamp)}
                      </p>
                    </div>

                    {message.role === 'user' && (
                      <Avatar className='h-8 w-8'>
                        <AvatarFallback>
                          <User className='h-4 w-4' />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))
              )}

              {isLoading && messages[messages.length - 1]?.content === '' && (
                <div className='flex gap-3 justify-start'>
                  <Avatar className='h-8 w-8'>
                    <AvatarFallback>
                      <Bot className='h-4 w-4' />
                    </AvatarFallback>
                  </Avatar>
                  <div className='bg-muted rounded-lg px-4 py-2'>
                    <Loader2 className='h-4 w-4 animate-spin' />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className='border-t p-4'>
            <div className='flex gap-2'>
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder='Ask a question...'
                rows={1}
                className='resize-none'
                disabled={isLoading || chatbot.status !== 'ready'}
                maxLength={FIRESTARTER_CONFIG.ui.maxMessageLength}
              />
              <Button
                onClick={handleSendMessage}
                disabled={
                  !input.trim() || isLoading || chatbot.status !== 'ready'
                }
                size='icon'
              >
                {isLoading ? (
                  <Loader2 className='h-4 w-4 animate-spin' />
                ) : (
                  <Send className='h-4 w-4' />
                )}
              </Button>
            </div>
            {chatbot.status !== 'ready' && (
              <p className='text-xs text-muted-foreground mt-2'>
                Chatbot is {chatbot.status}. Please wait...
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
