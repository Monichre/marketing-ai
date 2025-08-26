# Marketing AI Platform - Product Requirements Document & Technical Analysis

## Executive Summary

**Marketing AI** is a comprehensive, unified AI-powered marketing platform that combines company enrichment, intelligent search, SEO auditing, and custom agent management capabilities. The platform represents the successful merger of four distinct applications into a cohesive, production-ready solution using Next.js 15, React Server Components, and a sophisticated multi-agent architecture.

## 1. Project Overview

### Primary Purpose

A one-stop marketing intelligence platform that leverages AI to automate and enhance critical marketing workflows including lead enrichment, competitive research, SEO optimization, and custom agent-based automations.

### Core Value Proposition

- **Time Efficiency**: Automate hours of manual research into minutes of AI-powered analysis
- **Data Quality**: Multi-agent validation ensures accurate, source-cited enrichment data
- **Unified Workflow**: Single platform replacing multiple tools and subscriptions
- **Extensibility**: Custom agent framework allows for business-specific automations

### Target Users

- **Marketing Teams**: Lead enrichment and qualification
- **Sales Development**: Company research and prospecting
- **SEO Specialists**: Technical auditing and optimization
- **Growth Teams**: Competitive intelligence and market research

### Programming Languages & Frameworks

- **Frontend**: TypeScript, React 19, Next.js 15 (App Router)
- **Backend**: Node.js, TypeScript, Prisma ORM
- **Database**: PostgreSQL 15+, Redis for caching
- **UI Framework**: Tailwind CSS, shadcn/ui components
- **Authentication**: NextAuth.js with multi-provider OAuth

### Deployment Environment

- **Production**: Vercel (optimized for Edge Runtime)
- **Development**: Docker Compose (PostgreSQL + Redis)
- **CI/CD**: GitHub Actions with automated testing

## 2. Architecture Analysis

### Overall System Architecture

The platform follows a **modular, multi-agent architecture** with clean separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    Next.js 15 App Router                    │
├─────────────────────────────────────────────────────────────┤
│  Frontend Layer (React Server Components + Client)          │
│  • Three-column layout system (256px | flex | 516px)       │
│  • Real-time streaming UI with Server-Sent Events          │
│  • Progressive enhancement with graceful fallbacks         │
├─────────────────────────────────────────────────────────────┤
│  API Layer (Route Handlers)                                │
│  • /api/enrich - Multi-agent enrichment pipeline           │
│  • /api/fireplexity - AI search with model selection       │
│  • /api/seo-analyze - Comprehensive SEO auditing           │
│  • /api/firestarter - Instant chatbot creation             │
├─────────────────────────────────────────────────────────────┤
│  Agent Orchestration Layer                                 │
│  • Sequential agent execution with context building        │
│  • Parallel search operations within phases                │
│  • Type-safe schemas with Zod validation                   │
├─────────────────────────────────────────────────────────────┤
│  Service Layer                                             │
│  • Firecrawl API (web scraping & HTML analysis)            │
│  • OpenAI GPT-4o (data extraction & synthesis)             │
│  • Multiple AI providers (Anthropic, Google, Groq, etc.)   │
├─────────────────────────────────────────────────────────────┤
│  Data Layer                                                │
│  • Prisma ORM with PostgreSQL                             │
│  • Redis for caching and rate limiting                    │
│  • Upstash for production caching                         │
└─────────────────────────────────────────────────────────────┘
```

### Directory Structure & Organization

```
src/
├── app/                    # Next.js 15 App Router
│   ├── api/               # API route handlers
│   ├── fire-enrich/       # CSV enrichment workflow
│   ├── fireplexity/       # AI search interface
│   ├── seo-audit/         # SEO analysis dashboard
│   └── page.tsx           # Landing page with CSV uploader
├── components/
│   ├── ui/                # 40+ shadcn/ui components
│   └── layout/            # Three-column layout system
├── features/              # Feature modules (processing pipelines)
├── lib/
│   ├── fireEnrich/        # Multi-agent enrichment system
│   ├── auth/              # NextAuth configuration
│   ├── db/                # Prisma client
│   └── utils/             # Shared utilities
└── styles/                # Global CSS and design tokens
```

### Architectural Patterns

- **Multi-Agent System**: Sequential agents with specialized expertise areas
- **Pipeline Architecture**: Modular processing with type-safe interfaces
- **Event-Driven Updates**: Real-time streaming with Server-Sent Events
- **Repository Pattern**: Clean data access through Prisma ORM
- **Provider Pattern**: Extensible AI model integration

### Module Relationships & Dependencies

```mermaid
graph TB
    UI[UI Components] --> API[API Routes]
    API --> Orchestrator[Agent Orchestrator]
    Orchestrator --> Discovery[Discovery Agent]
    Orchestrator --> Profile[Profile Agent]
    Orchestrator --> Funding[Funding Agent]
    Orchestrator --> TechStack[Tech Stack Agent]
    Orchestrator --> General[General Agent]
    
    Discovery --> Firecrawl[Firecrawl Service]
    Profile --> Firecrawl
    Funding --> Firecrawl
    TechStack --> Firecrawl
    General --> Firecrawl
    
    All_Agents --> OpenAI[OpenAI Service]
    API --> Database[(PostgreSQL)]
    API --> Cache[(Redis)]
