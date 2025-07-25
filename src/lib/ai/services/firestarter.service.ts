import FirecrawlApp from '@mendable/firecrawl-js'
import { searchIndex } from '@/lib/upstash-search'
import { saveIndex } from '@/lib/storage'
import { serverConfig as config } from '@/firestarter.config'
import { streamText } from 'ai'
import { groq } from '@ai-sdk/groq'
import { openai } from '@ai-sdk/openai'
import { anthropic } from '@ai-sdk/anthropic'
import { v4 as uuidv4 } from 'uuid'

// Types
export interface ChatbotCreateInput {
  url: string
  limit?: number
  includePaths?: string[]
  excludePaths?: string[]
  scrapeOptions?: {
    formats?: ('markdown' | 'html')[]
    maxAge?: number
  }
}

export interface ChatbotQueryInput {
  namespace: string
  query: string
  stream?: boolean
  messages?: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>
}

export interface ChatbotInfo {
  id: string
  namespace: string
  url: string
  title: string
  status: 'crawling' | 'ready' | 'error'
  crawlStats: {
    pagesIndexed: number
    totalTokens: number
    crawlDuration?: number
  }
  createdAt: string
  jobId?: string
  error?: string
}

export interface CrawlJob {
  id: string
  status: 'pending' | 'crawling' | 'completed' | 'failed'
  current: number
  total: number
  pagesProcessed: string[]
  creditsUsed: number
  chatbot?: ChatbotInfo
  error?: string
}

export interface QueryResult {
  answer: string
  sources: Array<{
    url: string
    title: string
    snippet: string
  }>
  streaming?: boolean
}

// Service class
export class FirestarterService {
  private firecrawl: FirecrawlApp | null = null
  private jobs = new Map<string, CrawlJob>()
  private chatbots = new Map<string, ChatbotInfo>()

  constructor(private apiKey: string) {
    this.firecrawl = new FirecrawlApp({ apiKey })
  }

  // Create chatbot with crawling
  async createChatbot(input: ChatbotCreateInput): Promise<{ jobId: string; chatbot: ChatbotInfo }> {
    // Check if creation is disabled
    if (!config.features.enableCreation) {
      throw new Error('Chatbot creation is currently disabled')
    }

    const { url, limit = config.crawling.defaultLimit, includePaths, excludePaths, scrapeOptions } = input

    // Generate unique identifiers
    const jobId = uuidv4()
    const baseNamespace = new URL(url).hostname.replace(/\./g, '-')
    const timestamp = Date.now()
    const namespace = `${baseNamespace}-${timestamp}`
    const chatbotId = uuidv4()

    // Initialize chatbot
    const chatbot: ChatbotInfo = {
      id: chatbotId,
      namespace,
      url,
      title: new URL(url).hostname.replace(/^www\./, ''),
      status: 'crawling',
      crawlStats: {
        pagesIndexed: 0,
        totalTokens: 0,
      },
      createdAt: new Date().toISOString(),
      jobId,
    }

    // Initialize job
    const job: CrawlJob = {
      id: jobId,
      status: 'crawling',
      current: 0,
      total: limit,
      pagesProcessed: [],
      creditsUsed: 0,
    }

    this.jobs.set(jobId, job)
    this.chatbots.set(chatbotId, chatbot)

    // Start crawling asynchronously
    this.startCrawling(jobId, chatbotId, input)

    return { jobId, chatbot }
  }

