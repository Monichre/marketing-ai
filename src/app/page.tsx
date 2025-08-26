'use client'

import {useState, useEffect} from 'react'
import {Button} from '@/components/ui/button'
import {ExternalLink, Loader2, Database, Search, Bot, MapPin, TrendingUp, PanelRight, PanelRightClose} from 'lucide-react'
import {CSVUploader} from '@/features/fire-enrich/csv-uploader'
import {UnifiedEnrichmentView} from '@/features/fire-enrich/unified-enrichment-view'
import {EnrichmentTable} from '@/features/fire-enrich/enrichment-table'
import OpenResearcher from '@/features/research/open-researcher'
import Firestarter from '@/features/firestarter/firestarter'
import {FiregeoMain} from '@/features/firegeo/firegeo-main'
import {BrandMonitor} from '@/features/brand-monitor/brand-monitor'
import {CSVRow, EnrichmentField} from '@/lib/ai/types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {Input} from '@/components/ui/input'
import {toast} from 'sonner'
import {
  ThreeColumnLayout,
  LeftSidebar,
  RightSidebar,
  StickyContextMenu,
} from '@/components/layout'
import {useContextDetection} from '@/hooks/use-context-detection'
import {createApplicationContext} from '@/lib/ai/providers/assistant-context'
import '@/styles/color-palette.css'
import '@/styles/enrichment-dashboard.css'

