import { Chatbot } from './types'
import { FIRESTARTER_CONFIG } from '../config'

// Simple in-memory cache for development
const memoryCache = new Map<string, Chatbot[]>()

export const storage = {
  async saveChatbot(chatbot: Chatbot): Promise<Chatbot> {
    if (process.env.DATABASE_URL) {
      // TODO: Implement Prisma integration
      // return await prisma.chatbot.create({ data: chatbot })
      console.log('Database storage not implemented yet, using localStorage')
    }
    
    // Use localStorage for now
    if (typeof window !== 'undefined') {
      const chatbots = await this.getChatbots()
      const existingIndex = chatbots.findIndex(c => c.id === chatbot.id)
      
      if (existingIndex >= 0) {
        chatbots[existingIndex] = chatbot
      } else {
        chatbots.push(chatbot)
      }
      
      localStorage.setItem(FIRESTARTER_CONFIG.storage.localStorageKey, JSON.stringify(chatbots))
      memoryCache.set('chatbots', chatbots)
      return chatbot
    }
    
    // Server-side: use memory cache
    const chatbots = memoryCache.get('chatbots') || []
    const existingIndex = chatbots.findIndex(c => c.id === chatbot.id)
    
    if (existingIndex >= 0) {
      chatbots[existingIndex] = chatbot
    } else {
      chatbots.push(chatbot)
    }
    
    memoryCache.set('chatbots', chatbots)
    return chatbot
  },
  
  async getChatbots(): Promise<Chatbot[]> {
    if (process.env.DATABASE_URL) {
      // TODO: Implement Prisma integration
      // return await prisma.chatbot.findMany({ orderBy: { createdAt: 'desc' } })
      console.log('Database storage not implemented yet, using localStorage')
    }
    
    // Use localStorage for now
    if (typeof window !== 'undefined') {
      const cached = memoryCache.get('chatbots')
      if (cached) return cached
      
      const stored = localStorage.getItem(FIRESTARTER_CONFIG.storage.localStorageKey)
      const chatbots = stored ? JSON.parse(stored) : []
      memoryCache.set('chatbots', chatbots)
      return chatbots
    }
    
    // Server-side: use memory cache
    return memoryCache.get('chatbots') || []
  },
  
  async getChatbot(id: string): Promise<Chatbot | null> {
    const chatbots = await this.getChatbots()
    return chatbots.find(c => c.id === id) || null
  },
  
  async getChatbotByNamespace(namespace: string): Promise<Chatbot | null> {
    const chatbots = await this.getChatbots()
    return chatbots.find(c => c.namespace === namespace) || null
  },
  
  async updateChatbot(id: string, updates: Partial<Chatbot>): Promise<Chatbot | null> {
    const chatbot = await this.getChatbot(id)
    if (!chatbot) return null
    
    const updated = { ...chatbot, ...updates }
    await this.saveChatbot(updated)
    return updated
  },
  
  async updateChatbotStatus(id: string, status: Chatbot['status'], error?: string): Promise<void> {
    await this.updateChatbot(id, { status, error })
  },
  
  async deleteChatbot(id: string): Promise<boolean> {
    if (process.env.DATABASE_URL) {
      // TODO: Implement Prisma integration
      // await prisma.chatbot.delete({ where: { id } })
      console.log('Database storage not implemented yet, using localStorage')
    }
    
    const chatbots = await this.getChatbots()
    const filtered = chatbots.filter(c => c.id !== id)
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(FIRESTARTER_CONFIG.storage.localStorageKey, JSON.stringify(filtered))
    }
    
    memoryCache.set('chatbots', filtered)
    return filtered.length < chatbots.length
  },
  
  // Chat messages storage
  async saveChatHistory(namespace: string, messages: any[]): Promise<void> {
    if (typeof window !== 'undefined') {
      const key = `${FIRESTARTER_CONFIG.storage.namespace}_chat_${namespace}`
      localStorage.setItem(key, JSON.stringify(messages))
    }
  },
  
  async getChatHistory(namespace: string): Promise<any[]> {
    if (typeof window !== 'undefined') {
      const key = `${FIRESTARTER_CONFIG.storage.namespace}_chat_${namespace}`
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : []
    }
    return []
  },
  
  async clearChatHistory(namespace: string): Promise<void> {
    if (typeof window !== 'undefined') {
      const key = `${FIRESTARTER_CONFIG.storage.namespace}_chat_${namespace}`
      localStorage.removeItem(key)
    }
  },
} 