'use client'

import {useState, useCallback} from 'react'
import * as Papa from 'papaparse'
import {FileUpload} from '@/components/file-upload'
import {CSVRow} from '@/lib/ai/types'
import {Button} from '@/components/ui/button'
import {FIRE_ENRICH_CONFIG, ERROR_MESSAGES} from './config'
import {AlertCircle, CheckCircle, FileSpreadsheet, Upload} from 'lucide-react'

interface CSVUploaderProps {
  onUpload: (rows: CSVRow[], columns: string[]) => void
}

export function CSVUploader({onUpload}: CSVUploaderProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [debugInfo, setDebugInfo] = useState<string | null>(null)

  const processCSV = useCallback(
    (file: File) => {
      console.log('🔄 Starting CSV processing:', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      })

      setIsProcessing(true)
      setError(null)
      setSuccess(null)
      setDebugInfo(
        `Processing file: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`
      )

      Papa.parse(file, {
        complete: (results) => {
          console.log('📊 CSV parsing complete:', {
            rowCount: results.data?.length || 0,
            errorCount: results.errors?.length || 0,
            metaInfo: results.meta,
          })

          if (results.errors.length > 0) {
            console.error('❌ CSV parsing errors:', results.errors)
            setError(`CSV parsing error: ${results.errors[0].message}`)
            setDebugInfo(
              `Parsing failed with ${results.errors.length} error(s)`
            )
            setIsProcessing(false)
            return
          }

          if (!results.data || results.data.length === 0) {
            console.warn('⚠️ CSV file is empty')
            setError('CSV file is empty')
            setDebugInfo('No data rows found in file')
            setIsProcessing(false)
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
            setError(
              `${ERROR_MESSAGES.TOO_MANY_COLUMNS}\n${ERROR_MESSAGES.UPGRADE_PROMPT}`
            )
            setDebugInfo(
              `Found ${headers.length} columns, limit is ${FIRE_ENRICH_CONFIG.CSV_LIMITS.MAX_COLUMNS}`
            )
            setIsProcessing(false)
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
            setError('No valid data rows found in CSV')
            setDebugInfo('All rows were empty after filtering')
            setIsProcessing(false)
            return
          }

          // Check row limit
          if (validRows.length > FIRE_ENRICH_CONFIG.CSV_LIMITS.MAX_ROWS) {
            console.warn('⚠️ Too many rows:', validRows.length)
            setError(
              `${ERROR_MESSAGES.TOO_MANY_ROWS}\n${ERROR_MESSAGES.UPGRADE_PROMPT}`
            )
            setDebugInfo(
              `Found ${validRows.length} rows, limit is ${FIRE_ENRICH_CONFIG.CSV_LIMITS.MAX_ROWS}`
            )
            setIsProcessing(false)
            return
          }

          console.log('🎉 CSV processing successful, calling onUpload')
          setSuccess(
            `Successfully processed ${validRows.length} rows with ${headers.length} columns`
          )
          setDebugInfo(
            `Ready to upload: ${validRows.length} rows, ${headers.length} columns`
          )
          setIsProcessing(false)

          // Call the onUpload callback
          try {
            onUpload(validRows, headers)
          } catch (uploadError) {
            console.error('❌ Upload callback error:', uploadError)
            setError(
              `Upload failed: ${uploadError instanceof Error ? uploadError.message : 'Unknown error'}`
            )
            setSuccess(null)
          }
        },
        header: true,
        skipEmptyLines: true,
        transformHeader: (header) => header.trim(),
        transform: (value) => value.trim(),
        error: (error) => {
          console.error('❌ Papa Parse error:', error)
          setError(`File parsing error: ${error.message}`)
          setDebugInfo(`Parse error: ${error.message}`)
          setIsProcessing(false)
        },
      })
    },
    [onUpload]
  )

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
        setError('Please select a valid CSV file (.csv)')
        setDebugInfo(`File type: ${file.type || 'unknown'}, Name: ${file.name}`)
        return
      }

      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        console.warn('⚠️ File too large:', file.size)
        setError('File is too large. Please select a file smaller than 10MB.')
        setDebugInfo(`File size: ${(file.size / 1024 / 1024).toFixed(2)} MB`)
        return
      }

      console.log('✅ File validation passed, processing...')
      processCSV(file)
    }
  }

  return (
    <div className='w-full max-w-2xl mx-auto space-y-6'>
      <div className='text-center mb-6'>
        <h2 className='text-xl font-semibold mb-1'>Upload Your CSV File</h2>
        <p className='text-sm text-muted-foreground'>
          Start by uploading a CSV file containing email addresses
        </p>
      </div>

      <FileUpload onChange={handleFileChange} />

      {/* Debug Info */}
      {debugInfo && (
        <div className='mt-4 p-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-sm dark:bg-blue-950/20 dark:border-blue-900/30 dark:text-blue-400'>
          <div className='flex items-center gap-2'>
            <FileSpreadsheet className='w-4 h-4' />
            <span className='font-medium'>Debug Info:</span>
          </div>
          <p className='mt-1'>{debugInfo}</p>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className='mt-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl animate-fade-in dark:bg-green-950/20 dark:border-green-900/30 dark:text-green-400'>
          <div className='flex items-center gap-2'>
            <CheckCircle className='w-5 h-5' />
            <span className='font-semibold'>Success!</span>
          </div>
          <p className='text-sm mt-1'>{success}</p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className='mt-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl animate-fade-in dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-400'>
          <div className='flex items-center gap-2'>
            <AlertCircle className='w-5 h-5' />
            <span className='font-semibold'>Error:</span>
          </div>
          <p className='text-sm mt-1 whitespace-pre-line'>{error}</p>
        </div>
      )}

      {/* Processing State */}
      {isProcessing && (
        <div className='mt-4 text-center animate-fade-in'>
          <div className='inline-flex items-center gap-3 px-6 py-3 bg-orange-100 rounded-full dark:bg-orange-950/20'>
            <div className='w-2 h-2 bg-orange-500 rounded-full animate-pulse' />
            <p className='text-sm font-medium text-orange-700 dark:text-orange-400'>
              Processing CSV file...
            </p>
          </div>
        </div>
      )}

      {/* Upload Limits Info */}
      <div className='mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm dark:bg-gray-950/20 dark:border-gray-800'>
        <h4 className='font-medium text-gray-900 dark:text-gray-100 mb-2'>
          Upload Limits:
        </h4>
        <ul className='text-gray-600 dark:text-gray-400 space-y-1'>
          <li>• Maximum {FIRE_ENRICH_CONFIG.CSV_LIMITS.MAX_ROWS} rows</li>
          <li>• Maximum {FIRE_ENRICH_CONFIG.CSV_LIMITS.MAX_COLUMNS} columns</li>
          <li>• File size limit: 10MB</li>
          <li>• Supported format: CSV (.csv)</li>
        </ul>
      </div>
    </div>
  )
}
