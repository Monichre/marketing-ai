import { Company } from '@/lib/ai/types'

export interface IdentifiedCompetitor {
  name: string
  url?: string
}

export interface BrandMonitorState {
  url: string
  urlValid: boolean | null
  error: string | null
  loading: boolean
  analyzing: boolean
  preparingAnalysis: boolean
  company: Company | null
  showInput: boolean
  showCompanyCard: boolean
  showPromptsList: boolean
  showCompetitors: boolean
  customPrompts: string[]
  removedDefaultPrompts: number[]
  identifiedCompetitors: IdentifiedCompetitor[]
  availableProviders: string[]
  analysisProgress: any
  promptCompletionStatus: any
  analyzingPrompts: string[]
  analysis: any
  activeResultsTab: string
  expandedPromptIndex: number | null
  showAddPromptModal: boolean
  showAddCompetitorModal: boolean
  newPromptText: string
  newCompetitorName: string
  newCompetitorUrl: string
  scrapingCompetitors: boolean
}

export const initialBrandMonitorState: BrandMonitorState = {
  url: '',
  urlValid: null,
  error: null,
  loading: false,
  analyzing: false,
  preparingAnalysis: false,
  company: null,
  showInput: true,
  showCompanyCard: false,
  showPromptsList: false,
  showCompetitors: false,
  customPrompts: [],
  removedDefaultPrompts: [],
  identifiedCompetitors: [],
  availableProviders: [],
  analysisProgress: null,
  promptCompletionStatus: {},
  analyzingPrompts: [],
  analysis: null,
  activeResultsTab: 'visibility',
  expandedPromptIndex: null,
  showAddPromptModal: false,
  showAddCompetitorModal: false,
  newPromptText: '',
  newCompetitorName: '',
  newCompetitorUrl: '',
  scrapingCompetitors: false,
}

export type BrandMonitorAction = 
  | { type: 'SET_URL'; payload: string }
  | { type: 'SET_URL_VALID'; payload: boolean | null }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ANALYZING'; payload: boolean }
  | { type: 'SET_PREPARING_ANALYSIS'; payload: boolean }
  | { type: 'SCRAPE_SUCCESS'; payload: Company }
  | { type: 'SET_SHOW_INPUT'; payload: boolean }
  | { type: 'SET_SHOW_COMPANY_CARD'; payload: boolean }
  | { type: 'SET_SHOW_PROMPTS_LIST'; payload: boolean }
  | { type: 'SET_SHOW_COMPETITORS'; payload: boolean }
  | { type: 'SET_IDENTIFIED_COMPETITORS'; payload: IdentifiedCompetitor[] }
  | { type: 'REMOVE_COMPETITOR'; payload: number }
  | { type: 'ADD_COMPETITOR'; payload: IdentifiedCompetitor }
  | { type: 'SET_AVAILABLE_PROVIDERS'; payload: string[] }
  | { type: 'SET_ANALYSIS_PROGRESS'; payload: any }
  | { type: 'SET_PROMPT_COMPLETION_STATUS'; payload: any }
  | { type: 'UPDATE_PROMPT_STATUS'; payload: { prompt: string; provider: string; status: string } }
  | { type: 'SET_ANALYZING_PROMPTS'; payload: string[] }
  | { type: 'SET_ANALYSIS'; payload: any }
  | { type: 'SET_ANALYSIS_TILES'; payload: any }
  | { type: 'SET_ACTIVE_RESULTS_TAB'; payload: string }
  | { type: 'SET_EXPANDED_PROMPT_INDEX'; payload: number | null }
  | { type: 'TOGGLE_MODAL'; payload: { modal: string; show: boolean } }
  | { type: 'SET_NEW_PROMPT_TEXT'; payload: string }
  | { type: 'SET_NEW_COMPETITOR'; payload: { name?: string; url?: string } }
  | { type: 'ADD_CUSTOM_PROMPT'; payload: string }
  | { type: 'SET_CUSTOM_PROMPTS'; payload: string[] }
  | { type: 'REMOVE_DEFAULT_PROMPT'; payload: number }
  | { type: 'RESET_STATE' }

