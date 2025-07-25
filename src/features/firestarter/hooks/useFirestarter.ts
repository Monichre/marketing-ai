'use client'

import { useState, useEffect, useCallback } from 'react'
import { Chatbot } from '../lib/types'
import { storage } from '../lib/storage'
import { api } from '../lib/api'
import { toast } from 'sonner'

export function useFirestarter() {
  const [chatbots, setChatbots] = useState<Chatbot[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Load chatbots on mount
  const loadChatbots = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const bots = await storage.getChatbots()
      setChatbots(bots)
    } catch (error: any) {
      console.error('Error loading chatbots:', error)
      setError(error.message || 'Failed to load chatbots')
    } finally {
      setIsLoading(false)
    }
  }, [])
  
  useEffect(() => {
    loadChatbots()
  }, [loadChatbots])
  
  // Create a new chatbot
  const createChatbot = useCallback(async (chatbot: Chatbot) => {
    try {
      await storage.saveChatbot(chatbot)
      setChatbots(prev => [chatbot, ...prev])
      return chatbot
    } catch (error: any) {
      console.error('Error creating chatbot:', error)
      throw error
    }
  }, [])
  
  // Update a chatbot
  const updateChatbot = useCallback(async (id: string, updates: Partial<Chatbot>) => {
    try {
      const updated = await storage.updateChatbot(id, updates)
      if (updated) {
        setChatbots(prev => prev.map(bot => bot.id === id ? updated : bot))
        return updated
      }
      return null
    } catch (error: any) {
      console.error('Error updating chatbot:', error)
      throw error
    }
  }, [])
  
  // Delete a chatbot
  const deleteChatbot = useCallback(async (id: string) => {
    try {
      const success = await storage.deleteChatbot(id)
      if (success) {
        setChatbots(prev => prev.filter(bot => bot.id !== id))
        toast.success('Chatbot deleted')
      }
      return success
    } catch (error: any) {
      console.error('Error deleting chatbot:', error)
      toast.error('Failed to delete chatbot')
      return false
    }
  }, [])
  
  // Get a specific chatbot
  const getChatbot = useCallback((id: string) => {
    return chatbots.find(bot => bot.id === id)
  }, [chatbots])
  
  // Check API keys
  const checkApiKeys = useCallback(async () => {
    try {
      const hasFirecrawl = !!(
        process.env.NEXT_PUBLIC_FIRECRAWL_API_KEY ||
        (typeof window !== 'undefined' && localStorage.getItem('firecrawl_api_key'))
      )
      
      const hasOpenAI = !!(
        process.env.NEXT_PUBLIC_OPENAI_API_KEY ||
        (typeof window !== 'undefined' && localStorage.getItem('openai_api_key'))
      )
      
      const hasUpstash = !!(
        process.env.NEXT_PUBLIC_UPSTASH_SEARCH_REST_URL &&
        process.env.NEXT_PUBLIC_UPSTASH_SEARCH_REST_TOKEN
      )
      
      return {
        firecrawl: hasFirecrawl,
        openai: hasOpenAI,
        upstash: hasUpstash,
        allPresent: hasFirecrawl && hasOpenAI && hasUpstash,
      }
    } catch (error) {
      console.error('Error checking API keys:', error)
      return {
        firecrawl: false,
        openai: false,
        upstash: false,
        allPresent: false,
      }
    }
  }, [])
  
  return {
    chatbots,
    isLoading,
    error,
    createChatbot,
    updateChatbot,
    deleteChatbot,
    getChatbot,
    loadChatbots,
    checkApiKeys,
  }
} 