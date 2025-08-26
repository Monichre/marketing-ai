/**
 * Centralized enrichment types for the Marketing AI platform
 * This file consolidates all enrichment-related type definitions
 */

import { z } from 'zod';

// CSV and Data Types
export interface CSVRow {
  [key: string]: string;
}

export interface EnrichmentField {
  name: string;
  displayName: string;
  description: string;
  type: 'string' | 'number' | 'boolean' | 'array';
  required: boolean;
}

export interface EnrichmentRequest {
  rows: CSVRow[];
  fields: EnrichmentField[];
  emailColumn: string;
  nameColumn?: string;
  useAgents?: boolean;
  useV2Architecture?: boolean;
}

// Result Types
export interface EnrichmentResult {
  field: string;
  value: string | number | boolean | string[] | null;
  confidence: number;
  source?: string;
  sourceContext?: Array<{
    url: string;
    snippet: string;
  }>;
  sourceCount?: number;
  corroboration?: {
    evidence: Array<{
      value: string | number | boolean | string[];
      source_url: string;
      exact_text: string;
      confidence: number;
    }>;
    sources_agree: boolean;
  };
}

export interface RowEnrichmentResult {
  rowIndex: number;
  originalData: CSVRow;
  enrichments: Record<string, EnrichmentResult>;
  status: 'pending' | 'processing' | 'completed' | 'error' | 'skipped';
  currentStep?: 'initializing' | 'searching' | 'scraping' | 'extracting' | 'finalizing';
  stepDetails?: string;
  error?: string;
}

export interface EnrichmentSession {
  id: string;
  totalRows: number;
  processedRows: number;
  results: RowEnrichmentResult[];
  status: 'active' | 'paused' | 'cancelled' | 'completed';
  startedAt: Date;
}

// Agent Architecture Types (from core/types.ts)
export const EmailContext = z.object({
  email: z.string().email(),
  domain: z.string(),
  companyDomain: z.string().optional(),
  personalName: z.string().optional(),
  companyNameGuess: z.string().optional(),
  isPersonalEmail: z.boolean(),
});

export type EmailContext = z.infer<typeof EmailContext>;

export const EnrichmentFieldSchema = z.object({
  name: z.string(),
  displayName: z.string(),
  description: z.string(),
  type: z.enum(['string', 'number', 'boolean', 'array']),
  required: z.boolean().default(false),
});

export type EnrichmentFieldType = z.infer<typeof EnrichmentFieldSchema>;

export const EnrichmentHandoff = z.object({
  email: z.string().email(),
  emailContext: EmailContext,
  requestedFields: z.array(EnrichmentFieldSchema),
  discoveredData: z.record(z.string(), z.any()).optional(),
  currentAgent: z.string().optional(),
  processedFields: z.array(z.string()).optional(),
});

export type EnrichmentHandoff = z.infer<typeof EnrichmentHandoff>;

export const AgentResult = z.object({
  fields: z.record(z.string(), z.any()),
  confidence: z.record(z.string(), z.number()),
  sources: z.record(z.string(), z.array(z.string())),
  errors: z.record(z.string(), z.string()).optional(),
});

export type AgentResult = z.infer<typeof AgentResult>;

// Extraction Context Types
export interface ExtractionContext {
  targetEntity: string;
  entityType: 'company' | 'person' | 'product' | 'other';
  targetDomain?: string;
  instruction?: string;
  validGithubUrls?: string[];
  previousAttempts?: number;
  [key: string]: unknown;
}

export interface SourceContext {
  url: string;
  snippet: string;
  confidence?: number;
  extractedAt?: Date;
}

export interface EvidenceItem {
  value: string | number | boolean | string[];
  source_url: string;
  exact_text: string;
  confidence: number;
}

export interface CorroborationData {
  evidence: EvidenceItem[];
  sources_agree: boolean;
  consensus_confidence: number;
}

// Field-specific Data Types
export interface CompanyData {
  name?: string;
  industry?: string;
  employeeCount?: number;
  headquarters?: string;
  website?: string;
  foundedYear?: number;
  revenue?: string;
  fundingStage?: string;
  description?: string;
}

export interface PersonData {
  name?: string;
  title?: string;
  company?: string;
  email?: string;
  linkedIn?: string;
  location?: string;
}

export interface TechStackData {
  languages?: string[];
  frameworks?: string[];
  databases?: string[];
  cloud?: string[];
  tools?: string[];
  apis?: string[];
}