```

### Data Flow & Communication Patterns

1. **Upload Phase**: CSV parsing and validation
2. **Setup Phase**: Field mapping and configuration
3. **Enrichment Phase**: Sequential agent execution with real-time streaming
4. **Results Phase**: Structured data output with source citations

## 3. Code Quality Assessment

### Coding Standards & Style Guidelines

- **TypeScript First**: 100% TypeScript coverage with strict mode
- **ESLint Configuration**: Next.js recommended rules with custom extensions
- **Component Standards**: Consistent shadcn/ui patterns throughout
- **Import Organization**: Clear module boundaries with path aliases

### Code Organization & Modularity

- **Feature-Based Structure**: Self-contained modules in `/features`
- **Shared Libraries**: Reusable utilities in `/lib`
- **Component Composition**: React patterns with proper separation of concerns
- **Type Safety**: Zod schemas for runtime validation

### Testing Coverage & Strategy

- **Unit Testing**: Jest with React Testing Library
- **Integration Testing**: API route testing with mock services
- **End-to-End**: Planned Cypress/Playwright implementation
- **Type Safety**: TypeScript compiler as first line of defense

### Documentation Quality

- **Component Documentation**: Clear TypeScript interfaces
- **API Documentation**: Route handlers with input/output schemas
- **Architecture Documentation**: Comprehensive markdown files
- **Setup Documentation**: Detailed README with environment setup

### Performance Considerations

- **Bundle Optimization**: Tree shaking and dynamic imports
- **Streaming Responses**: Server-Sent Events for real-time updates
- **Edge Runtime**: Optimized for Vercel Edge functions
- **Caching Strategy**: Redis for expensive API calls

## 4. Technical Stack

### Core Libraries & Frameworks

```json
{
  "runtime": "Node.js 18+",
  "framework": "Next.js 15.3.3",
  "ui": "React 19 + Tailwind CSS 4.1.10",
  "components": "shadcn/ui + Radix UI",
  "forms": "React Hook Form + Zod validation",
  "database": "Prisma ORM + PostgreSQL 15+",
  "auth": "NextAuth.js + Clerk integration",
  "ai": "AI SDK + OpenAI + Anthropic + others"
}
```

### AI & External Services

- **OpenAI**: GPT-4o for data extraction and synthesis
- **Firecrawl**: Web scraping and HTML content extraction
- **Anthropic**: Claude for analysis and reasoning
- **Google AI**: Gemini models for search and analysis
- **Groq**: Fast inference for real-time responses
- **Tavily**: Specialized search API integration

### Database Systems

- **Primary**: PostgreSQL with Prisma ORM
- **Caching**: Redis for session management and API caching
- **Production**: Upstash Redis for serverless environments
- **Schema**: 6 main entities (User, Company, SEOReport, SearchQuery, AgentDefinition, AgentRun)

### Build Tools & CI/CD

- **Package Manager**: npm/pnpm with workspace support
- **Build System**: Next.js native bundling with Turbopack
- **Deployment**: Vercel with automatic previews
- **Environment**: Docker Compose for local development

## 5. Key Components

### Core Business Logic Modules

#### 1. Fire-Enrich Multi-Agent System

**Location**: `src/lib/fireEnrich/agent-architecture/`

**Purpose**: Advanced company enrichment from email signatures using specialized AI agents

**Architecture**:

```typescript
// Sequential Agent Execution with Context Building
Discovery Agent → Company Profile Agent → Metrics Agent → Funding Agent → Tech Stack Agent → General Agent
```

**Key Features**:

- **Email Context Extraction**: Domain analysis and company name inference
- **Progressive Enrichment**: Each agent builds on previous discoveries
- **Parallel Search Operations**: Multiple Firecrawl API calls per phase
- **Type-Safe Schemas**: Zod validation for all agent outputs
- **Source Citation**: Every data point linked to source URL

**Agent Specializations**:

- **Discovery**: Company identification and basic info
- **Profile**: Industry, location, founding details
- **Metrics**: Employee count, revenue, size classification
- **Funding**: Investment rounds, valuation, investors
- **Tech Stack**: Technology analysis via GitHub and documentation
- **General**: Custom field handling with full context

#### 2. AI Search Engine

**Location**: `src/app/fireplexity/`

**Purpose**: Multi-model AI search with real-time streaming responses

**Features**:

- **Model Selection**: Support for 8+ AI providers
- **Streaming Responses**: Real-time answer generation
- **Source Citations**: Web search with reference links
- **Related Questions**: Context-aware follow-up suggestions

#### 3. SEO Audit System

**Location**: `src/app/seo-audit/`

**Purpose**: Comprehensive website SEO analysis and optimization

**Capabilities**:

- **Core Web Vitals**: LCP, CLS, FID measurement
- **Technical SEO**: Meta tags, headings, images analysis
- **AI-Powered Insights**: Automated optimization suggestions
- **Performance Scoring**: Multi-dimensional SEO scoring

#### 4. Chatbot Creator

**Location**: `src/features/firestarter/`

**Purpose**: Instant chatbot creation from website content

**Workflow**:

1. **Content Crawling**: Website scraping with Firecrawl
2. **Knowledge Base**: Vector embedding and storage
3. **Chat Interface**: Real-time conversational AI
4. **Customization**: Branding and behavior configuration

### Data Models & Schemas

#### Core Entities (Prisma Schema)

```prisma
model User {
  id: String                 // Clerk authentication ID
  email: String              // User email
  companies: Company[]       // Enriched companies
  seoReports: SEOReport[]    // SEO audit results
  searchQueries: SearchQuery[] // Search history
  agentRuns: AgentRun[]      // Agent execution logs
}

