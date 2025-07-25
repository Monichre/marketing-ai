'use client'

import {useState, useEffect} from 'react'
import {ChatbotCreator} from './components/ChatbotCreator'
import {ChatbotList} from './components/ChatbotList'
import {ChatInterface} from './components/ChatInterface'
import {useFirestarter} from './hooks/useFirestarter'
import {Chatbot} from './lib/types'
import {Button} from '@/components/ui/button'
import {Bot, Plus, ArrowLeft} from 'lucide-react'

export default function Firestarter() {
  const [currentView, setCurrentView] = useState<'list' | 'create' | 'chat'>('list')
  const [selectedChatbot, setSelectedChatbot] = useState<Chatbot | null>(null)
  const {chatbots, loadChatbots, deleteChatbot} = useFirestarter()

  useEffect(() => {
    loadChatbots()
  }, [loadChatbots])

  const handleCreateComplete = (chatbot: Chatbot) => {
    setSelectedChatbot(chatbot)
    setCurrentView('chat')
    loadChatbots()
  }

  const handleSelectChatbot = (chatbot: Chatbot) => {
    setSelectedChatbot(chatbot)
    setCurrentView('chat')
  }

  const handleDeleteChatbot = (id: string) => {
    if (selectedChatbot?.id === id) {
      setSelectedChatbot(null)
      setCurrentView('list')
    }
    deleteChatbot(id)
  }

  const handleBackToList = () => {
    setCurrentView('list')
    setSelectedChatbot(null)
  }

  const renderContent = () => {
    switch (currentView) {
      case 'create':
        return <ChatbotCreator onCreateComplete={handleCreateComplete} />
      case 'chat':
        return selectedChatbot ? (
          <ChatInterface chatbot={selectedChatbot} />
        ) : (
          <div className='flex items-center justify-center h-full'>
            <p className='text-muted-foreground'>No chatbot selected</p>
          </div>
        )
      default:
        return (
          <div className='flex flex-col h-full'>
            <div className='p-6 border-b'>
              <div className='flex items-center justify-between mb-4'>
                <div className='flex items-center gap-2'>
                  <Bot className='h-6 w-6' />
                  <h2 className='text-xl font-semibold'>Firestarter</h2>
                </div>
                <Button
                  onClick={() => setCurrentView('create')}
                  className='flex items-center gap-2'
                >
                  <Plus className='h-4 w-4' />
                  New Chatbot
                </Button>
              </div>
              <p className='text-sm text-muted-foreground'>
                Create instant AI chatbots from any website. Enter a URL and get a knowledgeable assistant.
              </p>
            </div>
            <div className='flex-1 overflow-hidden'>
              <ChatbotList
                chatbots={chatbots}
                selectedChatbot={selectedChatbot}
                onSelectChatbot={handleSelectChatbot}
                onDeleteChatbot={handleDeleteChatbot}
              />
            </div>
          </div>
        )
    }
  }

  return (
    <div className='h-full flex flex-col'>
      {/* Header with back button for non-list views */}
      {currentView !== 'list' && (
        <div className='p-4 border-b flex items-center gap-3'>
          <Button
            variant='ghost'
            size='sm'
            onClick={handleBackToList}
            className='flex items-center gap-2'
          >
            <ArrowLeft className='h-4 w-4' />
            Back to List
          </Button>
          <div className='flex items-center gap-2'>
            <Bot className='h-5 w-5' />
            <span className='font-medium'>
              {currentView === 'create' ? 'Create Chatbot' : selectedChatbot?.title || 'Chat'}
            </span>
          </div>
        </div>
      )}
      
      {/* Main content */}
      <div className='flex-1 overflow-hidden'>
        {renderContent()}
      </div>
    </div>
  )
}