export default function HomePage() {
  // Mode management
  const [currentMode, setCurrentMode] = useState<
    'fire-enrich' | 'open-researcher' | 'firestarter' | 'firegeo' | 'brand-monitor'
  >('fire-enrich')

  // Step management
  const [step, setStep] = useState<'upload' | 'setup' | 'enrichment'>('upload')
  const [csvData, setCsvData] = useState<{
    rows: CSVRow[]
    columns: string[]
  } | null>(null)
  const [emailColumn, setEmailColumn] = useState<string>('')
  const [selectedFields, setSelectedFields] = useState<EnrichmentField[]>([])
  console.log({csvData})
  // API Key management
  const [showApiKeyModal, setShowApiKeyModal] = useState(false)
  const [firecrawlApiKey, setFirecrawlApiKey] = useState<string>(
    process.env.FIRECRAWL_API_KEY || ''
  )
  const [openaiApiKey, setOpenaiApiKey] = useState<string>(
    process.env.OPENAI_API_KEY || ''
  )
  const [isValidatingApiKey, setIsValidatingApiKey] = useState(false)
  const [missingKeys, setMissingKeys] = useState<{
    firecrawl: boolean
    openai: boolean
  }>({firecrawl: false, openai: false})
  const [pendingCSVData, setPendingCSVData] = useState<{
    rows: CSVRow[]
    columns: string[]
  } | null>(null)
  console.log({pendingCSVData})
  // Layout control state
  const [showLeftSidebar, setShowLeftSidebar] = useState(true)
  const [showRightSidebar, setShowRightSidebar] = useState(true)

  // Context detection for sticky menu
  const currentContext = useContextDetection()

  // Create application context for the assistant
  const appContext = createApplicationContext({
    currentMode,
    step,
    csvData,
    emailColumn,
    selectedFields,
    showApiKeyModal,
    firecrawlApiKey,
    openaiApiKey,
    showLeftSidebar,
    showRightSidebar,
  })

  // Check for saved API keys on mount
  useEffect(() => {
    const savedFirecrawlKey = localStorage.getItem('firecrawl_api_key')
    const savedOpenAIKey = localStorage.getItem('openai_api_key')

    if (savedFirecrawlKey) {
      setFirecrawlApiKey(savedFirecrawlKey)
    }
    if (savedOpenAIKey) {
      setOpenaiApiKey(savedOpenAIKey)
    }
  }, [])

  const handleCSVUpload = async (rows: CSVRow[], columns: string[]) => {
    // Check if we have API keys
    const response = await fetch('/api/check-env')
    const data = await response.json()
    const hasFirecrawl = data.environmentStatus.FIRECRAWL_API_KEY
    const hasOpenAI = data.environmentStatus.OPENAI_API_KEY
    const savedFirecrawlKey = localStorage.getItem('firecrawl_api_key')
    const savedOpenAIKey = localStorage.getItem('openai_api_key')

    if (
      (!hasFirecrawl && !savedFirecrawlKey) ||
      (!hasOpenAI && !savedOpenAIKey)
    ) {
      // Save the CSV data temporarily and show API key modal
      setPendingCSVData({rows, columns})
      setMissingKeys({
        firecrawl: !hasFirecrawl && !savedFirecrawlKey,
        openai: !hasOpenAI && !savedOpenAIKey,
      })
      setShowApiKeyModal(true)
    } else {
      setCsvData({rows, columns})
      setStep('setup')
    }
  }

  const handleStartEnrichment = (email: string, fields: EnrichmentField[]) => {
    setEmailColumn(email)
    setSelectedFields(fields)
    setStep('enrichment')
  }

  const handleBack = () => {
    if (step === 'setup') {
      setStep('upload')
    } else if (step === 'enrichment') {
      setStep('setup')
    }
  }

  const resetProcess = () => {
    setStep('upload')
    setCsvData(null)
    setEmailColumn('')
    setSelectedFields([])
  }

  const openFirecrawlWebsite = () => {
    window.open('https://www.firecrawl.dev', '_blank')
  }

  const handleApiKeySubmit = async () => {
    // Check environment again to see what's missing
    const response = await fetch('/api/check-env')
    const data = await response.json()
    const hasEnvFirecrawl = data.environmentStatus.FIRECRAWL_API_KEY
    const hasEnvOpenAI = data.environmentStatus.OPENAI_API_KEY
    const hasSavedFirecrawl = localStorage.getItem('firecrawl_api_key')
    const hasSavedOpenAI = localStorage.getItem('openai_api_key')

    const needsFirecrawl = !hasEnvFirecrawl && !hasSavedFirecrawl
    const needsOpenAI = !hasEnvOpenAI && !hasSavedOpenAI

    if (needsFirecrawl && !firecrawlApiKey.trim()) {
      toast.error('Please enter a valid Firecrawl API key')
      return
    }

    if (needsOpenAI && !openaiApiKey.trim()) {
      toast.error('Please enter a valid OpenAI API key')
      return
    }

    setIsValidatingApiKey(true)

    try {
      // Test the Firecrawl API key if provided
      if (firecrawlApiKey) {
        const response = await fetch('/api/scrape', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Firecrawl-API-Key': firecrawlApiKey,
          },
          body: JSON.stringify({url: 'https://example.com'}),
        })

        if (!response.ok) {
          throw new Error('Invalid Firecrawl API key')
        }

        // Save the API key to localStorage
        localStorage.setItem('firecrawl_api_key', firecrawlApiKey)
      }

      // Save OpenAI API key if provided
      if (openaiApiKey) {
        localStorage.setItem('openai_api_key', openaiApiKey)
      }

      toast.success('API keys saved successfully!')
      setShowApiKeyModal(false)

      // Process the pending CSV data
      if (pendingCSVData) {
        setCsvData(pendingCSVData)
        setStep('setup')
        setPendingCSVData(null)
      }
    } catch (error) {
      toast.error('Invalid API key. Please check and try again.')
      console.error('API key validation error:', error)
    } finally {
      setIsValidatingApiKey(false)
    }
  }

  const renderCenterContent = () => {
    return (
      <div className='flex flex-col h-full w-full overflow-hidden'>
        {/* Full-width dashboard layout */}
        <div className='flex-1 flex flex-col px-4 py-3 gap-3 overflow-hidden'>
          {/* Enhanced Header Bar */}
          <div className='dashboard-header flex items-center justify-between rounded-lg px-6 py-3'>
            <div className='flex items-center gap-4'>
              {/* Right Sidebar Toggle */}
              <button
                onClick={() => setShowRightSidebar(!showRightSidebar)}
                className='flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                title={showRightSidebar ? 'Hide right sidebar' : 'Show right sidebar'}
              >
                {showRightSidebar ? (
                  <PanelRightClose className='h-4 w-4' />
                ) : (
                  <PanelRight className='h-4 w-4' />
                )}
              </button>

              {/* Mode Toggle */}
              <div className='flex items-center bg-zinc-100 dark:bg-zinc-800 rounded-lg p-1'>
                <button
                  onClick={() => setCurrentMode('fire-enrich')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    currentMode === 'fire-enrich'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <Database className='h-4 w-4' />
                  Fire Enrich
                </button>
                <button
                  onClick={() => setCurrentMode('open-researcher')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    currentMode === 'open-researcher'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <Search className='h-4 w-4' />
                  Open Researcher
                </button>
                <button
                  onClick={() => setCurrentMode('firestarter')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    currentMode === 'firestarter'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <Bot className='h-4 w-4' />
                  Firestarter
                </button>
                <button
                  onClick={() => setCurrentMode('firegeo')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    currentMode === 'firegeo'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <MapPin className='h-4 w-4' />
                  Firegeo
                </button>
                <button
                  onClick={() => setCurrentMode('brand-monitor')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    currentMode === 'brand-monitor'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <TrendingUp className='h-4 w-4' />
                  Brand Monitor
                </button>
              </div>

              {currentMode === 'fire-enrich' && step !== 'upload' && (
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleBack}
                  className='flex items-center gap-1.5'
                >
                  ← Back
                </Button>
              )}

              <div>
                <h1 className='text-xl font-bold text-zinc-900 dark:text-zinc-100'>
                  {currentMode === 'open-researcher'
                    ? 'Open Researcher'
                    : currentMode === 'firestarter'
                      ? 'Firestarter'
                      : currentMode === 'firegeo'
                        ? 'Firegeo'
                        : currentMode === 'brand-monitor'
                          ? 'Brand Monitor'
                          : step === 'upload'
                            ? 'CSV Data Enrichment'
                            : step === 'setup'
                              ? 'Configure Enrichment'
                              : 'Enrichment Results'}
                </h1>
                <p className='text-sm text-zinc-600 dark:text-zinc-400'>
                  {currentMode === 'open-researcher'
                    ? 'AI-powered research with web search and deep analysis'
                    : currentMode === 'firestarter'
                      ? 'Create instant AI chatbots from any website URL'
                      : currentMode === 'firegeo'
                        ? 'Geographic AI analysis and location-based insights'
                        : currentMode === 'brand-monitor'
                          ? 'Track how AI models rank your brand against competitors'
                          : step === 'upload'
                            ? 'Upload your CSV file to begin AI-powered data enrichment'
                            : step === 'setup'
                              ? 'Select fields and configure your enrichment preferences'
                              : `Processing ${csvData?.rows.length || 0} rows with ${selectedFields.length} fields`}
                </p>
              </div>
            </div>

            {currentMode === 'fire-enrich' &&
              (step === 'setup' || step === 'enrichment') &&
              csvData && (
                <div className='flex items-center gap-6'>
                  {/* Data Stats */}
                  <div className='flex items-center gap-3'>
                    <div className='stats-card min-w-[80px]'>
                      <div className='text-xl font-bold text-zinc-900 dark:text-zinc-100'>
                        {csvData.rows.length.toLocaleString()}
                      </div>
                      <div className='text-xs text-zinc-500 dark:text-zinc-400 mt-1'>
                        Rows
                      </div>
                    </div>
                    <div className='stats-card min-w-[80px]'>
                      <div className='text-xl font-bold text-zinc-900 dark:text-zinc-100'>
                        {csvData.columns.length}
                      </div>
                      <div className='text-xs text-zinc-500 dark:text-zinc-400 mt-1'>
                        Columns
                      </div>
                    </div>
                    {step === 'enrichment' && (
                      <div className='stats-card min-w-[80px] border-orange-200 dark:border-orange-800'>
                        <div className='text-xl font-bold text-orange-600 dark:text-orange-400'>
                          {selectedFields.length}
                        </div>
                        <div className='text-xs text-zinc-500 dark:text-zinc-400 mt-1'>
                          AI Fields
                        </div>
                      </div>
                    )}
                    {emailColumn && (
                      <div className='stats-card min-w-[80px] border-green-200 dark:border-green-800'>
                        <div className='text-sm font-bold text-green-600 dark:text-green-400'>
                          ✓
                        </div>
                        <div className='text-xs text-zinc-500 dark:text-zinc-400 mt-1'>
                          Email Detected
                        </div>
                      </div>
                    )}
                  </div>

                  <Button variant='outline' onClick={resetProcess} size='sm'>
                    New Enrichment
                  </Button>
                </div>
              )}
          </div>

          {/* Main Content Area */}
          <div className='flex-1 overflow-hidden'>
            {currentMode === 'open-researcher' ? (
              <OpenResearcher />
            ) : currentMode === 'firestarter' ? (
              <Firestarter />
            ) : currentMode === 'firegeo' ? (
              <FiregeoMain mode="brand-monitor" />
            ) : currentMode === 'brand-monitor' ? (
              <div className='h-full overflow-auto custom-scrollbar'>
                <div className='max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6'>
                  <BrandMonitor />
                </div>
              </div>
            ) : (
              <>
                {step === 'upload' && (
                  <div className='h-full flex items-center justify-center'>
                    <div className='w-full max-w-3xl'>
                      <CSVUploader onUpload={handleCSVUpload} />
                    </div>
                  </div>
                )}

                {step === 'setup' && csvData && (
                  <div className='h-full overflow-auto custom-scrollbar'>
                    <UnifiedEnrichmentView
                      rows={csvData.rows}
                      columns={csvData.columns}
                      onStartEnrichment={handleStartEnrichment}
                    />
                  </div>
                )}

                {step === 'enrichment' && csvData && (
                  <div className='h-full overflow-hidden'>
                    <EnrichmentTable
                      rows={csvData.rows}
                      fields={selectedFields}
                      emailColumn={emailColumn}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen'>
      <ThreeColumnLayout
        leftSidebar={showLeftSidebar ? <LeftSidebar /> : undefined}
        centerContent={renderCenterContent()}
        rightSidebar={
          showRightSidebar ? <RightSidebar context={appContext} /> : undefined
        }
        showLeftSidebar={showLeftSidebar}
        showRightSidebar={showRightSidebar}
        leftSidebarWidth={256}
        rightSidebarWidth={516}
        collapsible={true}
        minCenterWidth={400}
        centerContentClassName='bg-[#1C1C1E]'
      />

      {/* API Key Modal */}
      <Dialog open={showApiKeyModal} onOpenChange={setShowApiKeyModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>API Keys Required</DialogTitle>
            <DialogDescription>
              Please provide your API keys to continue with the enrichment
              process.
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4'>
            {missingKeys.firecrawl && (
              <div className='space-y-2'>
                <label htmlFor='firecrawl-key' className='text-sm font-medium'>
                  Firecrawl API Key
                </label>
                <Input
                  id='firecrawl-key'
                  type='password'
                  placeholder='Enter your Firecrawl API key'
                  value={firecrawlApiKey}
                  onChange={(e) => setFirecrawlApiKey(e.target.value)}
                />
                <p className='text-xs text-muted-foreground'>
                  Get your API key from{' '}
                  <button
                    onClick={openFirecrawlWebsite}
                    className='text-blue-500 hover:underline'
                  >
                    firecrawl.dev
                  </button>
                </p>
              </div>
            )}

            {missingKeys.openai && (
              <div className='space-y-2'>
                <label htmlFor='openai-key' className='text-sm font-medium'>
                  OpenAI API Key
                </label>
                <Input
                  id='openai-key'
                  type='password'
                  placeholder='Enter your OpenAI API key'
                  value={openaiApiKey}
                  onChange={(e) => setOpenaiApiKey(e.target.value)}
                />
                <p className='text-xs text-muted-foreground'>
                  Get your API key from platform.openai.com
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              onClick={handleApiKeySubmit}
              disabled={isValidatingApiKey}
              className='w-full'
            >
              {isValidatingApiKey ? (
                <>
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  Validating...
                </>
              ) : (
                'Save API Keys'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