model Company {
  id: String                 // Unique identifier
  name: String               // Company name
  domain: String             // Primary domain
  industry: String           // Industry classification
  techStack: String[]        // Technology stack
  metrics: Json              // Employee count, revenue, etc.
  sourceData: Json           // Original enrichment data
}
```

### API Endpoints & Services

#### Fire-Enrich APIs

```typescript
POST /api/enrich
// Streaming enrichment with agent progress
// Input: CSV rows + field mappings
// Output: Server-Sent Events with enriched data

POST /api/check-env
// API key validation and environment status
// Returns: Available services and configuration

POST /api/scrape
// Web scraping via Firecrawl API
// Input: URL and scraping options
// Output: Structured content and metadata
```

#### Fireplexity APIs

```typescript
POST /api/fireplexity/chat
// Multi-model chat with streaming
// Input: Message + model selection
// Output: Streaming response with sources

POST /api/fireplexity/search
// Intelligent search with citations
// Input: Query + search parameters
// Output: Structured results with sources
```

### UI Components & Design System

#### Three-Column Layout System

**Location**: `src/components/layout/`

**Specifications**:

- **Left Sidebar**: 256px fixed width (navigation)
- **Center Content**: Flexible width with 400px minimum
- **Right Sidebar**: 516px fixed width (chat/details)
- **Responsive**: Collapsible sidebars for mobile

#### Component Library

**Framework**: shadcn/ui with custom extensions
**Components**: 40+ production-ready components
**Theming**: CSS custom properties with dark mode
**Accessibility**: ARIA compliant with keyboard navigation

## 6. Codebase Instructions for Another Agent

### Project Setup & Environment

```bash
# 1. Repository Setup
git clone <repository-url>
cd marketing-ai
npm install