  // Start crawling process
  private async startCrawling(jobId: string, chatbotId: string, input: ChatbotCreateInput) {
    const job = this.jobs.get(jobId)
    const chatbot = this.chatbots.get(chatbotId)
    
    if (!job || !chatbot || !this.firecrawl) {
      return
    }

    try {
      const { url, limit = config.crawling.defaultLimit, includePaths, excludePaths, scrapeOptions } = input

      // Prepare crawl options
      const crawlOptions: any = {
        limit,
        scrapeOptions: {
          formats: scrapeOptions?.formats || ['markdown', 'html'],
          maxAge: scrapeOptions?.maxAge || config.crawling.cacheMaxAge,
        },
      }

      if (includePaths?.length) {
        crawlOptions.includePaths = includePaths
      }
      if (excludePaths?.length) {
        crawlOptions.excludePaths = excludePaths
      }

      // Perform crawl
      const crawlResponse = await this.firecrawl.crawlUrl(url, crawlOptions)

      if (!crawlResponse.success || !crawlResponse.data) {
        throw new Error('Crawling failed')
      }

      // Store documents in Upstash Search
      const documents = crawlResponse.data.map((page: any, index: number) => {
        const fullContent = page.markdown || page.content || ''
        const title = page.metadata?.title || 'Untitled'
        const pageUrl = page.metadata?.sourceURL || page.url || ''
        const description = page.metadata?.description || page.metadata?.ogDescription || ''
        
        const searchableText = `namespace:${chatbot.namespace} ${title} ${description} ${fullContent}`.substring(0, 1000)
        
        return {
          id: `${chatbot.namespace}-${index}`,
          content: {
            text: searchableText,
            url: pageUrl,
            title: title
          },
          metadata: {
            namespace: chatbot.namespace,
            title: title,
            url: pageUrl,
            sourceURL: page.metadata?.sourceURL || page.url || '',
            crawlDate: new Date().toISOString(),
            pageTitle: page.metadata?.title,
            description: page.metadata?.description || page.metadata?.ogDescription,
            favicon: page.metadata?.favicon,
            ogImage: page.metadata?.ogImage || page.metadata?.['og:image'],
            fullContent: fullContent.substring(0, 5000)
          }
        }
      })

      // Store in batches
      const batchSize = 10
      for (let i = 0; i < documents.length; i += batchSize) {
        const batch = documents.slice(i, i + batchSize)
        await searchIndex.upsert(batch)
      }

      // Save index metadata
      const homepage = crawlResponse.data.find((page: any) => {
        const pageUrl = page.metadata?.sourceURL || page.url || ''
        return pageUrl === url || pageUrl === url + '/' || pageUrl === url.replace(/\/$/, '')
      }) || crawlResponse.data[0]

      await saveIndex({
        url,
        namespace: chatbot.namespace,
        pagesCrawled: crawlResponse.data.length,
        createdAt: new Date().toISOString(),
        metadata: {
          title: homepage?.metadata?.title,
          description: homepage?.metadata?.description || homepage?.metadata?.ogDescription,
          favicon: homepage?.metadata?.favicon,
          ogImage: homepage?.metadata?.ogImage || homepage?.metadata?.['og:image']
        }
      })

      // Update job and chatbot status
      job.status = 'completed'
      job.current = documents.length
      job.pagesProcessed = documents.map(d => d.metadata.url)
      job.creditsUsed = documents.length
      job.chatbot = chatbot

      chatbot.status = 'ready'
      chatbot.crawlStats = {
        pagesIndexed: documents.length,
        totalTokens: documents.reduce((sum, doc) => sum + doc.content.text.length, 0),
        crawlDuration: Date.now() - new Date(chatbot.createdAt).getTime(),
      }

      this.jobs.set(jobId, job)
      this.chatbots.set(chatbotId, chatbot)

    } catch (error) {
      console.error('Crawling error:', error)
      
      job.status = 'failed'
      job.error = error instanceof Error ? error.message : 'Unknown error'
      
      chatbot.status = 'error'
      chatbot.error = error instanceof Error ? error.message : 'Unknown error'
      
      this.jobs.set(jobId, job)
      this.chatbots.set(chatbotId, chatbot)
    }
  }

  // Get job status
  async getJobStatus(jobId: string): Promise<CrawlJob | null> {
    return this.jobs.get(jobId) || null
  }

