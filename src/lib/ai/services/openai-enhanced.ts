/**
 * Enhanced OpenAI Service with Backward Compatibility
 * Wraps the new enhanced service while maintaining existing interface
 */

import { z } from 'zod'
import { OpenAIServiceEnhanced } from '../core/openai-service-enhanced'
import { AIServiceFactory } from '../core/ai-service-factory'
import type { EnrichmentField, EnrichmentResult } from '@/lib/ai/types'

export class OpenAIServiceWithEnrichment {
  private service: OpenAIServiceEnhanced
  
  constructor(apiKey: string) {
    this.service = AIServiceFactory.create({
      provider: 'openai',
      config: {
        apiKey,
        defaultModel: 'gpt-4o',
        defaultTemperature: 0.1, // Lower temperature for extraction tasks
        defaultMaxTokens: 4096,
        timeout: 30000,
        maxRetries: 3,
        rateLimitRpm: 3500,
        rateLimitTpm: 200000,
      }
    }) as OpenAIServiceEnhanced
  }

  /**
   * Create enrichment schema (backward compatibility)
   */
  createEnrichmentSchema(fields: EnrichmentField[]) {
    const schemaProperties: Record<string, z.ZodTypeAny> = {}

    fields.forEach(field => {
      let fieldSchema: z.ZodTypeAny

      switch (field.type) {
        case 'string':
          fieldSchema = z.string()
          break
        case 'number':
          fieldSchema = z.number()
          break
        case 'boolean':
          fieldSchema = z.boolean()
          break
        case 'array':
          fieldSchema = z.array(z.string())
          break
        default:
          fieldSchema = z.string()
      }

      if (!field.required) {
        fieldSchema = fieldSchema.nullable()
      }

      schemaProperties[field.name] = fieldSchema
    })

    // Add confidence scores and source evidence for each field
    const confidenceProperties: Record<string, z.ZodTypeAny> = {}
    const sourceEvidenceProperties: Record<string, z.ZodTypeAny> = {}
    
    fields.forEach(field => {
      confidenceProperties[`${field.name}_confidence`] = z.number().min(0).max(1)
      sourceEvidenceProperties[`${field.name}_sources`] = z.array(z.object({
        url: z.string(),
        quote: z.string()
      })).nullable()
    })

    return z.object({
      ...schemaProperties,
      ...confidenceProperties,
      ...sourceEvidenceProperties,
    })
  }

  /**
   * Enhanced structured data extraction with corroboration
   */
  async extractStructuredDataWithCorroboration(
    content: string,
    fields: EnrichmentField[],
    context: Record<string, string>
  ): Promise<Record<string, EnrichmentResult>> {
    try {
      const schema = this.createCorroboratedEnrichmentSchema(fields)
      const fieldDescriptions = fields
        .map(f => `- ${f.name}: ${f.description}`)
        .join('\n')

      // Format context to emphasize company identity
      const contextInfo = Object.entries(context)
        .map(([key, value]) => {
          if (key === 'targetDomain' && value) {
            return `Company Domain: ${value} (if you see content from this domain, it's likely the target company)`
          }
          if (key === 'name' || key === '_parsed_name') {
            return `Person Name: ${value}`
          }
          return `${key}: ${value}`
        })
        .filter(line => !line.includes('undefined'))
        .join('\n')

      const customInstructions = context.instruction ? `\n\n**SPECIFIC INSTRUCTIONS FOR THIS EXTRACTION**:\n${context.instruction}` : ''

      // Trim content to prevent token overflow
      const MAX_CONTENT_CHARS = 400000
      let trimmedContent = content
      if (content.length > MAX_CONTENT_CHARS) {
        console.log(`[OPENAI] Content too long (${content.length} chars), trimming to ${MAX_CONTENT_CHARS} chars`)
        trimmedContent = content.substring(0, MAX_CONTENT_CHARS) + '\n\n[Content truncated due to length...]'
      }

      const systemPrompt = `You are an expert data extractor. Extract information with evidence from each source.

**CRITICAL INSTRUCTIONS**:
1. For EACH field, find ALL mentions across ALL sources
2. Return an array of evidence for each field
3. Each evidence entry must include:
   - value: The exact value found (or null if not found)
   - source_url: The URL where this was found
   - exact_text: The EXACT sentence/phrase containing this information (copy verbatim)
   - confidence: How confident you are in this specific extraction (0-1)
4. ONLY include evidence that is EXPLICITLY STATED in the content
5. DO NOT make up or infer values
6. If a source doesn't mention a field, DO NOT create evidence for it
7. For consensus_value: Choose the most common/reliable value from the evidence
8. For sources_agree: Set to true only if all sources have the same value
9. NEVER use placeholder values like "/", "-", "N/A", or "n/a" - use null instead
10. If information is not found, consensus_value should be null
11. DO NOT create fake URLs - only use URLs that actually appear in the content
12. ALWAYS capitalize fields properly:
    - Industry names should be capitalized (e.g., "Technology", "Healthcare", "Finance")
    - Company names should use proper casing (e.g., "OneTrust" not "onetrust")
    - Job titles should be capitalized (e.g., "Chief Executive Officer", "VP of Sales")

Context about the entity:
${contextInfo}${customInstructions}

Fields to extract:
${fieldDescriptions}`

      const response = await this.service.generateStructuredOutput(
        {
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: trimmedContent }
          ],
          temperature: 0.1,
          maxTokens: 4000,
        },
        schema
      )

