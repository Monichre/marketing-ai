import { BrandDetectionOptions } from './brand-detection-utils'

/**
 * Default brand detection options
 */
const DEFAULT_OPTIONS: BrandDetectionOptions = {
  caseSensitive: false,
  exactMatch: false,
  allowPartialWords: true,
  minConfidence: 0.7,
  aliases: []
}

/**
 * Brand-specific detection configurations
 */
const BRAND_CONFIGS: Record<string, Partial<BrandDetectionOptions>> = {
  // Tech companies that need exact matching
  'OpenAI': {
    exactMatch: true,
    caseSensitive: false,
    aliases: ['Open AI', 'GPT', 'ChatGPT']
  },
  'Anthropic': {
    exactMatch: true,
    caseSensitive: false,
    aliases: ['Claude', 'Anthropic AI']
  },
  'Google': {
    exactMatch: false,
    caseSensitive: false,
    aliases: ['Alphabet', 'Google Cloud', 'GCP']
  },
  'Microsoft': {
    exactMatch: false,
    caseSensitive: false,
    aliases: ['MSFT', 'Azure', 'MS']
  },
  'Apple': {
    exactMatch: true, // Avoid matching "apple" the fruit
    caseSensitive: false,
    aliases: ['AAPL', 'iOS', 'macOS']
  },
  'Meta': {
    exactMatch: false,
    caseSensitive: false,
    aliases: ['Facebook', 'Instagram', 'WhatsApp', 'FB']
  },
  'Amazon': {
    exactMatch: false,
    caseSensitive: false,
    aliases: ['AWS', 'AMZN', 'Amazon Web Services']
  },

  // Generic patterns for common brand types
  'Salesforce': {
    exactMatch: false,
    caseSensitive: false,
    aliases: ['CRM', 'Salesforce.com']
  },
  'HubSpot': {
    exactMatch: false,
    caseSensitive: false,
    aliases: ['Hubspot', 'HubSpot CRM']
  },
  'Slack': {
    exactMatch: true, // Avoid matching "slack" as in loose
    caseSensitive: false,
    aliases: []
  },
  'Zoom': {
    exactMatch: true, // Avoid matching "zoom" as in zoom in
    caseSensitive: false,
    aliases: ['Zoom Video', 'Zoom Meetings']
  }
}

/**
 * Gets detection options for a specific brand
 */
export function getBrandDetectionOptions( brandName: string ): BrandDetectionOptions {
  const brandKey = findBrandKey( brandName )
  const brandConfig = brandKey ? BRAND_CONFIGS[brandKey] : {}

  return {
    ...DEFAULT_OPTIONS,
    ...brandConfig
  }
}

/**
 * Finds the brand key that matches the given brand name (case-insensitive)
 */
function findBrandKey( brandName: string ): string | null {
  const normalizedName = brandName.toLowerCase()

  // First try exact match
  for ( const key of Object.keys( BRAND_CONFIGS ) ) {
    if ( key.toLowerCase() === normalizedName ) {
      return key
    }
  }

  // Then try alias match
  for ( const [key, config] of Object.entries( BRAND_CONFIGS ) ) {
    if ( config.aliases ) {
      for ( const alias of config.aliases ) {
        if ( alias.toLowerCase() === normalizedName ) {
          return key
        }
      }
    }
  }

  return null
}

/**
 * Adds or updates a brand configuration
 */
export function setBrandDetectionConfig(
  brandName: string,
  config: Partial<BrandDetectionOptions>
): void {
  BRAND_CONFIGS[brandName] = { ...BRAND_CONFIGS[brandName], ...config }
}

/**
 * Gets all configured brand names
 */
export function getAllConfiguredBrands(): string[] {
  return Object.keys( BRAND_CONFIGS )
} 