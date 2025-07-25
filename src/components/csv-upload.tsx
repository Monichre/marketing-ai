'use client'

import {useState, useEffect} from 'react'
import {Button} from '@/components/ui/button'
import {ExternalLink, Loader2, AlertCircle, CheckCircle} from 'lucide-react'
import {CSVRow, EnrichmentField} from '@/lib/ai/types'
import {detectEmailColumn, EMAIL_REGEX} from '@/lib/utils/email-detection'
import {generateVariableName} from '@/lib/utils/field-utils'
import {FileUpload} from '@/components/file-upload'
import {FIRE_ENRICH_CONFIG, ERROR_MESSAGES} from '@/features/fire-enrich/config'
import * as Papa from 'papaparse'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {Card} from '@/components/ui/card'
import {Badge} from '@/components/ui/badge'
import {Textarea} from '@/components/ui/textarea'
import {Label} from '@/components/ui/label'
import {cn} from '@/lib/utils/cn'
import {X, Plus, Sparkles, Upload, FileSpreadsheet} from 'lucide-react'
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
import {SeoAudit} from '@/features/seo/seo-audit'
import {
  ThreeColumnLayout,
  LeftSidebar,
  RightSidebar,
  StickyContextMenu,
} from '@/components/layout'
import {useContextDetection} from '@/hooks/use-context-detection'
import '@/styles/color-palette.css'

interface CSVUploadComponentProps {
  className?: string
}

