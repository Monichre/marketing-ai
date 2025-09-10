'use client'

import {useState, useEffect, useRef} from 'react'
import {
  MessageCircle,
  Sparkles,
  Wrench,
  Plus,
  Mic,
  User,
  Send,
} from 'lucide-react'
import {TabBar, Tab} from './tab-bar'
import {Button} from '@/components/ui/button'
import {ContextAwareAssistant} from '@/components/assistant-ui/context-aware-assistant'
import {ApplicationContext} from '@/lib/ai/providers/assistant-context'
import { useChat } from '@ai-sdk/react'

export interface RightSidebarProps {
  className?: string
  children?: React.ReactNode
  context?: ApplicationContext
}

export const RightSidebar = ({
  className = '',
  children,
  context,
}: RightSidebarProps) => {
  const [activeTab, setActiveTab] = useState('chat')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const tabs: Tab[] = [
    {id: 'chat', label: 'Chat', icon: MessageCircle},
    {id: 'ai', label: 'AI', icon: Sparkles},
    {id: 'tools', label: 'Tools', icon: Wrench},
  ]

  // Initialize chat hook for the "Chat" tab
  const {messages, input, handleInputChange, handleSubmit, isLoading} = useChat(
    {
      api: '/api/chat',
      initialMessages: [],
    }
  )

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({behavior: 'smooth'})
  }, [messages, isLoading])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'chat':
        return (
          <div className='flex flex-col h-full'>
            {/* Chat Header */}
            <div className='p-4 border-b border-gray-700 bg-gray-900'>
              <h3 className='font-medium text-gray-900 dark:text-gray-100'>
                AI Chat
              </h3>
            </div>

            {/* Chat Messages Area */}
            <div className='flex-1 overflow-y-auto bg-gray-900'>
              {messages.length === 0 ? (
                <div className='flex flex-col items-center justify-center h-full p-6'>
                  <div className='w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-4 shadow-lg'>
                    <MessageCircle className='w-8 h-8 text-white' />
                  </div>
                  <h3 className='text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2'>
                    AI Assistant
                  </h3>
                  <p className='text-sm text-gray-600 dark:text-gray-400 text-center max-w-xs'>
                    Start a conversation with your intelligent assistant
                  </p>
                </div>
              ) : (
                <div className='p-6 space-y-6'>
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-4 ${
                        message.role === 'user'
                          ? 'justify-end'
                          : 'justify-start'
                      }`}
                    >
                      {message.role === 'assistant' && (
                        <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-md'>
                          <span className='text-sm font-bold text-white'>
                            AI
                          </span>
                        </div>
                      )}
                      <div
                        className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm shadow-sm ${
                          message.role === 'user'
                            ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-br-md'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-md'
                        }`}
                      >
                        <div className='leading-relaxed whitespace-pre-wrap'>
                          {message.content}
                        </div>
                      </div>
                      {message.role === 'user' && (
                        <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-md'>
                          <User className='w-5 h-5 text-white' />
                        </div>
                      )}
                    </div>
                  ))}
                  {isLoading && (
                    <div className='flex gap-4 justify-start'>
                      <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-md'>
                        <span className='text-sm font-bold text-white'>AI</span>
                      </div>
                      <div className='bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm'>
                        <div className='flex items-center gap-1'>
                          <div className='w-2 h-2 bg-gray-500 rounded-full animate-pulse'></div>
                          <div
                            className='w-2 h-2 bg-gray-500 rounded-full animate-pulse'
                            style={{animationDelay: '0.2s'}}
                          ></div>
                          <div
                            className='w-2 h-2 bg-gray-500 rounded-full animate-pulse'
                            style={{animationDelay: '0.4s'}}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Message Input */}
            <div className='p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-900'>
              <form onSubmit={handleSubmit} className='relative'>
                <textarea
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  placeholder='Ask me anything...'
                  className='w-full p-4 pr-14 rounded-xl resize-none text-sm min-h-[52px] max-h-32 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:focus:bg-gray-750 transition-all duration-200 shadow-sm'
                  rows={1}
                  disabled={isLoading}
                />
                <div className='absolute right-3 bottom-3'>
                  <Button
                    type='submit'
                    size='sm'
                    className={`h-9 w-9 p-0 rounded-lg transition-all duration-200 shadow-sm ${
                      input.trim() && !isLoading
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                    }`}
                    disabled={isLoading || !input.trim()}
                  >
                    <Send className='w-4 h-4' />
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )

      case 'ai':
        return (
          <div className='h-full bg-gray-50 dark:bg-gray-950'>
            {context ? (
              <ContextAwareAssistant context={context} />
            ) : (
              <div className='flex flex-col items-center justify-center h-full p-8'>
                <div className='w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center mb-3'>
                  <Sparkles className='w-6 h-6 text-purple-600 dark:text-purple-400' />
                </div>
                <h3 className='text-sm font-medium text-gray-900 dark:text-gray-100 mb-1'>
                  Context-Aware Assistant
                </h3>
                <p className='text-xs text-gray-500 dark:text-gray-400 text-center'>
                  Loading your personalized AI assistant...
                </p>
              </div>
            )}
          </div>
        )

      case 'tools':
        return (
          <div className='h-full bg-gray-50 dark:bg-gray-950'>
            <div className='flex flex-col items-center justify-center h-full p-8'>
              <div className='w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mb-3'>
                <Wrench className='w-6 h-6 text-green-600 dark:text-green-400' />
              </div>
              <h3 className='text-sm font-medium text-gray-900 dark:text-gray-100 mb-1'>
                Tools & Utilities
              </h3>
              <p className='text-xs text-gray-500 dark:text-gray-400 text-center'>
                Additional tools coming soon
              </p>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Tab Bar */}
      <TabBar tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Content */}
      <div className='flex-1 overflow-hidden'>{renderContent()}</div>

      {/* User Avatar Section */}
      <div className='p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-900 flex items-center gap-3'>
        <div className='w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center'>
          <User className='w-4 h-4 text-gray-600 dark:text-gray-400' />
        </div>
        <div className='flex-1'>
          <span className='text-sm font-medium text-gray-900 dark:text-gray-100'>
            User
          </span>
          <p className='text-xs text-gray-500 dark:text-gray-400'>Online</p>
        </div>
      </div>
      {children}
    </div>
  )
}