export function brandMonitorReducer(
  state: BrandMonitorState,
  action: BrandMonitorAction
): BrandMonitorState {
  switch (action.type) {
    case 'SET_URL':
      return { ...state, url: action.payload }
    case 'SET_URL_VALID':
      return { ...state, urlValid: action.payload }
    case 'SET_ERROR':
      return { ...state, error: action.payload }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_ANALYZING':
      return { ...state, analyzing: action.payload }
    case 'SET_PREPARING_ANALYSIS':
      return { ...state, preparingAnalysis: action.payload }
    case 'SCRAPE_SUCCESS':
      return { ...state, company: action.payload }
    case 'SET_SHOW_INPUT':
      return { ...state, showInput: action.payload }
    case 'SET_SHOW_COMPANY_CARD':
      return { ...state, showCompanyCard: action.payload }
    case 'SET_SHOW_PROMPTS_LIST':
      return { ...state, showPromptsList: action.payload }
    case 'SET_SHOW_COMPETITORS':
      return { ...state, showCompetitors: action.payload }
    case 'SET_IDENTIFIED_COMPETITORS':
      return { ...state, identifiedCompetitors: action.payload }
    case 'REMOVE_COMPETITOR':
      return {
        ...state,
        identifiedCompetitors: state.identifiedCompetitors.filter((_, index) => index !== action.payload)
      }
    case 'ADD_COMPETITOR':
      return {
        ...state,
        identifiedCompetitors: [...state.identifiedCompetitors, action.payload]
      }
    case 'SET_AVAILABLE_PROVIDERS':
      return { ...state, availableProviders: action.payload }
    case 'SET_ANALYSIS_PROGRESS':
      return { ...state, analysisProgress: action.payload }
    case 'SET_PROMPT_COMPLETION_STATUS':
      return { ...state, promptCompletionStatus: action.payload }
    case 'UPDATE_PROMPT_STATUS':
      const { prompt, provider, status } = action.payload
      const normalizedPrompt = prompt.trim()
      return {
        ...state,
        promptCompletionStatus: {
          ...state.promptCompletionStatus,
          [normalizedPrompt]: {
            ...state.promptCompletionStatus[normalizedPrompt],
            [provider]: status
          }
        }
      }
    case 'SET_ANALYZING_PROMPTS':
      return { ...state, analyzingPrompts: action.payload }
    case 'SET_ANALYSIS':
      return { ...state, analysis: action.payload }
    case 'SET_ANALYSIS_TILES':
      return { ...state, analysis: { ...state.analysis, tiles: action.payload } }
    case 'SET_ACTIVE_RESULTS_TAB':
      return { ...state, activeResultsTab: action.payload }
    case 'SET_EXPANDED_PROMPT_INDEX':
      return { ...state, expandedPromptIndex: action.payload }
    case 'TOGGLE_MODAL':
      if (action.payload.modal === 'addPrompt') {
        return { ...state, showAddPromptModal: action.payload.show }
      } else if (action.payload.modal === 'addCompetitor') {
        return { ...state, showAddCompetitorModal: action.payload.show }
      }
      return state
    case 'SET_NEW_PROMPT_TEXT':
      return { ...state, newPromptText: action.payload }
    case 'SET_NEW_COMPETITOR':
      return {
        ...state,
        newCompetitorName: action.payload.name ?? state.newCompetitorName,
        newCompetitorUrl: action.payload.url ?? state.newCompetitorUrl
      }
    case 'ADD_CUSTOM_PROMPT':
      return { ...state, customPrompts: [...state.customPrompts, action.payload] }
    case 'SET_CUSTOM_PROMPTS':
      return { ...state, customPrompts: action.payload }
    case 'REMOVE_DEFAULT_PROMPT':
      return {
        ...state,
        removedDefaultPrompts: [...state.removedDefaultPrompts, action.payload]
      }
    case 'RESET_STATE':
      return initialBrandMonitorState
    default:
      return state
  }
}