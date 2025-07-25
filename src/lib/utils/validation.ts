/**
 * Validation utilities for consistent data validation
 */

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

export function isValidPipelineId(id: string): boolean {
  return /^[a-z0-9-]+$/.test(id) && id.length >= 3 && id.length <= 50
}

export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(uuid)
}

export function isValidPhoneNumber(phone: string): boolean {
  const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/
  return phoneRegex.test(phone)
}

export function isValidDomain(domain: string): boolean {
  const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/
  return domainRegex.test(domain)
}

export function validateRequiredFields<T extends Record<string, any>>(
  data: T,
  requiredFields: Array<keyof T>
): { isValid: boolean; errors: string[] } {
  const errors: string[] = []
  
  if (!data || typeof data !== 'object') {
    errors.push('Data must be an object')
    return { isValid: false, errors }
  }

  for (const field of requiredFields) {
    const value = data[field]
    if (value === null || value === undefined) {
      errors.push(`Required field '${String(field)}' is missing`)
    } else if (typeof value === 'string' && value.trim() === '') {
      errors.push(`Required field '${String(field)}' cannot be empty`)
    }
  }

  return { isValid: errors.length === 0, errors }
}

export function validatePipelineInput(
  input: unknown, 
  requiredFields: string[]
): { isValid: boolean; errors: string[] } {
  const errors: string[] = []
  
  if (!input || typeof input !== 'object') {
    errors.push('Input must be an object')
    return { isValid: false, errors }
  }

  const data = input as Record<string, unknown>
  
  for (const field of requiredFields) {
    if (!(field in data) || data[field] === null || data[field] === undefined) {
      errors.push(`Required field '${field}' is missing`)
    } else if (typeof data[field] === 'string' && (data[field] as string).trim() === '') {
      errors.push(`Required field '${field}' cannot be empty`)
    }
  }

  return { isValid: errors.length === 0, errors }
}

export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove basic HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim()
}

export function validateRange(
  value: number, 
  min: number, 
  max: number
): { isValid: boolean; error?: string } {
  if (value < min) {
    return { isValid: false, error: `Value must be at least ${min}` }
  }
  if (value > max) {
    return { isValid: false, error: `Value must be at most ${max}` }
  }
  return { isValid: true }
}

export function validateStringLength(
  value: string, 
  minLength = 0, 
  maxLength = Infinity
): { isValid: boolean; error?: string } {
  if (value.length < minLength) {
    return { isValid: false, error: `Text must be at least ${minLength} characters` }
  }
  if (value.length > maxLength) {
    return { isValid: false, error: `Text must be at most ${maxLength} characters` }
  }
  return { isValid: true }
}

export function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object') return Object.keys(value).length === 0
  return false
}

export function hasRequiredFields<T extends Record<string, any>>(
  obj: T, 
  fields: Array<keyof T>
): obj is T & Required<Pick<T, keyof T>> {
  return fields.every(field => 
    obj[field] !== null && 
    obj[field] !== undefined && 
    (typeof obj[field] !== 'string' || obj[field].trim() !== '')
  )
}