  // Query chatbot
  async queryChatbot(input: ChatbotQueryInput): Promise<QueryResult | ReadableStream> {
    const { namespace, query, stream = false, messages } = input

    // Extract query from messages if provided
    let actualQuery = query
    if (!actualQuery && messages?.length) {
      const lastUserMessage = messages.filter(m => m.role === 'user').pop()
      actualQuery = lastUserMessage?.content || query
    }

    if (!actualQuery) {
      throw new Error('Query is required')
    }

    // Search for documents
    const searchResults = await searchIndex.search({
      query: `${actualQuery} ${namespace}`,
      limit: config.search.maxResults,
      reranking: true
    })

    // Filter by namespace
    const documents = searchResults.filter(doc => doc.metadata?.namespace === namespace)

    if (documents.length === 0) {
      const result: QueryResult = {
        answer: "I don't have any indexed content for this website. Please make sure the website has been crawled first.",
        sources: []
      }
      return result
    }

    // Prepare context
    const contextDocs = documents.slice(0, config.search.maxContextDocs)
    const context = contextDocs
      .map(doc => {
        const content = doc.metadata?.fullContent || doc.content?.text || ''
        return content.substring(0, config.search.maxContextLength)
      })
      .filter(Boolean)
      .join('\n\n---\n\n')

    // Prepare sources
    const sources = documents.map(doc => ({
      url: doc.metadata?.url || '',
      title: doc.metadata?.title || 'Untitled',
      snippet: (doc.metadata?.fullContent || doc.content?.text || '').substring(0, config.search.snippetLength) + '...'
    }))

    // Get AI model
    const model = this.getAIModel()
    
    const systemPrompt = config.ai.systemPrompt
    const userPrompt = `Question: ${actualQuery}\n\nRelevant content from the website:\n${context}\n\nPlease provide a comprehensive answer based on this information.`

    if (stream) {
      // Return streaming response
      const result = await streamText({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: config.ai.temperature,
        maxTokens: config.ai.maxTokens
      })

      return this.createStreamWithSources(result.textStream, sources)
    } else {
      // Return complete response
      const result = await streamText({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: config.ai.temperature,
        maxTokens: config.ai.maxTokens
      })

      let answer = ''
      for await (const textPart of result.textStream) {
        answer += textPart
      }

      return { answer, sources }
    }
  }

  // Get AI model
  private getAIModel() {
    if (process.env.GROQ_API_KEY) {
      return groq('meta-llama/llama-4-scout-17b-16e-instruct')
    }
    if (process.env.OPENAI_API_KEY) {
      return openai('gpt-4o')
    }
    if (process.env.ANTHROPIC_API_KEY) {
      return anthropic('claude-3-5-sonnet-20241022')
    }
    throw new Error('No AI provider configured')
  }

  // Create stream with sources
  private createStreamWithSources(textStream: AsyncIterable<string>, sources: any[]): ReadableStream {
    const encoder = new TextEncoder()
    
    return new ReadableStream({
      async start(controller) {
        // Send sources first
        const sourcesData = { sources }
        const sourcesLine = `8:${JSON.stringify(sourcesData)}\n`
        controller.enqueue(encoder.encode(sourcesLine))
        
        // Stream the text
        try {
          for await (const textPart of textStream) {
            const escaped = JSON.stringify(textPart)
            controller.enqueue(encoder.encode(`0:${escaped}\n`))
          }
        } catch (error) {
          console.error('Stream processing failed:', error)
        }
        
        controller.close()
      }
    })
  }

  // List chatbots
  async listChatbots(): Promise<ChatbotInfo[]> {
    return Array.from(this.chatbots.values())
  }

  // Get chatbot
  async getChatbot(chatbotId: string): Promise<ChatbotInfo | null> {
    return this.chatbots.get(chatbotId) || null
  }

  // Delete chatbot
  async deleteChatbot(chatbotId: string): Promise<boolean> {
    const chatbot = this.chatbots.get(chatbotId)
    if (!chatbot) {
      return false
    }

    // TODO: Delete from Upstash Search
    // TODO: Delete from storage

    this.chatbots.delete(chatbotId)
    return true
  }

  // Debug search
  async debugSearch(namespace?: string): Promise<any> {
    const results: any = {}
    
    if (namespace) {
      try {
        const namespaceSearch = await searchIndex.search({
          query: '*',
          filter: `metadata.namespace = "${namespace}"`,
          limit: 10
        })
        results.namespaceSearch = {
          count: namespaceSearch.length,
          items: namespaceSearch
        }
      } catch (e) {
        results.namespaceSearchError = e instanceof Error ? e.message : String(e)
      }
    }
    
    try {
      const allSearch = await searchIndex.search({
        query: namespace || 'test',
        limit: 10
      })
      results.allSearch = {
        count: allSearch.length,
        items: allSearch
      }
    } catch (e) {
      results.allSearchError = e instanceof Error ? e.message : String(e)
    }
    
    return results
  }
}