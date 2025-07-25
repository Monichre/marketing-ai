'use client'

import {ThreeColumnLayout} from '@/components/layout/three-column-layout'
import {LeftSidebar} from '@/components/layout/left-sidebar'
import {RightSidebar} from '@/components/layout/right-sidebar'
import {ChatbotCreator} from '@/features/firestarter/components/ChatbotCreator'
import {ChatbotList} from '@/features/firestarter/components/ChatbotList'
import {ChatInterface} from '@/features/firestarter/components/ChatInterface'
import {ApiKeySetup} from '@/features/firestarter/components/ApiKeySetup'
import {useFirestarter} from '@/features/firestarter/hooks/useFirestarter'
import {useState, useEffect} from 'react'

export default function AIChatbotsPage() {
  const {
    chatbots,
    activeChatbot,
    isLoading,
    createChatbot,
    deleteChatbot,
    selectChatbot,
    refreshChatbots,
  } = useFirestarter()

  const [selectedChatbotId, setSelectedChatbotId] = useState<string | null>(
    null
  )
  const [hasApiKeys, setHasApiKeys] = useState(false)

  useEffect(() => {
    // Check if API keys are available
    const checkApiKeys = () => {
      const firecrawlKey =
        localStorage.getItem('firecrawl_api_key') ||
        process.env.FIRECRAWL_API_KEY
      const openaiKey =
        localStorage.getItem('openai_api_key') || process.env.OPENAI_API_KEY
      setHasApiKeys(!!(firecrawlKey && openaiKey))
    }

    checkApiKeys()
  }, [])

  const handleSelectChatbot = (id: string) => {
    setSelectedChatbotId(id)
    selectChatbot(id)
  }

  return (
    <ThreeColumnLayout
      leftSidebar={<LeftSidebar />}
      centerContent={
        <div className='flex flex-col h-full w-full'>
          {/* Center content container with proper padding from spec */}
          <div className='flex-1 flex flex-col justify-end px-10 py-[60px]'>
            <div className='w-full max-w-4xl mx-auto flex flex-col'>
              <div className='text-center mb-8'>
                <h1 className='text-4xl font-semibold tracking-tight mb-2 text-[var(--text-primary)]'>
                  AI Chatbots
                </h1>
                <p className='text-base text-[var(--text-secondary)]'>
                  Create instant AI chatbots from any website
                </p>
              </div>

              {!hasApiKeys ? (
                <ApiKeySetup onKeysConfigured={() => setHasApiKeys(true)} />
              ) : !selectedChatbotId ? (
                <div className='flex-1 flex flex-col gap-8'>
                  <ChatbotCreator
                    onChatbotCreated={(chatbot) => {
                      handleSelectChatbot(chatbot.id)
                    }}
                  />

                  <div className='flex-1'>
                    <ChatbotList
                      chatbots={chatbots}
                      isLoading={isLoading}
                      onSelectChatbot={handleSelectChatbot}
                      onDeleteChatbot={deleteChatbot}
                      onRefresh={refreshChatbots}
                    />
                  </div>
                </div>
              ) : (
                <div className='flex-1 flex flex-col'>
                  <button
                    onClick={() => setSelectedChatbotId(null)}
                    className='mb-4 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors self-start'
                  >
                    ← Back to chatbots
                  </button>

                  {activeChatbot && (
                    <ChatInterface
                      chatbot={activeChatbot}
                      onClose={() => setSelectedChatbotId(null)}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      }
      rightSidebar={<RightSidebar />}
      showLeftSidebar={true}
      showRightSidebar={true}
      leftSidebarWidth={256}
      rightSidebarWidth={516}
      collapsible={true}
      minCenterWidth={400}
      centerContentClassName='bg-[var(--bg-primary)]'
    />
  )
}