export const CSVUploadComponent = ({className}: CSVUploadComponentProps) => {
  // API Key Management State
  const [showApiKeyModal, setShowApiKeyModal] = useState(false)
  const [firecrawlApiKey, setFirecrawlApiKey] = useState<string>('')
  const [openaiApiKey, setOpenaiApiKey] = useState<string>('')
  const [isValidatingApiKey, setIsValidatingApiKey] = useState(false)
  const [missingKeys, setMissingKeys] = useState<{
    firecrawl: boolean
    openai: boolean
  }>({firecrawl: false, openai: false})

  // Layout Control State
  const [showLeftSidebar, setShowLeftSidebar] = useState(true)
  const [showRightSidebar, setShowRightSidebar] = useState(true)

  // CSV Upload State
  const [csvUploadStatus, setCsvUploadStatus] = useState<{
    isUploading: boolean
    success: boolean
    error: string | null
    debugInfo: string | null
  }>({
    isUploading: false,
    success: false,
    error: null,
    debugInfo: null,
  })

  // Enrichment Flow State
  const [enrichmentStep, setEnrichmentStep] = useState<
    'upload' | 'setup' | 'enrichment'
  >('upload')
  const [csvData, setCsvData] = useState<{
    rows: CSVRow[]
    columns: string[]
  } | null>(null)
  const [emailColumn, setEmailColumn] = useState<string>('')
  const [selectedFields, setSelectedFields] = useState<EnrichmentField[]>([])

  // Enrichment processing state
  const [isProcessingCSV, setIsProcessingCSV] = useState(false)
  const [enrichmentResults, setEnrichmentResults] = useState<Map<number, any>>(
    new Map()
  )
  const [currentEnrichingRow, setCurrentEnrichingRow] = useState(-1)
  const [enrichmentStatus, setEnrichmentStatus] = useState<
    'idle' | 'processing' | 'completed' | 'error'
  >('idle')

  // Field configuration state
  const [showAllRows, setShowAllRows] = useState(false)
  const [showFieldSelector, setShowFieldSelector] = useState(false)
  const [customField, setCustomField] = useState({
    name: '',
    description: '',
    type: 'string' as 'string' | 'number' | 'boolean' | 'array',
  })

  // Preset enrichment fields
  const PRESET_FIELDS: EnrichmentField[] = [
    {
      name: 'companyName',
      displayName: 'Company Name',
      description: 'The name of the company',
      type: 'string',
      required: false,
    },
    {
      name: 'companyDescription',
      displayName: 'Company Description',
      description: 'A brief description of what the company does',
      type: 'string',
      required: false,
    },
    {
      name: 'industry',
      displayName: 'Industry',
      description: 'The primary industry the company operates in',
      type: 'string',
      required: false,
    },
    {
      name: 'employeeCount',
      displayName: 'Employee Count',
      description: 'The number of employees at the company',
      type: 'number',
      required: false,
    },
    {
      name: 'yearFounded',
      displayName: 'Year Founded',
      description: 'The year the company was founded',
      type: 'number',
      required: false,
    },
    {
      name: 'headquarters',
      displayName: 'Headquarters',
      description: 'The location of the company headquarters',
      type: 'string',
      required: false,
    },
    {
      name: 'revenue',
      displayName: 'Revenue',
      description: 'The annual revenue of the company',
      type: 'string',
      required: false,
    },
    {
      name: 'fundingRaised',
      displayName: 'Funding Raised',
      description: 'Total funding raised by the company',
      type: 'string',
      required: false,
    },
  ]

  // Context Detection Hook
  const currentContext = useContextDetection()

  // Load saved API keys on mount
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

  const openFirecrawlWebsite = () => {
    window.open('https://www.firecrawl.dev', '_blank')
  }

  const openOpenAIWebsite = () => {
    window.open('https://platform.openai.com/api-keys', '_blank')
  }

  // CSV Processing Functions
  const processCSVFile = (file: File) => {
    console.log('🔄 Starting CSV processing:', {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
    })

    setIsProcessingCSV(true)
    setCsvUploadStatus({
      isUploading: true,
      success: false,
      error: null,
      debugInfo: `Processing file: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`,
    })

    Papa.parse(file, {
      complete: (results) => {
        console.log('📊 CSV parsing complete:', {
          rowCount: results.data?.length || 0,
          errorCount: results.errors?.length || 0,
          metaInfo: results.meta,
        })

        if (results.errors.length > 0) {
          console.error('❌ CSV parsing errors:', results.errors)
          setCsvUploadStatus({
            isUploading: false,
            success: false,
            error: `CSV parsing error: ${results.errors[0].message}`,
            debugInfo: `Parsing failed with ${results.errors.length} error(s)`,
          })
          setIsProcessingCSV(false)
          return
        }

        if (!results.data || results.data.length === 0) {
          console.warn('⚠️ CSV file is empty')
          setCsvUploadStatus({
            isUploading: false,
            success: false,
            error: 'CSV file is empty',
            debugInfo: 'No data rows found in file',
          })
          setIsProcessingCSV(false)
          return
        }

        // Get headers from first row
        const headers = Object.keys(results.data[0] as object)
        const rows = results.data as CSVRow[]

        console.log('📋 CSV structure:', {
          headers,
          totalRows: rows.length,
          sampleRow: rows[0],
        })

        // Check column limit
        if (headers.length > FIRE_ENRICH_CONFIG.CSV_LIMITS.MAX_COLUMNS) {
          console.warn('⚠️ Too many columns:', headers.length)
          setCsvUploadStatus({
            isUploading: false,
            success: false,
            error: `${ERROR_MESSAGES.TOO_MANY_COLUMNS}\n${ERROR_MESSAGES.UPGRADE_PROMPT}`,
            debugInfo: `Found ${headers.length} columns, limit is ${FIRE_ENRICH_CONFIG.CSV_LIMITS.MAX_COLUMNS}`,
          })
          setIsProcessingCSV(false)
          return
        }

        // Filter out empty rows
        const validRows = rows.filter((row) => {
          const hasData = Object.values(row).some(
            (value) => value && String(value).trim() !== ''
          )
          return hasData
        })

        console.log('✅ Valid rows after filtering:', {
          originalCount: rows.length,
          validCount: validRows.length,
          filteredOut: rows.length - validRows.length,
        })

        if (validRows.length === 0) {
          console.warn('⚠️ No valid data rows found')
          setCsvUploadStatus({
            isUploading: false,
            success: false,
            error: 'No valid data rows found in CSV',
            debugInfo: 'All rows were empty after filtering',
          })
          setIsProcessingCSV(false)
          return
        }

        // Check row limit
        if (validRows.length > FIRE_ENRICH_CONFIG.CSV_LIMITS.MAX_ROWS) {
          console.warn('⚠️ Too many rows:', validRows.length)
          setCsvUploadStatus({
            isUploading: false,
            success: false,
            error: `${ERROR_MESSAGES.TOO_MANY_ROWS}\n${ERROR_MESSAGES.UPGRADE_PROMPT}`,
            debugInfo: `Found ${validRows.length} rows, limit is ${FIRE_ENRICH_CONFIG.CSV_LIMITS.MAX_ROWS}`,
          })
          setIsProcessingCSV(false)
          return
        }

        console.log('🎉 CSV processing successful')

        // Auto-detect email column
        const detection = detectEmailColumn(validRows, headers)
        if (detection.columnName && detection.confidence > 50) {
          setEmailColumn(detection.columnName)
        }

        // Set default fields
        setSelectedFields([
          PRESET_FIELDS.find((f) => f.name === 'companyName')!,
          PRESET_FIELDS.find((f) => f.name === 'companyDescription')!,
          PRESET_FIELDS.find((f) => f.name === 'industry')!,
        ])

        // Store CSV data and proceed to setup step
        setCsvData({rows: validRows, columns: headers})
        setEnrichmentStep('setup')
        setIsProcessingCSV(false)

        setCsvUploadStatus({
          isUploading: false,
          success: true,
          error: null,
          debugInfo: `Successfully processed ${validRows.length} rows with ${headers.length} columns`,
        })

        toast.success(
          `CSV uploaded successfully! Configure your enrichment fields below.`
        )
      },
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      transform: (value) => value.trim(),
      error: (error) => {
        console.error('❌ Papa Parse error:', error)
        setCsvUploadStatus({
          isUploading: false,
          success: false,
          error: `File parsing error: ${error.message}`,
          debugInfo: `Parse error: ${error.message}`,
        })
        setIsProcessingCSV(false)
      },
    })
  }

  const handleFileChange = (files: File[]) => {
    console.log('📁 File selection changed:', files)

    if (files.length > 0) {
      const file = files[0]

      console.log('🔍 Validating file:', {
        name: file.name,
        type: file.type,
        size: file.size,
        lastModified: new Date(file.lastModified).toISOString(),
      })

      // Check if file is CSV
      const isCSV =
        file.type.includes('csv') ||
        file.name.toLowerCase().endsWith('.csv') ||
        file.type === 'text/csv' ||
        file.type === 'application/csv'

      if (!isCSV) {
        console.warn('⚠️ Invalid file type:', file.type)
        setCsvUploadStatus({
          isUploading: false,
          success: false,
          error: 'Please select a valid CSV file (.csv)',
          debugInfo: `File type: ${file.type || 'unknown'}, Name: ${file.name}`,
        })
        return
      }

      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        console.warn('⚠️ File too large:', file.size)
        setCsvUploadStatus({
          isUploading: false,
          success: false,
          error: 'File is too large. Please select a file smaller than 10MB.',
          debugInfo: `File size: ${(file.size / 1024 / 1024).toFixed(2)} MB`,
        })
        return
      }

      console.log('✅ File validation passed, processing...')
      processCSVFile(file)
    }
  }

  // Enrichment Flow Handlers
  const handleStartEnrichment = async () => {
    if (!csvData || !emailColumn || selectedFields.length === 0) return

    setEnrichmentStep('enrichment')
    setEnrichmentStatus('processing')
    setCurrentEnrichingRow(0)

    try {
      // Get API keys
      const savedFirecrawlKey = localStorage.getItem('firecrawl_api_key')
      const savedOpenAIKey = localStorage.getItem('openai_api_key')

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }

      if (savedFirecrawlKey) {
        headers['X-Firecrawl-API-Key'] = savedFirecrawlKey
      }
      if (savedOpenAIKey) {
        headers['X-OpenAI-API-Key'] = savedOpenAIKey
      }

      const response = await fetch('/api/ai/fire-enrich', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          rows: csvData.rows,
          fields: selectedFields,
          emailColumn,
          useAgents: true,
          useV2Architecture: true,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to start enrichment')
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error('No response body')
      }

      while (true) {
        const {done, value} = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))

              if (data.type === 'result') {
                const result = data.result
                setEnrichmentResults((prev) =>
                  new Map(prev).set(result.rowIndex, result)
                )
                setCurrentEnrichingRow(result.rowIndex + 1)
              } else if (data.type === 'complete') {
                setEnrichmentStatus('completed')
                setCurrentEnrichingRow(-1)
                toast.success('Enrichment completed successfully!')
              } else if (data.type === 'error') {
                throw new Error(data.error || 'Enrichment failed')
              }
            } catch (parseError) {
              // Ignore parsing errors for incomplete chunks
            }
          }
        }
      }
    } catch (error) {
      console.error('Enrichment error:', error)
      setEnrichmentStatus('error')
      toast.error('Enrichment failed. Please try again.')
    }
  }

  const handleBackToUpload = () => {
    setEnrichmentStep('upload')
    setCsvData(null)
    setEmailColumn('')
    setSelectedFields([])
    setCsvUploadStatus({
      isUploading: false,
      success: false,
      error: null,
      debugInfo: null,
    })
  }

  const handleBackToSetup = () => {
    setEnrichmentStep('setup')
  }

  const handleApiKeySubmit = async () => {
    if (!firecrawlApiKey.trim() && missingKeys.firecrawl) {
      toast.error('Please enter your Firecrawl API key')
      return
    }

    if (!openaiApiKey.trim() && missingKeys.openai) {
      toast.error('Please enter your OpenAI API key')
      return
    }

    setIsValidatingApiKey(true)

    try {
      // Save keys to localStorage
      if (firecrawlApiKey.trim()) {
        localStorage.setItem('firecrawl_api_key', firecrawlApiKey.trim())
      }
      if (openaiApiKey.trim()) {
        localStorage.setItem('openai_api_key', openaiApiKey.trim())
      }

      setShowApiKeyModal(false)
      setIsValidatingApiKey(false)
      toast.success('API keys saved successfully!')
    } catch (error) {
      console.error('Error saving API keys:', error)
      toast.error('Failed to save API keys')
      setIsValidatingApiKey(false)
    }
  }

  const handleMenuAction = (itemKey: string, subItemKey?: string) => {
    console.log('Menu action:', {itemKey, subItemKey})

    if (itemKey === 'upload') {
      if (subItemKey === 'csv-upload') {
        // Trigger file input (you'd need to implement this)
        const fileInput = document.createElement('input')
        fileInput.type = 'file'
        fileInput.accept = '.csv'
        fileInput.click()
        toast.info('CSV upload triggered')
      }
    } else if (itemKey === 'analyze') {
      if (subItemKey === 'start-audit') {
        // Scroll to SEO audit section
        const seoSection = document.querySelector('[data-section="seo-audit"]')
        if (seoSection) {
          seoSection.scrollIntoView({behavior: 'smooth'})
          toast.info('Navigated to SEO Audit')
        }
      }
    } else if (itemKey === 'settings') {
      if (subItemKey === 'api-keys') {
        setShowApiKeyModal(true)
        toast.info('Opening API key settings')
      }
    } else if (itemKey === 'dashboard') {
      // Handle dashboard navigation
      const targetSection = document.querySelector(
        `[data-section="${subItemKey}"]`
      )
      if (targetSection) {
        targetSection.scrollIntoView({behavior: 'smooth'})
        toast.info(`Navigated to ${subItemKey}`)
      }
    }
  }

  // Layout Controls
  const toggleLeftSidebar = () => setShowLeftSidebar(!showLeftSidebar)
  const toggleRightSidebar = () => setShowRightSidebar(!showRightSidebar)

  // Render Functions
  const renderMainContent = () => (
    <div className='flex-1 flex flex-col justify-end px-10 py-[60px]'>
      <div className='w-full max-w-4xl mx-auto flex flex-col space-y-8'>
        {/* Dashboard Controls */}
        <div
          data-section='dashboard-controls'
          className='rounded-xl p-6 shadow-lg'
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-primary)',
          }}
        >
          <div className='flex items-center justify-between mb-4'>
            <h2
              className='text-xl font-bold'
              style={{color: 'var(--text-primary)'}}
            >
              Dashboard Controls
            </h2>
            <div className='flex gap-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={toggleLeftSidebar}
                style={{
                  borderColor: 'var(--border-primary)',
                  color: 'var(--text-secondary)',
                }}
              >
                {showLeftSidebar ? 'Hide' : 'Show'} Left Sidebar
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={toggleRightSidebar}
                style={{
                  borderColor: 'var(--border-primary)',
                  color: 'var(--text-secondary)',
                }}
              >
                {showRightSidebar ? 'Hide' : 'Show'} Right Sidebar
              </Button>
            </div>
          </div>
          <p style={{color: 'var(--text-secondary)'}}>
            Current context: <span className='font-mono'>{currentContext}</span>
          </p>
        </div>

        {/* Fire Enrich Section */}
        <div
          data-section='fire-enrich'
          className='rounded-xl p-6 shadow-lg'
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-primary)',
          }}
        >
          <div className='text-center mb-6'>
            <h2
              className='text-2xl font-bold mb-2'
              style={{color: 'var(--text-primary)'}}
            >
              Fire Enrich
            </h2>
            <p style={{color: 'var(--text-secondary)'}}>
              {enrichmentStep === 'upload' &&
                'Drag, Drop, Enrich your CSV data'}
              {enrichmentStep === 'setup' && 'Configure your enrichment fields'}
              {enrichmentStep === 'enrichment' && 'AI enrichment in progress'}
            </p>
          </div>

          {/* Step 1: Upload */}
          {enrichmentStep === 'upload' && (
            <>
              {/* Inline CSV Uploader */}
              <div className='w-full max-w-2xl mx-auto space-y-6'>
                <FileUpload onChange={handleFileChange} />

                {/* Debug Info */}
                {csvUploadStatus.debugInfo && (
                  <div className='mt-4 p-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-sm dark:bg-blue-950/20 dark:border-blue-900/30 dark:text-blue-400'>
                    <div className='flex items-center gap-2'>
                      <FileSpreadsheet className='w-4 h-4' />
                      <span className='font-medium'>Debug Info:</span>
                    </div>
                    <p className='mt-1'>{csvUploadStatus.debugInfo}</p>
                  </div>
                )}

                {/* Processing State */}
                {isProcessingCSV && (
                  <div className='mt-4 text-center animate-fade-in'>
                    <div className='inline-flex items-center gap-3 px-6 py-3 bg-orange-100 rounded-full dark:bg-orange-950/20'>
                      <div className='w-2 h-2 bg-orange-500 rounded-full animate-pulse' />
                      <p className='text-sm font-medium text-orange-700 dark:text-orange-400'>
                        Processing CSV file...
                      </p>
                    </div>
                  </div>
                )}

                {/* Error Message */}
                {csvUploadStatus.error && (
                  <div className='mt-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl animate-fade-in dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-400'>
                    <div className='flex items-center gap-2'>
                      <AlertCircle className='w-5 h-5' />
                      <span className='font-semibold'>Error:</span>
                    </div>
                    <p className='text-sm mt-1 whitespace-pre-line'>
                      {csvUploadStatus.error}
                    </p>
                  </div>
                )}

                {/* Upload Limits Info */}
                <div className='mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm dark:bg-gray-950/20 dark:border-gray-800'>
                  <h4 className='font-medium text-gray-900 dark:text-gray-100 mb-2'>
                    Upload Limits:
                  </h4>
                  <ul className='text-gray-600 dark:text-gray-400 space-y-1'>
                    <li>
                      • Maximum {FIRE_ENRICH_CONFIG.CSV_LIMITS.MAX_ROWS} rows
                    </li>
                    <li>
                      • Maximum {FIRE_ENRICH_CONFIG.CSV_LIMITS.MAX_COLUMNS}{' '}
                      columns
                    </li>
                    <li>• File size limit: 10MB</li>
                    <li>• Supported format: CSV (.csv)</li>
                  </ul>
                </div>
              </div>
            </>
          )}

          {/* Step 2: Setup */}
          {enrichmentStep === 'setup' && csvData && (
            <div className='space-y-6'>
              <div className='mb-4 flex items-center gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleBackToUpload}
                  className='flex items-center gap-1'
                >
                  ← Back to Upload
                </Button>
                <div className='text-sm text-muted-foreground'>
                  {csvData.rows.length} rows, {csvData.columns.length} columns
                  loaded
                </div>
              </div>

              {/* Inline Enrichment Setup */}
              {/* Data Preview Table */}
              <div className='w-full'>
                <div className='overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900'>
                  <Table>
                    <TableHeader>
                      <TableRow className='border-b-2 border-orange-100'>
                        {csvData.columns.map((col, idx) => {
                          const isEmailCol = col === emailColumn
                          return (
                            <TableHead
                              key={idx}
                              className={cn(
                                'transition-all duration-700 relative',
                                isEmailCol
                                  ? 'sticky left-0 z-10 bg-orange-500 text-white font-bold'
                                  : 'bg-zinc-50 font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                              )}
                            >
                              <span>{col}</span>
                            </TableHead>
                          )
                        })}
                        {/* Preview columns for selected fields */}
                        {selectedFields.slice(0, 3).map((field, idx) => (
                          <TableHead
                            key={`new-${idx}`}
                            className='font-semibold bg-orange-50 text-orange-900 dark:bg-orange-950/20 dark:text-orange-400'
                          >
                            <div className='flex items-center gap-2'>
                              <span className='text-orange-500'>✨</span>
                              <span>{field.displayName}</span>
                            </div>
                          </TableHead>
                        ))}
                        {selectedFields.length > 3 && (
                          <TableHead className='text-center text-gray-500'>
                            +{selectedFields.length - 3} more
                          </TableHead>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(showAllRows
                        ? csvData.rows
                        : csvData.rows.slice(0, 3)
                      ).map((row, rowIdx) => (
                        <TableRow key={rowIdx} className='group'>
                          {csvData.columns.map((col, colIdx) => {
                            const isEmailCol = col === emailColumn
                            const cellValue = row[col] || ''

                            if (isEmailCol) {
                              const email = cellValue.trim()
                              const isValidEmail =
                                email && EMAIL_REGEX.test(email)
                              return (
                                <TableCell
                                  key={colIdx}
                                  className='sticky left-0 z-10 bg-orange-50 text-zinc-900 dark:bg-orange-950/20 dark:text-zinc-100'
                                >
                                  <span
                                    className={cn(
                                      'text-sm truncate block max-w-[200px] font-mono font-bold',
                                      isValidEmail
                                        ? 'text-zinc-900 dark:text-zinc-100'
                                        : email
                                          ? 'text-red-600'
                                          : 'text-gray-400'
                                    )}
                                  >
                                    {email || '-'}
                                  </span>
                                </TableCell>
                              )
                            }

                            return (
                              <TableCell
                                key={colIdx}
                                className='bg-zinc-50/50 dark:bg-zinc-800/50'
                              >
                                <span className='text-sm truncate block max-w-[150px] text-gray-600'>
                                  {cellValue || '-'}
                                </span>
                              </TableCell>
                            )
                          })}
                          {/* Preview cells for selected fields */}
                          {selectedFields.slice(0, 3).map((field, idx) => (
                            <TableCell key={`new-${idx}`}>
                              <div className='h-5 rounded-full bg-gradient-to-r from-zinc-200 to-zinc-300 animate-pulse dark:from-zinc-700 dark:to-zinc-600' />
                            </TableCell>
                          ))}
                          {selectedFields.length > 3 && (
                            <TableCell className='text-center text-gray-400'>
                              ...
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {!showAllRows && csvData.rows.length > 3 && (
                  <button
                    onClick={() => setShowAllRows(true)}
                    className='text-sm text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300 mt-2 font-medium'
                  >
                    Show {csvData.rows.length - 3} more rows →
                  </button>
                )}
              </div>

              {/* Email Column Selection */}
              <Card className='p-5 border-zinc-200 dark:border-zinc-800'>
                <div className='flex items-center justify-between mb-4'>
                  <div className='flex items-center gap-4'>
                    <h3 className='text-lg font-bold text-[#36322F] dark:text-white'>
                      {emailColumn ? 'Email Column:' : 'Select Email Column:'}
                    </h3>
                    {emailColumn ? (
                      <Badge
                        variant='outline'
                        className='bg-orange-100 text-orange-700 border-orange-300'
                      >
                        {emailColumn}
                      </Badge>
                    ) : (
                      <Select
                        value={emailColumn}
                        onValueChange={setEmailColumn}
                      >
                        <SelectTrigger className='w-64'>
                          <SelectValue placeholder='Select email column' />
                        </SelectTrigger>
                        <SelectContent>
                          {csvData.columns.map((col) => (
                            <SelectItem key={col} value={col}>
                              {col}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>
              </Card>

              {/* Field Selection */}
              <Card className='p-5 border-zinc-200 dark:border-zinc-800'>
                <div className='flex items-center justify-between mb-4'>
                  <h3 className='text-lg font-bold text-[#36322F] dark:text-white'>
                    Enrichment Fields ({selectedFields.length}/10)
                  </h3>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => setShowFieldSelector(!showFieldSelector)}
                  >
                    {showFieldSelector ? 'Hide' : 'Add'} Fields
                  </Button>
                </div>

                {/* Selected Fields */}
                <div className='flex flex-wrap gap-2 mb-4'>
                  {selectedFields.map((field) => (
                    <Badge
                      key={field.name}
                      variant='secondary'
                      className='bg-orange-100 text-orange-800 hover:bg-orange-200'
                    >
                      {field.displayName}
                      <button
                        onClick={() =>
                          setSelectedFields(
                            selectedFields.filter((f) => f.name !== field.name)
                          )
                        }
                        className='ml-1 text-orange-600 hover:text-orange-800'
                      >
                        <X className='w-3 h-3' />
                      </button>
                    </Badge>
                  ))}
                </div>

                {/* Field Selector */}
                {showFieldSelector && (
                  <div className='space-y-3'>
                    <div className='grid grid-cols-2 md:grid-cols-3 gap-2'>
                      {PRESET_FIELDS.filter(
                        (field) =>
                          !selectedFields.find((f) => f.name === field.name)
                      ).map((field) => (
                        <Button
                          key={field.name}
                          variant='outline'
                          size='sm'
                          onClick={() =>
                            setSelectedFields([...selectedFields, field])
                          }
                          className='justify-start text-left h-auto p-2'
                          disabled={selectedFields.length >= 10}
                        >
                          <div>
                            <div className='font-medium text-xs'>
                              {field.displayName}
                            </div>
                            <div className='text-xs text-muted-foreground truncate'>
                              {field.description}
                            </div>
                          </div>
                        </Button>
                      ))}
                    </div>

                    {/* Custom Field */}
                    <div className='border-t pt-3'>
                      <div className='grid grid-cols-1 md:grid-cols-3 gap-2'>
                        <div>
                          <Label htmlFor='fieldName' className='text-xs'>
                            Field Name
                          </Label>
                          <Input
                            id='fieldName'
                            placeholder='e.g., Company Size'
                            value={customField.name}
                            onChange={(e) =>
                              setCustomField({
                                ...customField,
                                name: e.target.value,
                              })
                            }
                            className='h-8'
                          />
                        </div>
                        <div>
                          <Label htmlFor='fieldDesc' className='text-xs'>
                            Description
                          </Label>
                          <Input
                            id='fieldDesc'
                            placeholder='What data to extract'
                            value={customField.description}
                            onChange={(e) =>
                              setCustomField({
                                ...customField,
                                description: e.target.value,
                              })
                            }
                            className='h-8'
                          />
                        </div>
                        <div className='flex items-end'>
                          <Button
                            size='sm'
                            onClick={() => {
                              if (customField.name && customField.description) {
                                const newField: EnrichmentField = {
                                  name: generateVariableName(
                                    customField.name,
                                    selectedFields.map((f) => f.name)
                                  ),
                                  displayName: customField.name,
                                  description: customField.description,
                                  type: customField.type,
                                  required: false,
                                }
                                setSelectedFields([...selectedFields, newField])
                                setCustomField({
                                  name: '',
                                  description: '',
                                  type: 'string',
                                })
                              }
                            }}
                            disabled={
                              !customField.name ||
                              !customField.description ||
                              selectedFields.length >= 10
                            }
                            className='h-8'
                          >
                            <Plus className='w-3 h-3 mr-1' />
                            Add
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </Card>

              {/* Start Enrichment */}
              <div className='flex justify-center'>
                <Button
                  onClick={handleStartEnrichment}
                  disabled={!emailColumn || selectedFields.length === 0}
                  size='lg'
                  className='bg-orange-500 hover:bg-orange-600 text-white px-8'
                >
                  <Sparkles className='w-4 h-4 mr-2' />
                  Start AI Enrichment
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Enrichment */}
          {enrichmentStep === 'enrichment' && csvData && (
            <div className='space-y-6'>
              <div className='mb-4 flex items-center justify-between'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleBackToSetup}
                  className='flex items-center gap-1'
                >
                  ← Back to Setup
                </Button>
                <div className='text-sm text-muted-foreground'>
                  Enriching {csvData.rows.length} rows with{' '}
                  {selectedFields.length} fields
                </div>
              </div>

              <div className='mb-4'>
                <h3
                  className='text-lg font-semibold mb-1'
                  style={{color: 'var(--text-primary)'}}
                >
                  Enrichment Results
                </h3>
                <p className='text-sm' style={{color: 'var(--text-secondary)'}}>
                  AI is analyzing your data and enriching each row with the
                  selected fields
                </p>
              </div>

              {/* Inline Enrichment Results Table */}
              <div className='w-full'>
                <div className='overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900'>
                  <Table>
                    <TableHeader>
                      <TableRow className='border-b-2 border-orange-100'>
                        <TableHead className='w-12 text-center'>#</TableHead>
                        <TableHead className='sticky left-12 z-10 bg-orange-500 text-white font-bold min-w-[200px]'>
                          {emailColumn}
                        </TableHead>
                        {selectedFields.map((field, idx) => (
                          <TableHead
                            key={field.name}
                            className='font-semibold bg-orange-50 text-orange-900 dark:bg-orange-950/20 dark:text-orange-400 min-w-[150px]'
                          >
                            <div className='flex items-center gap-2'>
                              <span className='text-orange-500'>✨</span>
                              <span>{field.displayName}</span>
                            </div>
                          </TableHead>
                        ))}
                        <TableHead className='text-center'>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {csvData.rows.map((row, rowIdx) => {
                        const result = enrichmentResults.get(rowIdx)
                        const isProcessing = currentEnrichingRow === rowIdx
                        const isCompleted = result?.status === 'completed'
                        const hasError = result?.status === 'error'

                        return (
                          <TableRow
                            key={rowIdx}
                            className={cn(
                              'group transition-colors',
                              isProcessing &&
                                'bg-orange-50 dark:bg-orange-950/20',
                              isCompleted && 'bg-green-50 dark:bg-green-950/20',
                              hasError && 'bg-red-50 dark:bg-red-950/20'
                            )}
                          >
                            <TableCell className='text-center text-sm font-mono'>
                              {rowIdx + 1}
                            </TableCell>
                            <TableCell className='sticky left-12 z-10 bg-orange-50 text-zinc-900 dark:bg-orange-950/20 dark:text-zinc-100'>
                              <span className='text-sm font-mono font-bold'>
                                {row[emailColumn] || '-'}
                              </span>
                            </TableCell>
                            {selectedFields.map((field) => {
                              const enrichment =
                                result?.enrichments?.[field.name]

                              if (isProcessing && !enrichment) {
                                return (
                                  <TableCell key={field.name}>
                                    <div className='flex items-center gap-2'>
                                      <div className='w-2 h-2 bg-orange-500 rounded-full animate-pulse' />
                                      <span className='text-xs text-orange-600'>
                                        Processing...
                                      </span>
                                    </div>
                                  </TableCell>
                                )
                              }

                              if (enrichment) {
                                return (
                                  <TableCell key={field.name}>
                                    <div className='space-y-1'>
                                      <div className='text-sm font-medium'>
                                        {String(enrichment.value) || '-'}
                                      </div>
                                      {enrichment.confidence && (
                                        <div className='text-xs text-gray-500'>
                                          {Math.round(
                                            enrichment.confidence * 100
                                          )}
                                          % confidence
                                        </div>
                                      )}
                                    </div>
                                  </TableCell>
                                )
                              }

                              return (
                                <TableCell key={field.name}>
                                  <div className='h-5 w-20 rounded bg-gray-200 dark:bg-gray-700' />
                                </TableCell>
                              )
                            })}
                            <TableCell className='text-center'>
                              {isProcessing && (
                                <Badge
                                  variant='outline'
                                  className='bg-orange-100 text-orange-700 border-orange-300'
                                >
                                  Processing
                                </Badge>
                              )}
                              {isCompleted && (
                                <Badge
                                  variant='outline'
                                  className='bg-green-100 text-green-700 border-green-300'
                                >
                                  Completed
                                </Badge>
                              )}
                              {hasError && (
                                <Badge
                                  variant='outline'
                                  className='bg-red-100 text-red-700 border-red-300'
                                >
                                  Error
                                </Badge>
                              )}
                              {!isProcessing && !isCompleted && !hasError && (
                                <Badge
                                  variant='outline'
                                  className='bg-gray-100 text-gray-700 border-gray-300'
                                >
                                  Pending
                                </Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Progress Info */}
              {enrichmentStatus === 'processing' && (
                <div className='text-center p-4 bg-orange-50 rounded-lg dark:bg-orange-950/20'>
                  <div className='flex items-center justify-center gap-2 mb-2'>
                    <div className='w-2 h-2 bg-orange-500 rounded-full animate-pulse' />
                    <span className='text-sm font-medium text-orange-700 dark:text-orange-400'>
                      AI Enrichment in Progress
                    </span>
                  </div>
                  <div className='text-xs text-orange-600 dark:text-orange-500'>
                    {currentEnrichingRow >= 0 &&
                    currentEnrichingRow < csvData.rows.length
                      ? `Processing row ${currentEnrichingRow + 1} of ${csvData.rows.length}`
                      : 'Initializing...'}
                  </div>
                </div>
              )}

              {enrichmentStatus === 'completed' && (
                <div className='text-center p-4 bg-green-50 rounded-lg dark:bg-green-950/20'>
                  <div className='flex items-center justify-center gap-2 mb-2'>
                    <CheckCircle className='w-4 h-4 text-green-600' />
                    <span className='text-sm font-medium text-green-700 dark:text-green-400'>
                      Enrichment Completed Successfully!
                    </span>
                  </div>
                  <div className='text-xs text-green-600 dark:text-green-500'>
                    All {csvData.rows.length} rows have been processed
                  </div>
                </div>
              )}

              {enrichmentStatus === 'error' && (
                <div className='text-center p-4 bg-red-50 rounded-lg dark:bg-red-950/20'>
                  <div className='flex items-center justify-center gap-2 mb-2'>
                    <AlertCircle className='w-4 h-4 text-red-600' />
                    <span className='text-sm font-medium text-red-700 dark:text-red-400'>
                      Enrichment Failed
                    </span>
                  </div>
                  <div className='text-xs text-red-600 dark:text-red-500'>
                    Please check your API keys and try again
                  </div>
                </div>
              )}

              <div className='mt-6 text-center space-x-2'>
                <Button variant='outline' onClick={handleBackToUpload}>
                  Start New Enrichment
                </Button>
                {enrichmentStatus === 'completed' && (
                  <Button
                    onClick={() => {
                      // Export functionality could be added here
                      toast.success('Export feature coming soon!')
                    }}
                    className='bg-green-600 hover:bg-green-700 text-white'
                  >
                    Export Results
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* SEO Audit Section */}
        <div
          data-section='seo-audit'
          className='rounded-xl p-6 shadow-lg'
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-primary)',
          }}
        >
          <div className='mb-4'>
            <h2
              className='text-2xl font-bold mb-2'
              style={{color: 'var(--text-primary)'}}
            >
              SEO Audit
            </h2>
            <p style={{color: 'var(--text-secondary)'}}>
              Analyze and optimize your website&apos;s SEO performance
            </p>
          </div>
          <SeoAudit />
        </div>

        {/* Settings Section */}
        <div
          data-section='settings'
          className='rounded-xl p-6 shadow-lg'
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-primary)',
          }}
        >
          <div className='mb-4'>
            <h2
              className='text-2xl font-bold mb-2'
              style={{color: 'var(--text-primary)'}}
            >
              Settings
            </h2>
            <p style={{color: 'var(--text-secondary)'}}>
              Configure your API keys and preferences
            </p>
          </div>
          <Button
            onClick={() => setShowApiKeyModal(true)}
            variant='outline'
            style={{
              borderColor: 'var(--border-primary)',
              color: 'var(--text-secondary)',
            }}
          >
            Configure API Keys
          </Button>
        </div>
      </div>

      {/* Sticky Context Menu */}
      <StickyContextMenu
        context={
          currentContext as
            | 'dashboard'
            | 'fire-enrich'
            | 'seo-audit'
            | 'settings'
        }
        onMenuItemClick={handleMenuAction}
      />
    </div>
  )

  return (
    <div className={`min-h-screen ${className}`}>
      <ThreeColumnLayout
        leftSidebar={showLeftSidebar ? <LeftSidebar /> : undefined}
        centerContent={renderMainContent()}
        rightSidebar={showRightSidebar ? <RightSidebar /> : undefined}
        showLeftSidebar={showLeftSidebar}
        showRightSidebar={showRightSidebar}
      />

      {/* API Key Modal */}
      <Dialog open={showApiKeyModal} onOpenChange={setShowApiKeyModal}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Configure API Keys</DialogTitle>
            <DialogDescription>
              Enter your API keys to enable full functionality. Your keys are
              stored locally and never sent to our servers.
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4'>
            {missingKeys.firecrawl && (
              <div className='space-y-2'>
                <label className='text-sm font-medium'>Firecrawl API Key</label>
                <Input
                  type='password'
                  placeholder='Enter your Firecrawl API key'
                  value={firecrawlApiKey}
                  onChange={(e) => setFirecrawlApiKey(e.target.value)}
                />
                <Button
                  variant='link'
                  size='sm'
                  onClick={openFirecrawlWebsite}
                  className='p-0 h-auto text-xs'
                >
                  Get your API key from firecrawl.dev
                  <ExternalLink className='w-3 h-3 ml-1' />
                </Button>
              </div>
            )}

            {missingKeys.openai && (
              <div className='space-y-2'>
                <label className='text-sm font-medium'>OpenAI API Key</label>
                <Input
                  type='password'
                  placeholder='Enter your OpenAI API key'
                  value={openaiApiKey}
                  onChange={(e) => setOpenaiApiKey(e.target.value)}
                />
                <Button
                  variant='link'
                  size='sm'
                  onClick={openOpenAIWebsite}
                  className='p-0 h-auto text-xs'
                >
                  Get your API key from platform.openai.com
                  <ExternalLink className='w-3 h-3 ml-1' />
                </Button>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant='outline' onClick={() => setShowApiKeyModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleApiKeySubmit} disabled={isValidatingApiKey}>
              {isValidatingApiKey && (
                <Loader2 className='w-4 h-4 mr-2 animate-spin' />
              )}
              Save Keys
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CSVUploadComponent
