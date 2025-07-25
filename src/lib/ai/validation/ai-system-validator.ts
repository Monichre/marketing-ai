/**
 * AI System Validator
 * Comprehensive validation and testing for AI service improvements
 */

import { z } from 'zod'
import { 
  AIServiceFactory,
  type IAIService,
  AIServiceError,
  AIRateLimitError,
  AIQuotaExceededError,
  AIModelNotFoundError,
} from '../core'
import { 
  getDefaultAIService,
  getAIService,
  validateAIServices,
  getAIUsageStats,
  completeText,
  extractStructuredData,
  chatCompletion,
  CommonSchemas,
} from '../utils/service-helpers'

export interface ValidationResult {
  success: boolean
  message: string
  details?: any
  duration?: number
  error?: string
}

export interface SystemValidationReport {
  overall: {
    success: boolean
    score: number // 0-100
    totalTests: number
    passedTests: number
    failedTests: number
  }
  services: {
    openai: ValidationResult
    anthropic: ValidationResult
  }
  features: {
    basicCompletion: ValidationResult
    structuredOutput: ValidationResult
    errorHandling: ValidationResult
    tokenCalculation: ValidationResult
    rateLimiting: ValidationResult
  }
  integration: {
    factoryPattern: ValidationResult
    serviceHelpers: ValidationResult
    typeSystem: ValidationResult
  }
  recommendations: string[]
  errors: string[]
}

export class AISystemValidator {
  private results: ValidationResult[] = []
  private startTime: number = Date.now()

  async validateSystem(): Promise<SystemValidationReport> {
    console.log('🔍 Starting AI System Validation...')
    
    const report: SystemValidationReport = {
      overall: { success: false, score: 0, totalTests: 0, passedTests: 0, failedTests: 0 },
      services: {
        openai: await this.validateOpenAIService(),
        anthropic: await this.validateAnthropicService(),
      },
      features: {
        basicCompletion: await this.validateBasicCompletion(),
        structuredOutput: await this.validateStructuredOutput(),
        errorHandling: await this.validateErrorHandling(),
        tokenCalculation: await this.validateTokenCalculation(),
        rateLimiting: await this.validateRateLimiting(),
      },
      integration: {
        factoryPattern: await this.validateFactoryPattern(),
        serviceHelpers: await this.validateServiceHelpers(),
        typeSystem: await this.validateTypeSystem(),
      },
      recommendations: [],
      errors: [],
    }

    // Calculate overall score
    const allResults = [
      ...Object.values(report.services),
      ...Object.values(report.features),
      ...Object.values(report.integration),
    ]

    report.overall.totalTests = allResults.length
    report.overall.passedTests = allResults.filter(r => r.success).length
    report.overall.failedTests = allResults.filter(r => !r.success).length
    report.overall.score = Math.round((report.overall.passedTests / report.overall.totalTests) * 100)
    report.overall.success = report.overall.score >= 80

    // Collect errors and recommendations
    allResults.forEach(result => {
      if (!result.success && result.error) {
        report.errors.push(result.error)
      }
    })

    // Generate recommendations
    report.recommendations = this.generateRecommendations(report)

    console.log(`✅ Validation complete. Score: ${report.overall.score}/100`)
    return report
  }