# 2. Environment Configuration
cp .env.example .env
# Configure: DATABASE_URL, OPENAI_API_KEY, FIRECRAWL_API_KEY

# 3. Database Setup
docker-compose up -d postgres redis
npx prisma generate
npx prisma db push

# 4. Development Server
npm run dev
# Visit: http://localhost:3000
```

### Critical File Locations

#### Core Configuration Files

- `package.json` - Dependencies and scripts
- `next.config.ts` - Next.js configuration
- `tailwind.config.ts` - Design system configuration
- `prisma/schema.prisma` - Database schema
- `src/app/layout.tsx` - Root layout with providers

#### Feature Implementation Paths

- **Fire-Enrich**: `src/app/fire-enrich/page.tsx` + `src/lib/fireEnrich/`
- **Fireplexity**: `src/app/fireplexity/page.tsx` + `src/app/api/fireplexity/`
- **SEO Audit**: `src/app/seo-audit/page.tsx` + `src/features/seo/`
- **Layout System**: `src/components/layout/`

### Adding New Features

#### 1. Creating a New Agent

```typescript
// 1. Define agent schema in src/lib/fireEnrich/agents/
export const NewAgentResult = z.object({
  fieldName: z.string().optional(),
  // Add your fields here
});

// 2. Implement agent logic
export class NewAgent extends AgentBase {
  async execute(context: AgentContext): Promise<AgentResult> {
    // Your agent implementation
  }
}

// 3. Register in orchestrator
// Add routing logic in categorizeFields()
```

#### 2. Adding API Endpoints

```typescript
// src/app/api/new-feature/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  // Implementation
  return NextResponse.json(result);
}
```

#### 3. Creating UI Components

```typescript
// src/components/ui/new-component.tsx
import { cn } from '@/utils/cn';

export interface NewComponentProps {
  // Define props
}

export const NewComponent = ({ ...props }: NewComponentProps) => {
  // Implementation
};
```

### Testing Requirements & Procedures

#### Unit Testing

```bash
# Run tests
npm test

# Test coverage
npm run test:coverage
```

#### Integration Testing

```bash
# API endpoint testing
npm run test:api

# Database testing
npm run test:db
```

#### End-to-End Testing

```bash
# Full workflow testing (planned)
npm run test:e2e
```

### Common Patterns & Idioms

#### Error Handling Conventions

```typescript
// API Routes
try {
  const result = await operation();
  return NextResponse.json(result);
} catch (error) {
  console.error('Operation failed:', error);
  return NextResponse.json(
    { error: 'Operation failed', details: error.message },
    { status: 500 }
  );
}

// React Components
const [error, setError] = useState<string | null>(null);

if (error) {
  return <ErrorDisplay message={error} onRetry={() => setError(null)} />;
}
```

#### Database Interaction Patterns

```typescript
// Using Prisma client
import { db } from '@/lib/db/client';

const companies = await db.company.findMany({
  where: { userId },
  include: { user: true },
  orderBy: { createdAt: 'desc' },
});
```

#### State Management Approach

- **Server State**: React Query for API calls
- **Client State**: React useState/useReducer
- **Form State**: React Hook Form with Zod validation
- **Global State**: Context providers for layout and auth

### Security Considerations

#### API Key Management

```typescript
// Environment variables (preferred)
const apiKey = process.env.OPENAI_API_KEY;

// Request headers (fallback)
const apiKey = request.headers.get('X-OpenAI-API-Key');