      // Transform corroborated data into EnrichmentResult format
      return this.transformCorroboratedResponse(response, fields)
    } catch (error) {
      console.error('Enhanced extraction error:', error)
      // Fallback to original extraction method
      return this.extractStructuredDataOriginal(content, fields, context)
    }
  }

  /**
   * Original extraction method (fallback)
   */
  async extractStructuredDataOriginal(
    content: string,
    fields: EnrichmentField[],
    context: Record<string, string>
  ): Promise<Record<string, EnrichmentResult>> {
    try {
      const schema = this.createEnrichmentSchema(fields)
      const fieldDescriptions = fields
        .map(f => `- ${f.name}: ${f.description}`)
        .join('\n')

      const contextInfo = Object.entries(context)
        .map(([key, value]) => {
          if (key === 'targetDomain' && value) {
            return `Company Domain: ${value} (if you see content from this domain, it's likely the target company)`
          }
          if (key === 'name' || key === '_parsed_name') {
            return `Person Name: ${value}`
          }
          return `${key}: ${value}`
        })
        .filter(line => !line.includes('undefined'))
        .join('\n')

      // Trim content to prevent token overflow
      const MAX_CONTENT_CHARS = 400000
      let trimmedContent = content
      if (content.length > MAX_CONTENT_CHARS) {
        console.log(`[OPENAI] Content too long (${content.length} chars), trimming to ${MAX_CONTENT_CHARS} chars`)
        trimmedContent = content.substring(0, MAX_CONTENT_CHARS) + '\n\n[Content truncated due to length...]'
      }

      const systemPrompt = `You are an expert data extractor. Extract the requested information from the provided content with high accuracy.
            
**CRITICAL RULE**: You MUST ONLY extract information that is EXPLICITLY STATED in the provided content. DO NOT make up, guess, or infer any values. If the information is not clearly present in the text, you MUST return null.

**TARGET ENTITY - IMPORTANT**: You are ONLY extracting information about:
${contextInfo}

Fields to extract for the TARGET ENTITY ONLY:
${fieldDescriptions}

For each field, you must provide:
1. The extracted value (or null if not found)
2. A confidence score between 0 and 1
3. A sources array with URL and quote for each source`

      const response = await this.service.generateStructuredOutput(
        {
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: trimmedContent }
          ],
          temperature: 0.1,
          maxTokens: 4000,
        },
        schema
      )

      // Transform the flat structure into EnrichmentResult format
      return this.transformSimpleResponse(response, fields)
    } catch (error) {
      console.error('OpenAI extraction error:', error)
      throw new Error('Failed to extract structured data')
    }
  }

  /**
   * General structured data extraction
   */
  async extractStructuredData(
    prompt: string,
    schema: Record<string, string>
  ): Promise<Record<string, unknown>> {
    try {
      const schemaDescription = Object.entries(schema)
        .map(([key, type]) => `- ${key}: ${type}`)
        .join('\n')

      const systemPrompt = `Extract structured data based on the prompt. Return valid JSON matching this schema:
${schemaDescription}

**CRITICAL RULES**:
1. ONLY extract information that is EXPLICITLY STATED in the provided content
2. DO NOT make up, guess, or infer any values
3. If information is not found in the content, you MUST use null
4. Return ONLY valid JSON
5. Ensure all strings are properly escaped
6. Keep values concise`

      const response = await this.service.generateStructuredOutput(
        {
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
          temperature: 0.3,
          maxTokens: 2000,
        },
        z.record(z.unknown()) // Generic schema for flexible extraction
      )

      return response
    } catch (error) {
      console.error('OpenAI extraction error:', error)
      return {}
    }
  }

  /**
   * Generate search queries for targeted field discovery
   */
  async generateSearchQueries(
    context: Record<string, string>,
    targetField: string,
    existingQueries: string[] = []
  ): Promise<string[]> {
    try {
      const systemPrompt = `Generate effective search queries to find information about "${targetField}" for the given entity.
            
Rules:
1. Generate 2-3 different search queries
2. Use various search strategies (company name + field, person name + company, domain search, etc.)
3. Make queries specific and likely to return relevant results
4. Avoid queries that are too generic
5. If email is provided, intelligently parse it to extract useful components`

      const response = await this.service.generateStructuredOutput(
        {
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Context: ${JSON.stringify(context)}\n\nPrevious queries tried: ${existingQueries.join(', ')}\n\nGenerate new search queries to find: ${targetField}` }
          ],
          temperature: 0.7,
          maxTokens: 500,
        },
        z.object({
          queries: z.array(z.string())
        })
      )

      return response.queries || []
    } catch (error) {
      console.error('Query generation error:', error)
      return []
    }
  }

  // Helper methods
  private createCorroboratedEnrichmentSchema(fields: EnrichmentField[]) {
    const schemaProperties: Record<string, z.ZodTypeAny> = {}

    fields.forEach(field => {
      let valueSchema: z.ZodTypeAny
      switch (field.type) {
        case 'string':
          valueSchema = z.string()
          break
        case 'number':
          valueSchema = z.number()
          break
        case 'boolean':
          valueSchema = z.boolean()
          break
        case 'array':
          valueSchema = z.array(z.string())
          break
        default:
          valueSchema = z.string()
      }
      valueSchema = valueSchema.nullable()

      const evidenceSchema = z.object({
        value: valueSchema,
        source_url: z.string(),
        exact_text: z.string(),
        confidence: z.number().min(0).max(1),
      })

      schemaProperties[field.name] = z.object({
        evidence: z.array(evidenceSchema),
        consensus_value: valueSchema,
        consensus_confidence: z.number().min(0).max(1),
        sources_agree: z.boolean(),
      })
    })

    return z.object(schemaProperties)
  }

  private transformCorroboratedResponse(
    parsed: Record<string, any>,
    fields: EnrichmentField[]
  ): Record<string, EnrichmentResult> {
    const results: Record<string, EnrichmentResult> = {}

    fields.forEach(field => {
      const fieldData = parsed[field.name]
      if (!fieldData) return

      const validEvidence = fieldData.evidence.filter((e: any) => 
        e.value !== null && e.confidence > 0.2 && e.exact_text && e.exact_text.trim() !== ''
      )

      if (validEvidence.length > 0 && fieldData.consensus_confidence > 0.2) {
        let consensusValue = fieldData.consensus_value
        if (consensusValue === '/' || consensusValue === '-' || consensusValue === 'N/A' || consensusValue === 'n/a') {
          consensusValue = null
        }

        if (consensusValue !== null && consensusValue !== undefined && consensusValue !== '') {
          const validSourceContext = validEvidence
            .filter((e: any) => e.exact_text && e.exact_text.trim() !== '')
            .map((e: any) => ({
              url: e.source_url,
              snippet: e.exact_text,
            }))

          results[field.name] = {
            field: field.name,
            value: consensusValue,
            confidence: fieldData.consensus_confidence,
            source: validEvidence.map((e: any) => e.source_url).join(', '),
            sourceContext: validSourceContext,
            corroboration: {
              evidence: validEvidence,
              sources_agree: fieldData.sources_agree,
            },
          }
        }
      }
    })

    return results
  }

  private transformSimpleResponse(
    parsed: Record<string, any>,
    fields: EnrichmentField[]
  ): Record<string, EnrichmentResult> {
    const results: Record<string, EnrichmentResult> = {}

    fields.forEach(field => {
      let value = parsed[field.name]
      let confidence = parsed[`${field.name}_confidence`] as number
      const sourcesWithQuotes = parsed[`${field.name}_sources`] as Array<{ url: string, quote: string }> | null

      // Filter out invalid placeholder values
      if (value === '/' || value === '-' || value === 'N/A' || value === 'n/a') {
        value = null
      }

      // Only include results with actual data found (confidence > 0.3)
      if (value !== null && value !== undefined && confidence > 0.3) {
        results[field.name] = {
          field: field.name,
          value,
          confidence,
          source: sourcesWithQuotes ? sourcesWithQuotes.map(s => s.url).join(', ') : 'structured_extraction',
          sourceContext: sourcesWithQuotes ? sourcesWithQuotes.map(s => ({
            url: s.url,
            snippet: s.quote
          })) : undefined,
        }
      }
    })

    return results
  }
}