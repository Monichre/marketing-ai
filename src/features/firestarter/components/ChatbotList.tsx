'use client'

import {useState} from 'react'
import {Chatbot} from '../lib/types'
import {ChatbotCard} from './ChatbotCard'
import {ScrollArea} from '@/components/ui/scroll-area'
import {Input} from '@/components/ui/input'
import {Bot, Search} from 'lucide-react'

interface ChatbotListProps {
  chatbots: Chatbot[]
  selectedChatbot?: Chatbot | null
  onSelectChatbot: (chatbot: Chatbot) => void
  onDeleteChatbot?: (id: string) => void
}

export function ChatbotList({
  chatbots,
  selectedChatbot,
  onSelectChatbot,
  onDeleteChatbot,
}: ChatbotListProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredChatbots = chatbots.filter(
    (chatbot) =>
      chatbot.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chatbot.url.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className='flex flex-col h-full'>
      <div className='p-4 border-b'>
        <h3 className='text-lg font-semibold mb-3 flex items-center gap-2'>
          <Bot className='h-5 w-5' />
          Your Chatbots
        </h3>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
          <Input
            type='search'
            placeholder='Search chatbots...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='pl-9'
          />
        </div>
      </div>

      <ScrollArea className='flex-1'>
        <div className='p-4 space-y-3'>
          {filteredChatbots.length === 0 ? (
            <div className='text-center py-8 text-muted-foreground'>
              {searchQuery ? 'No chatbots found' : 'No chatbots created yet'}
            </div>
          ) : (
            filteredChatbots.map((chatbot) => (
              <ChatbotCard
                key={chatbot.id}
                chatbot={chatbot}
                onSelect={onSelectChatbot}
                onDelete={onDeleteChatbot}
                isSelected={selectedChatbot?.id === chatbot.id}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
