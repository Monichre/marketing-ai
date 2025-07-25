import { CSVRow, EnrichmentField } from '@/lib/ai/types'

export interface ApplicationContext {
  // Current mode being used
  currentMode: 'fire-enrich' | 'open-researcher' | 'firestarter'

  // Fire Enrich state
  fireEnrich: {
    step: 'upload' | 'setup' | 'enrichment'
    csvData: {
      rows: CSVRow[]
      columns: string[]
    } | null
    emailColumn: string
    selectedFields: EnrichmentField[]
    isProcessing: boolean
  }

  // Open Researcher state
  openResearcher: {
    isSearching: boolean
    currentQuery: string
    searchResults: any[]
    isThinking: boolean
  }

  // Firestarter state
  firestarter: {
    chatbots: any[]
    selectedChatbot: any | null
    isCreating: boolean
    currentView: 'list' | 'create' | 'chat'
  }

  // API Keys state
  apiKeys: {
    firecrawl: string
    openai: string
    hasValidKeys: boolean
  }

  // Layout state
  layout: {
    showLeftSidebar: boolean
    showRightSidebar: boolean
  }

  // User preferences
  preferences: {
    theme: 'light' | 'dark'
    language: string
  }
}

export const createApplicationContext = ( pageState: any ): ApplicationContext => {
  return {
    currentMode: pageState.currentMode || 'fire-enrich',
    fireEnrich: {
      step: pageState.step || 'upload',
      csvData: pageState.csvData || null,
      emailColumn: pageState.emailColumn || '',
      selectedFields: pageState.selectedFields || [],
      isProcessing: false
    },
    openResearcher: {
      isSearching: false,
      currentQuery: '',
      searchResults: [],
      isThinking: false
    },
    firestarter: {
      chatbots: [],
      selectedChatbot: null,
      isCreating: false,
      currentView: 'list'
    },
    apiKeys: {
      firecrawl: pageState.firecrawlApiKey || '',
      openai: pageState.openaiApiKey || '',
      hasValidKeys: !pageState.showApiKeyModal
    },
    layout: {
      showLeftSidebar: pageState.showLeftSidebar || true,
      showRightSidebar: pageState.showRightSidebar || true
    },
    preferences: {
      theme: 'dark',
      language: 'en'
    }
  }
}

export const getContextualSystemMessage = ( context: ApplicationContext ): string => {
  const { currentMode, fireEnrich, openResearcher, firestarter, apiKeys } = context

  let systemMessage = `You are a helpful AI assistant integrated into a marketing AI application. You have full context about what the user is currently doing.

CURRENT MODE: ${currentMode}
`

  if ( currentMode === 'fire-enrich' ) {
    systemMessage += `
FIRE ENRICH CONTEXT:
- Current step: ${fireEnrich.step}
- CSV data: ${fireEnrich.csvData ? `${fireEnrich.csvData.rows.length} rows, ${fireEnrich.csvData.columns.length} columns` : 'None uploaded'}
- Email column: ${fireEnrich.emailColumn || 'Not selected'}
- Selected fields: ${fireEnrich.selectedFields.length} fields selected
- Processing: ${fireEnrich.isProcessing ? 'Yes' : 'No'}

You can help the user with:
- Understanding their CSV data structure
- Suggesting appropriate enrichment fields
- Explaining the enrichment process
- Troubleshooting data issues
- Providing insights about the data quality
`
  } else if ( currentMode === 'open-researcher' ) {
    systemMessage += `
OPEN RESEARCHER CONTEXT:
- Currently searching: ${openResearcher.isSearching ? 'Yes' : 'No'}
- Current query: ${openResearcher.currentQuery || 'None'}
- Search results: ${openResearcher.searchResults.length} results
- Thinking: ${openResearcher.isThinking ? 'Yes' : 'No'}

You can help the user with:
- Refining research queries
- Analyzing search results
- Suggesting research approaches
- Providing context about research findings
- Helping with follow-up questions
`
  } else if ( currentMode === 'firestarter' ) {
    systemMessage += `
FIRESTARTER CONTEXT:
- Available chatbots: ${firestarter.chatbots.length} chatbots
- Selected chatbot: ${firestarter.selectedChatbot?.title || 'None'}
- Creating new chatbot: ${firestarter.isCreating ? 'Yes' : 'No'}
- Current view: ${firestarter.currentView}

You can help the user with:
- Creating new chatbots from websites
- Managing existing chatbots
- Optimizing chatbot performance
- Understanding chatbot capabilities
- Troubleshooting chatbot issues
`
  }

  systemMessage += `
API KEYS STATUS:
- Firecrawl: ${apiKeys.firecrawl ? 'Available' : 'Not set'}
- OpenAI: ${apiKeys.openai ? 'Available' : 'Not set'}
- Valid keys: ${apiKeys.hasValidKeys ? 'Yes' : 'No'}

GENERAL CAPABILITIES:
- You can see exactly what the user is working on
- You can provide contextual help and suggestions
- You can explain features and functionality
- You can help troubleshoot issues
- You can suggest best practices
- You can provide insights based on the current context

Be helpful, contextual, and specific to what the user is currently doing. If they ask about something not related to their current work, you can still help but try to relate it back to their current context when possible.
`

  return systemMessage
}