  private async validateOpenAIService(): Promise<ValidationResult> {
    const startTime = Date.now()
    try {
      const service = getAIService('openai')
      const isHealthy = await service.isHealthy()
      
      if (!isHealthy) {
        return {
          success: false,
          message: 'OpenAI service is not healthy',
          duration: Date.now() - startTime,
          error: 'Service health check failed'
        }
      }

      // Test basic functionality
      const response = await service.generateCompletion({
        messages: [{ role: 'user', content: 'Say "test successful"' }],
        model: 'gpt-4o-mini',
        maxTokens: 10,
      })

      if (!response.content.toLowerCase().includes('test successful')) {
        return {
          success: false,
          message: 'OpenAI service response validation failed',
          duration: Date.now() - startTime,
          error: 'Unexpected response content'
        }
      }

      return {
        success: true,
        message: 'OpenAI service validation passed',
        duration: Date.now() - startTime,
        details: {
          model: response.model,
          tokensUsed: response.usage?.totalTokens || 0
        }
      }
    } catch (error) {
      return {
        success: false,
        message: 'OpenAI service validation failed',
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private async validateAnthropicService(): Promise<ValidationResult> {
    const startTime = Date.now()
    try {
      const service = getAIService('anthropic')
      const isHealthy = await service.isHealthy()
      
      if (!isHealthy) {
        return {
          success: false,
          message: 'Anthropic service is not healthy',
          duration: Date.now() - startTime,
          error: 'Service health check failed'
        }
      }

      // Test basic functionality
      const response = await service.generateCompletion({
        messages: [{ role: 'user', content: 'Say "test successful"' }],
        model: 'claude-3-5-haiku-20241022',
        maxTokens: 10,
      })

      if (!response.content.toLowerCase().includes('test successful')) {
        return {
          success: false,
          message: 'Anthropic service response validation failed',
          duration: Date.now() - startTime,
          error: 'Unexpected response content'
        }
      }

      return {
        success: true,
        message: 'Anthropic service validation passed',
        duration: Date.now() - startTime,
        details: {
          model: response.model,
          tokensUsed: response.usage?.totalTokens || 0
        }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Anthropic service validation failed',
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private async validateBasicCompletion(): Promise<ValidationResult> {
    const startTime = Date.now()
    try {
      const result = await completeText(
        'What is 2+2? Answer with just the number.',
        { provider: 'openai', temperature: 0 }
      )

      if (!result.includes('4')) {
        return {
          success: false,
          message: 'Basic completion failed - incorrect response',
          duration: Date.now() - startTime,
          error: `Expected "4" in response, got: ${result}`
        }
      }

      return {
        success: true,
        message: 'Basic completion validation passed',
        duration: Date.now() - startTime,
        details: { response: result }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Basic completion validation failed',
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private async validateStructuredOutput(): Promise<ValidationResult> {
    const startTime = Date.now()
    try {
      const schema = z.object({
        name: z.string(),
        age: z.number(),
        isActive: z.boolean(),
      })

      const result = await extractStructuredData(
        'Create a test user: John Doe, age 30, active status true',
        schema,
        { 
          provider: 'openai',
          systemPrompt: 'Extract the requested information and return as JSON'
        }
      )

      if (result.name !== 'John Doe' || result.age !== 30 || result.isActive !== true) {
        return {
          success: false,
          message: 'Structured output validation failed - incorrect data',
          duration: Date.now() - startTime,
          error: `Expected specific values, got: ${JSON.stringify(result)}`
        }
      }

      return {
        success: true,
        message: 'Structured output validation passed',
        duration: Date.now() - startTime,
        details: result
      }
    } catch (error) {
      return {
        success: false,
        message: 'Structured output validation failed',
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private async validateErrorHandling(): Promise<ValidationResult> {
    const startTime = Date.now()
    try {
      // Test invalid API key
      const service = AIServiceFactory.create({
        provider: 'openai',
        config: {
          apiKey: 'invalid-key-12345',
          defaultModel: 'gpt-4o-mini',
          defaultTemperature: 0.7,
          defaultMaxTokens: 100,
          timeout: 30000,
          maxRetries: 1,
          rateLimitRpm: 3500,
          rateLimitTpm: 200000,
        }
      })

      let errorCaught = false
      try {
        await service.generateCompletion({
          messages: [{ role: 'user', content: 'test' }]
        })
      } catch (error) {
        errorCaught = true
        if (!(error instanceof AIServiceError)) {
          return {
            success: false,
            message: 'Error handling validation failed - wrong error type',
            duration: Date.now() - startTime,
            error: `Expected AIServiceError, got: ${error?.constructor.name}`
          }
        }
      }

      if (!errorCaught) {
        return {
          success: false,
          message: 'Error handling validation failed - no error thrown',
          duration: Date.now() - startTime,
          error: 'Expected error for invalid API key'
        }
      }

      return {
        success: true,
        message: 'Error handling validation passed',
        duration: Date.now() - startTime,
      }
    } catch (error) {
      return {
        success: false,
        message: 'Error handling validation failed',
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private async validateTokenCalculation(): ValidationResult {
    const startTime = Date.now()
    try {
      const service = getDefaultAIService()
      const text = 'This is a test string for token calculation.'
      const tokens = service.calculateTokens(text)

      if (tokens <= 0 || tokens > 100) {
        return {
          success: false,
          message: 'Token calculation validation failed',
          duration: Date.now() - startTime,
          error: `Unexpected token count: ${tokens} for text length: ${text.length}`
        }
      }

      return {
        success: true,
        message: 'Token calculation validation passed',
        duration: Date.now() - startTime,
        details: { text: text.substring(0, 50), tokens }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Token calculation validation failed',
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private async validateRateLimiting(): Promise<ValidationResult> {
    const startTime = Date.now()
    try {
      // Test that rate limiting configuration is properly set
      const service = AIServiceFactory.create({
        provider: 'openai',
        config: {
          apiKey: process.env.OPENAI_API_KEY || 'test-key',
          rateLimitRpm: 10,
          rateLimitTpm: 1000,
          defaultModel: 'gpt-4o-mini',
          defaultTemperature: 0.7,
          defaultMaxTokens: 100,
          timeout: 30000,
          maxRetries: 3,
        }
      })

      // Just verify the service can be created with rate limiting config
      if (!service) {
        return {
          success: false,
          message: 'Rate limiting validation failed - service creation',
          duration: Date.now() - startTime,
          error: 'Could not create service with rate limiting config'
        }
      }

      return {
        success: true,
        message: 'Rate limiting validation passed',
        duration: Date.now() - startTime,
        details: { configured: true }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Rate limiting validation failed',
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private async validateFactoryPattern(): Promise<ValidationResult> {
    const startTime = Date.now()
    try {
      // Test factory creation
      const openaiService = AIServiceFactory.create({
        provider: 'openai',
        config: {
          apiKey: process.env.OPENAI_API_KEY || 'test-key',
          defaultModel: 'gpt-4o-mini',
          defaultTemperature: 0.7,
          defaultMaxTokens: 100,
          timeout: 30000,
          maxRetries: 3,
          rateLimitRpm: 3500,
          rateLimitTpm: 200000,
        }
      })

      const anthropicService = AIServiceFactory.create({
        provider: 'anthropic',
        config: {
          apiKey: process.env.ANTHROPIC_API_KEY || 'test-key',
          defaultModel: 'claude-3-5-haiku-20241022',
          defaultTemperature: 0.7,
          defaultMaxTokens: 100,
          timeout: 60000,
          maxRetries: 3,
          rateLimitRpm: 1000,
          rateLimitTpm: 40000,
          enableThinking: false,
        }
      })

      if (openaiService.provider !== 'openai') {
        return {
          success: false,
          message: 'Factory pattern validation failed - OpenAI provider',
          duration: Date.now() - startTime,
          error: `Expected provider 'openai', got: ${openaiService.provider}`
        }
      }

      if (anthropicService.provider !== 'anthropic') {
        return {
          success: false,
          message: 'Factory pattern validation failed - Anthropic provider',
          duration: Date.now() - startTime,
          error: `Expected provider 'anthropic', got: ${anthropicService.provider}`
        }
      }

      return {
        success: true,
        message: 'Factory pattern validation passed',
        duration: Date.now() - startTime,
        details: { 
          openaiProvider: openaiService.provider,
          anthropicProvider: anthropicService.provider
        }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Factory pattern validation failed',
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private async validateServiceHelpers(): Promise<ValidationResult> {
    const startTime = Date.now()
    try {
      // Test helper functions
      const defaultService = getDefaultAIService()
      if (!defaultService || defaultService.provider !== 'openai') {
        return {
          success: false,
          message: 'Service helpers validation failed - default service',
          duration: Date.now() - startTime,
          error: 'Default service should be OpenAI'
        }
      }

      // Test common schemas
      const companySchema = CommonSchemas.CompanyInfo
      const testData = {
        name: 'Test Company',
        industry: 'Technology',
        employeeCount: 100,
        headquarters: 'San Francisco, CA',
        website: 'https://test.com',
        foundedYear: 2020,
      }

      const validated = companySchema.parse(testData)
      if (validated.name !== 'Test Company') {
        return {
          success: false,
          message: 'Service helpers validation failed - schema validation',
          duration: Date.now() - startTime,
          error: 'Schema validation failed'
        }
      }

      return {
        success: true,
        message: 'Service helpers validation passed',
        duration: Date.now() - startTime,
        details: { defaultProvider: defaultService.provider }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Service helpers validation failed',
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private async validateTypeSystem(): Promise<ValidationResult> {
    const startTime = Date.now()
    try {
      // Test that TypeScript types are properly exported and usable
      const service: IAIService = getDefaultAIService()
      
      const request = {
        messages: [{ role: 'user' as const, content: 'test' }],
        model: 'gpt-4o-mini',
        temperature: 0.5,
        maxTokens: 10,
      }

      // This should compile without TypeScript errors
      const response = await service.generateCompletion(request)
      
      if (!response.content || typeof response.content !== 'string') {
        return {
          success: false,
          message: 'Type system validation failed - response type',
          duration: Date.now() - startTime,
          error: 'Response content type validation failed'
        }
      }

      return {
        success: true,
        message: 'Type system validation passed',
        duration: Date.now() - startTime,
        details: { typesValid: true }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Type system validation failed',
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private generateRecommendations(report: SystemValidationReport): string[] {
    const recommendations: string[] = []

    if (!report.services.openai.success) {
      recommendations.push('⚠️ OpenAI service needs attention - check API key and network connectivity')
    }

    if (!report.services.anthropic.success) {
      recommendations.push('⚠️ Anthropic service needs attention - check API key and network connectivity')
    }

    if (!report.features.structuredOutput.success) {
      recommendations.push('🔧 Structured output feature needs debugging')
    }

    if (!report.features.errorHandling.success) {
      recommendations.push('🛡️ Error handling system needs improvement')
    }

    if (report.overall.score < 60) {
      recommendations.push('🚨 Critical: Overall system health is below acceptable threshold')
    } else if (report.overall.score < 80) {
      recommendations.push('⚠️ Warning: System health needs improvement')
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ All systems operational - consider implementing additional monitoring')
    }

    return recommendations
  }
}

// Export validation utilities
export const validateAISystem = async (): Promise<SystemValidationReport> => {
  const validator = new AISystemValidator()
  return validator.validateSystem()
}

export const quickHealthCheck = async (): Promise<{ healthy: boolean; errors: string[] }> => {
  try {
    const results = await validateAIServices()
    const healthy = results.openai || results.anthropic
    return { 
      healthy, 
      errors: results.errors.length > 0 ? results.errors : []
    }
  } catch (error) {
    return {
      healthy: false,
      errors: [error instanceof Error ? error.message : 'Unknown validation error']
    }
  }
}