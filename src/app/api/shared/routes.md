# API Naming Convention & Structure

## Recommended Pattern: Resource-first with Versioning

### Structure
```
/api/v1/{resource}/{action}
/api/v1/{resource}/{id}/{action}
```

### Consolidated Firestarter Routes
```
/api/v1/firestarter/chatbots           # POST - Create chatbot
/api/v1/firestarter/chatbots           # GET - List chatbots  
/api/v1/firestarter/chatbots/{id}      # GET - Get chatbot
/api/v1/firestarter/chatbots/{id}      # DELETE - Delete chatbot
/api/v1/firestarter/chatbots/{id}/query # POST - Query chatbot
/api/v1/firestarter/jobs/{id}/status   # GET - Check job status
/api/v1/firestarter/debug              # GET - Debug endpoint
```

### Other Consolidated Routes
```
/api/v1/fire-enrich/enrichments        # POST - Start enrichment
/api/v1/fire-enrich/enrichments/{id}   # GET - Get enrichment status
/api/v1/research/queries               # POST - Start research
/api/v1/research/queries/{id}          # GET - Get research result
/api/v1/seo/audits                     # POST - Start SEO audit
/api/v1/seo/audits/{id}               # GET - Get audit result
```

## Benefits of This Approach

### 1. **RESTful & Intuitive**
- Clear resource-based URLs
- Standard HTTP methods (GET, POST, PUT, DELETE)
- Predictable patterns

### 2. **Versioned & Future-proof**
- `/v1/` allows for API evolution
- Backward compatibility maintained
- Clear migration path

### 3. **Consistent Hierarchy**
- Resource → Collection → Item → Action
- Easy to understand and document
- Follows industry standards

### 4. **Scalable**
- Easy to add new resources
- Clear separation of concerns
- Supports nested resources

## Alternative Patterns Considered

### Pattern A: Feature-first
```
/api/ai/firestarter/create
/api/ai/enrichment/start
/api/ai/research/query
```
**Pros:** Groups by AI capability
**Cons:** Breaks REST conventions, harder to discover

### Pattern B: Flat structure
```
/api/create-chatbot
/api/query-chatbot
/api/start-enrichment
```
**Pros:** Simple, descriptive
**Cons:** Doesn't scale, inconsistent

### Pattern C: Service-based
```
/api/firestarter-service/create
/api/enrichment-service/start
/api/research-service/query
```
**Pros:** Clear service boundaries
**Cons:** Verbose, non-standard

## Migration Strategy

### Phase 1: Create new unified endpoints
- Implement `/api/v1/` structure
- Keep existing endpoints for backward compatibility
- Add deprecation warnings to old endpoints

### Phase 2: Update client code
- Update frontend to use new endpoints
- Update documentation
- Monitor usage of old endpoints

### Phase 3: Remove deprecated endpoints
- Remove old endpoints after sufficient notice
- Clean up unused code
- Update API documentation

## Implementation Notes

### Middleware Structure
```typescript
// Shared middleware for all v1 endpoints
/api/v1/middleware.ts - Rate limiting, auth, validation

// Resource-specific middleware
/api/v1/firestarter/middleware.ts - Firestarter-specific logic
/api/v1/fire-enrich/middleware.ts - Enrichment-specific logic
```

### Error Handling
```typescript
// Consistent error responses across all v1 endpoints
{
  "success": false,
  "error": "Resource not found",
  "code": "RESOURCE_NOT_FOUND",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

### Response Format
```typescript
// Consistent success responses
{
  "success": true,
  "data": { /* resource data */ },
  "message": "Operation completed successfully",
  "timestamp": "2024-01-01T00:00:00Z"
}
```