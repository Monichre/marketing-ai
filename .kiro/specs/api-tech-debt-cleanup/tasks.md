# Implementation Plan

- [x] 1. Fix Critical Import Path Issues
  - Update research API route to use correct import path for open-researcher-agent
  - Verify the agent exists at the expected location and exports the required function
  - Add proper TypeScript typing for the event parameter in research route
  - _Requirements: 1.1, 1.2, 3.4_

- [ ] 2. Consolidate and Organize Type Definitions
  - Review existing types in `src/lib/ai/types/index.ts` and `src/lib/utils/types.ts`
  - Consolidate duplicate type definitions and remove redundancy
  - Create proper type exports from centralized locations
  - Add missing ResearchEvent interface for research API
  - Update all imports across codebase to use consolidated types
  - _Requirements: 3.1, 3.2, 3.3_

- [ ] 3. Audit and Optimize Lib Directory Structure
  - Review all files in `src/lib/utils/` for redundancy and organization
  - Identify duplicate utilities (ai-utils.ts vs ai-utils-enhanced.ts)
  - Consolidate similar functionality into single, well-organized modules
  - Remove unused or deprecated utility files
  - Create clear module boundaries and responsibilities
  - _Requirements: 5.1, 5.4_

- [ ] 4. Fix Skip List Utility Implementation
  - Verify skip-list utility exists at `src/lib/utils/skip-list.ts`
  - Ensure all required functions are properly implemented and exported
  - Add proper TypeScript typing for all functions and return values
  - Create default skip list configuration with common email providers
  - Update fire-enrich route to import from correct skip-list location
  - _Requirements: 1.3, 3.2, 5.4_

- [ ] 5. Enhance Open Researcher Agent
  - Modify performResearchWithStreaming function to accept optional API key parameter
  - Maintain backward compatibility with environment variable fallback
  - Add proper TypeScript typing for all parameters including event callback
  - Test agent functionality with both parameter and environment variable API keys
  - _Requirements: 3.3, 5.1_

- [ ] 6. Consolidate Duplicate Utilities in Lib Directory
  - Review and merge `ai-utils.ts` and `ai-utils-enhanced.ts` into single optimized module
  - Identify and remove duplicate functions across utility files
  - Consolidate similar utilities (scrape-utils.ts, web-search-utils.ts) where appropriate
  - Remove unused or deprecated utility files
  - Ensure all consolidated utilities maintain backward compatibility
  - _Requirements: 5.1, 5.3, 5.4_

- [ ] 7. Reorganize AI Services and Strategies
  - Review `src/lib/ai/services/` directory for redundant service implementations
  - Consolidate similar service classes and remove duplication
  - Ensure consistent patterns across all AI service implementations
  - Update imports across codebase to use consolidated services
  - Document service responsibilities and usage patterns
  - _Requirements: 5.1, 5.2, 5.4_

- [ ] 8. Implement Centralized Error Handling
  - Create error handling utilities at `src/app/api/shared/error-handling.ts`
  - Implement withErrorHandling wrapper function for consistent error management
  - Create standardErrorResponse function with unified error format
  - Add proper logging with context information for debugging
  - _Requirements: 2.1, 2.3, 2.4_

- [ ] 9. Create Shared Validation Utilities
  - Create validation utilities at `src/app/api/shared/validation.ts`
  - Implement Zod schemas for common request types
  - Create validation helper functions with clear error messages
  - Add TypeScript integration for type-safe validation
  - _Requirements: 2.2, 5.2_

- [ ] 10. Standardize API Response Formats
  - Create response utilities at `src/app/api/shared/responses.ts`
  - Define StandardApiResponse interface for consistent response structure
  - Implement helper functions for success and error responses
  - Add timestamp and metadata to all responses
  - _Requirements: 2.1, 4.3_

- [ ] 11. Update Fire-Enrich Route Implementation
  - Apply centralized error handling to fire-enrich route
  - Use shared validation utilities for request validation
  - Implement standardized response format
  - Test streaming functionality with new error handling
  - _Requirements: 2.1, 2.2, 4.1_

- [ ] 12. Update Research Route Implementation
  - Apply centralized error handling to research route
  - Use shared validation utilities for request validation
  - Implement standardized response format for non-streaming responses
  - Ensure streaming responses maintain proper error handling
  - _Requirements: 2.1, 2.2, 4.1_

- [ ] 13. Create API Pattern Documentation
  - Document recommended patterns for new API routes
  - Create examples of proper error handling and validation usage
  - Document the standardized response format and when to use it
  - Add guidelines for organizing utilities and shared code
  - _Requirements: 4.4, 5.4_

- [ ] 14. Test All Fixed Endpoints
  - Write unit tests for all new utility functions
  - Test fire-enrich route with various input scenarios
  - Test research route with different API key configurations
  - Verify all TypeScript compilation errors are resolved
  - _Requirements: 1.2, 1.4, 3.4_

- [ ] 15. Validate Error Handling Scenarios
  - Test error handling with invalid requests
  - Test error handling with missing API keys
  - Test error handling with network failures
  - Verify error responses follow standardized format
  - _Requirements: 2.1, 2.2, 2.3_