# Design Document

## Overview

This design addresses the critical technical debt issues in the Marketing AI platform's API and library structure. The solution focuses on fixing broken import paths, creating missing utilities, standardizing error handling, and ensuring type safety across the codebase.

## Architecture

### Current State Analysis

The codebase currently has several critical issues:

1. **Broken Import Paths**: The research API imports from non-existent paths
2. **Missing Utilities**: Skip-list functionality and type definitions are missing
3. **Inconsistent Error Handling**: Different API routes use different error patterns
4. **Type Safety Issues**: Missing interfaces and implicit any types

### Target Architecture

```
src/
├── app/api/
│   ├── ai/
│   │   ├── research/route.ts          # Fixed imports, proper typing
│   │   ├── fire-enrich/route.ts       # Complete utilities, error handling
│   │   └── firestarter/               # Consistent patterns
│   └── shared/
│       ├── validation.ts              # Centralized validation
│       ├── responses.ts               # Standardized responses
│       └── error-handling.ts          # Consistent error patterns
├── lib/
│   ├── ai/
│   │   ├── agent-architecture/
│   │   │   └── agents/
│   │   │       └── open-researcher-agent.ts  # Enhanced with API key support
│   │   ├── utils/
│   │   │   └── skip-list.ts           # New utility module
│   │   └── types/
│   │       └── enrichment.ts          # Centralized type definitions
│   └── utils/
│       └── api-helpers.ts             # Shared API utilities
```

## Components and Interfaces

### 1. Fixed Import System

**Purpose**: Resolve all broken import paths by updating to correct locations

**Implementation**:
- Update research API to import from correct agent path
- Create missing utility modules in appropriate locations
- Ensure all imports use consistent path aliases

### 2. Type Safety Layer

**Purpose**: Provide comprehensive TypeScript support across all modules

**Key Interfaces**:
```typescript
// src/lib/ai/types/enrichment.ts
export interface EnrichmentRequest {
  rows: CSVRow[];
  fields: EnrichmentField[];
  emailColumn: string;
  nameColumn?: string;
}

export interface RowEnrichmentResult {
  rowIndex: number;
  originalData: Record<string, string>;
  enrichments: Record<string, EnrichmentResult>;
  status: 'pending' | 'processing' | 'completed' | 'error' | 'skipped';
  error?: string;
}

export interface ResearchEvent {
  type: string;
  data: unknown;
  timestamp?: number;
}
```

### 3. Skip List Utility

**Purpose**: Provide email filtering functionality for the fire-enrich feature

**Implementation**:
```typescript
// src/lib/ai/utils/skip-list.ts
export async function loadSkipList(): Promise<Set<string>> {
  // Load from configuration file or database
}

export function shouldSkipEmail(email: string, skipList: Set<string>): boolean {
  // Check if email domain should be skipped
}

export function getSkipReason(email: string, skipList: Set<string>): string {
  // Return reason for skipping email
}
```

### 4. Enhanced Agent System

**Purpose**: Improve the open-researcher-agent to support API key parameters

**Key Changes**:
- Add optional API key parameter to performResearchWithStreaming
- Maintain backward compatibility with environment variables
- Improve type safety for event callbacks

### 5. Standardized Error Handling

**Purpose**: Provide consistent error handling across all API routes

**Components**:
```typescript
// src/app/api/shared/error-handling.ts
export function withErrorHandling<T>(
  handler: (request: NextRequest) => Promise<T>
) {
  return async (request: NextRequest) => {
    try {
      return await handler(request);
    } catch (error) {
      return standardErrorResponse(error);
    }
  };
}

export function standardErrorResponse(error: unknown): NextResponse {
  // Return standardized error format
}
```

## Data Models

### Skip List Configuration
```typescript
interface SkipListConfig {
  domains: string[];
  patterns: string[];
  reasons: Record<string, string>;
}
```

### API Response Format
```typescript
interface StandardApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
    details?: unknown;
  };
  timestamp: string;
}
```

## Error Handling

### Centralized Error Management
- All API routes will use the `withErrorHandling` wrapper
- Standardized error response format across all endpoints
- Proper logging with context information
- Development vs production error detail levels

### Validation Strategy
- Use Zod schemas for request validation
- Centralized validation utilities in shared module
- Clear validation error messages
- Type-safe validation with proper TypeScript integration

## Testing Strategy

### Unit Testing
- Test all new utility functions (skip-list, error handling)
- Test type definitions and interfaces
- Test agent enhancements with API key parameters

### Integration Testing
- Test all fixed API routes end-to-end
- Verify import paths resolve correctly
- Test error handling scenarios

### Type Safety Testing
- Ensure TypeScript compilation succeeds
- Verify all imports resolve correctly
- Test type inference and safety

## Implementation Phases

### Phase 1: Critical Fixes (Immediate)
1. Fix broken import paths in research API
2. Create missing skip-list utility
3. Define missing TypeScript interfaces
4. Enhance open-researcher-agent with API key support

### Phase 2: Standardization (Next)
1. Implement centralized error handling
2. Create shared validation utilities
3. Standardize API response formats
4. Add comprehensive type definitions

### Phase 3: Testing and Validation (Final)
1. Test all fixed endpoints
2. Verify TypeScript compilation
3. Validate error handling scenarios
4. Document new patterns and utilities