// Never expose in client-side code
```

#### Authentication Flow

```typescript
// Protect API routes
import { auth } from '@/lib/auth/config';

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  // Implementation
}
```

#### Data Validation

```typescript
// Use Zod for all data validation
const requestSchema = z.object({
  rows: z.array(z.record(z.string())),
  fields: z.array(EnrichmentFieldSchema),
});

const { rows, fields } = requestSchema.parse(await request.json());
```

## 7. Development Workflow

### Git Branching Strategy

- **main**: Production-ready code
- **develop**: Integration branch for features
- **feature/***: Individual feature development
- **hotfix/***: Critical production fixes

### Code Review Process

1. **Feature Branch**: Create branch from develop
2. **Implementation**: Follow TypeScript and ESLint rules
3. **Testing**: Add unit tests for new functionality
4. **Pull Request**: Detailed description with screenshots
5. **Review**: Code review with design system compliance
6. **Merge**: Squash merge to develop

### Release Procedures

1. **Feature Freeze**: Stop new feature development
2. **Testing**: Comprehensive QA testing
3. **Staging**: Deploy to staging environment
4. **Production**: Deploy to Vercel with monitoring

### Environment Management

- **Development**: Local with Docker Compose
- **Staging**: Vercel preview deployments
- **Production**: Vercel with environment variables

## 8. Known Issues & Technical Debt

### Current Limitations

1. **Module Resolution**: Some import paths need consolidation
2. **Type Definitions**: Missing type declarations for some modules
3. **Error Boundaries**: Need global error handling improvements
4. **Rate Limiting**: API rate limiting needs enhancement

### Performance Bottlenecks

1. **Large CSV Processing**: Memory usage with large files
2. **API Response Times**: Firecrawl API can be slow
3. **Bundle Size**: Component library could be optimized
4. **Database Queries**: N+1 query potential in some areas

### Security Vulnerabilities

1. **API Key Storage**: Local storage should be encrypted
2. **Input Validation**: Some endpoints need stronger validation
3. **CORS Configuration**: Review cross-origin policies
4. **Rate Limiting**: Implement request throttling

### Outdated Dependencies

- Regular dependency updates needed
- Security audit recommendations
- Performance optimization opportunities

## 9. Context for New Agent

### Project History & Evolution

The Marketing AI platform represents the successful unification of four separate applications:

1. **Fire-Enrich**: Company enrichment platform
2. **Sentient-Digital**: AI search engine
3. **SEO-Stash**: SEO audit tool
4. **Agent-Cloud**: Custom agent management (planned)

### Recent Changes & Updates

- **Foundation Complete**: Repository structure and authentication system
- **UI Unification**: Complete design system implementation
- **Component Library**: 40+ production-ready components
- **Database Schema**: Unified data models for all features

### Current Development Priorities

1. **Backend Integration**: Complete API implementation for all features
2. **Agent Orchestration**: Unified execution engine
3. **Testing Coverage**: End-to-end workflow validation
4. **Performance Optimization**: Bundle size and load times

### Future Roadmap Items

- **Custom Agent Builder**: Visual agent creation interface
- **Advanced Analytics**: Usage metrics and performance dashboards
- **Team Collaboration**: Multi-user workspaces and sharing
- **API Platform**: Public API for third-party integrations

### Team Conventions & Preferences

- **TypeScript First**: All new code must be TypeScript
- **Component Reuse**: Leverage existing shadcn/ui components
- **Performance Focus**: Optimize for Core Web Vitals
- **Mobile Responsive**: All features must work on mobile devices
- **Accessibility**: WCAG 2.1 AA compliance where possible

---

## Conclusion

The Marketing AI platform represents a sophisticated, production-ready solution that successfully unifies multiple AI-powered marketing tools into a cohesive platform. With a solid foundation, comprehensive UI system, and clear architecture, the platform is ready for final backend integration to deliver a best-in-class marketing intelligence solution.

The multi-agent architecture, type-safe implementation, and modern development practices ensure the platform can scale effectively while maintaining code quality and developer experience. The platform is positioned to become a comprehensive solution for modern marketing teams seeking AI-powered automation and intelligence.
