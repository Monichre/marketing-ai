# Marketing AI Platform - Project Overview

## Executive Summary

Marketing AI is a unified platform combining multiple AI-powered marketing tools under a single interface. Built with Next.js 15 and TypeScript, it leverages advanced AI capabilities through multi-agent orchestration, real-time streaming, and comprehensive data processing pipelines.

## Project Information

```yaml
Project: marketing-ai
Type: Unified AI Marketing Platform
Version: 0.1.0
License: MIT
Status: Active Development
Architecture: Feature-Based Monolith with Processing Pipelines
```

## Technology Stack

### Frontend
- **Framework**: Next.js 15.3.3 (App Router)
- **Language**: TypeScript 5.8.3
- **Styling**: Tailwind CSS v4.1.10
- **UI Components**: Radix UI + Custom Design System
- **State Management**: React Hooks + Context API
- **Animations**: Framer Motion 12.18.1
- **Icons**: Lucide React, Tabler Icons, React Icons

### Backend
- **Runtime**: Node.js 18+
- **API Style**: RESTful + Server-Sent Events (SSE)
- **Architecture**: Next.js App Router with API Routes
- **Database**: PostgreSQL 15+ with Prisma ORM 6.9.0
- **Caching**: Redis (Upstash)
- **Queue System**: QStash (Upstash)
- **Authentication**: Clerk

### AI Integration
- **Primary SDK**: Vercel AI SDK v4.3.16
- **LLM Providers**:
  - OpenAI (Primary - GPT-4o)
  - Anthropic (Claude)
  - Google (Gemini)
  - Groq
  - Fireworks
  - DeepSeek
  - xAI
- **Specialized Tools**:
  - Firecrawl - Web scraping and data extraction
  - LangChain - Agent architecture framework
  - Assistant UI - React components for AI interactions
  - CopilotKit - Interactive AI UI components

## Core Features

### 1. Fire-Enrich
**Multi-agent company enrichment from email signatures**
- Extracts company domains from email addresses
- Sequential agent orchestration for maximum accuracy
- Real-time streaming updates via SSE
- Customizable enrichment fields
- CSV batch processing with drag-and-drop
- Unlimited mode for self-hosted deployments
- Full source citations for transparency

### 2. Firestarter
**AI chatbot creation from any website URL**
- Instant chatbot generation from website content
- Firecrawl integration for comprehensive site indexing
- Real-time chat interface with streaming responses
- Multiple chatbot management
- Debug mode for search quality analysis
- Configurable crawling limits

### 3. Brand Monitor
**Brand visibility tracking and competitive analysis**
- Multi-provider AI analysis (comparing different LLMs)
- Competitive landscape monitoring
- Brand sentiment analysis
- Visibility scoring and share of voice metrics
- Custom prompt management
- Web search integration

### 4. Open Researcher
**AI-powered research with web search capabilities**
- Deep web search and analysis
- Multi-step reasoning with source citations
- Follow-up question generation
- Thinking process visualization
- Screenshot capture and analysis

### 5. SEO Audit
**Comprehensive website SEO analysis**
- Core Web Vitals measurement
- Technical SEO scoring
- AI-powered improvement suggestions
- Meta tag analysis
- Performance metrics tracking

### 6. Document Hub
**Document processing and analysis pipeline**
- PDF and document upload
- AI-powered content extraction
- Semantic search capabilities
- Document status tracking

## Architecture Overview

### Directory Structure
```
marketing-ai/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes (RESTful + streaming)
│   │   ├── fire-enrich/       # Fire-Enrich feature pages
│   │   ├── firestarter/       # Firestarter feature pages
│   │   ├── firegeo/           # Brand monitoring pages
│   │   ├── seo-audit/         # SEO audit pages
│   │   └── document-hub/      # Document processing pages
│   ├── components/            # Shared UI components
│   │   ├── ui/               # Base UI component library
│   │   ├── layout/           # Layout components
│   │   └── assistant-ui/     # AI-specific components
│   ├── features/             # Feature-specific modules
│   │   ├── fire-enrich/      # Company enrichment logic
│   │   ├── firestarter/      # Chatbot creation logic
│   │   ├── brand-monitor/    # Brand analysis logic
│   │   ├── processing/       # Data processing pipelines
│   │   └── shared/           # Shared utilities
│   ├── lib/                  # Core libraries and utilities
│   │   ├── ai/              # AI agent architecture
│   │   ├── db/              # Database client and schemas
│   │   └── services/        # Business logic services
│   └── hooks/               # Custom React hooks
├── prisma/                  # Database schema
├── public/                  # Static assets
└── docs/                    # Documentation
```

### Key Architecture Patterns

#### 1. Multi-Agent System
The Fire-Enrich feature uses a sophisticated sequential agent architecture:
- **Discovery Agent**: Establishes company basics
- **Company Profile Agent**: Industry and market positioning
- **Financial Intel Agent**: Funding and investor information
- **Tech Stack Agent**: Technology analysis
- **General Purpose Agent**: Custom field extraction

Each agent builds upon previous discoveries for maximum accuracy.

#### 2. Processing Pipeline Framework
Extensible system for data processing workflows:
- Pipeline registration and discovery
- Status tracking and progress monitoring
- Type-safe input/output contracts
- Error handling and recovery
- Performance monitoring

#### 3. Service Layer Abstraction
Clean separation of concerns:
- API routes handle HTTP concerns
- Service classes contain business logic
- Centralized validation with Zod schemas
- Standardized error responses
- Comprehensive TypeScript typing

#### 4. Real-Time Streaming
Server-Sent Events for live updates:
- Streaming AI responses
- Real-time enrichment progress
- Live document processing status
- Efficient token usage tracking

## Database Schema

### Core Models
- **User**: Authentication via Clerk integration
- **Company**: Enriched company profiles from Fire-Enrich
- **SEOReport**: Website audit results and recommendations
- **SearchQuery**: AI-powered search history
- **AgentDefinition**: Custom agent configurations
- **AgentRun**: Execution telemetry and performance metrics
- **BrandAnalysis**: Brand visibility tracking results

## API Design

### RESTful v1 API
The platform follows RESTful principles with a versioned API:
```
/api/v1/
├── firestarter/
│   ├── chatbots/           # CRUD operations for chatbots
│   ├── jobs/               # Crawling job status
│   └── debug/              # Debug utilities
├── brand-monitor/
│   └── analyses/           # Brand analysis operations
└── [feature]/              # Other feature endpoints
```

### Backward Compatibility
Legacy endpoints redirect to v1 API with compatibility layer.

## Configuration

### Environment Variables
```bash
# Database
DATABASE_URL=postgresql://...

# Authentication
NEXTAUTH_SECRET=...

# AI Providers
OPENAI_API_KEY=...
ANTHROPIC_API_KEY=...

# External Services
FIRECRAWL_API_KEY=...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

### Feature Configuration
- **Fire-Enrich**: Unlimited mode in development/self-hosted
- **Firestarter**: Configurable crawling limits
- **Brand Monitor**: Multi-provider comparison settings

## Development Workflow

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Redis (optional, recommended for caching)

### Setup
```bash
# Install dependencies
npm install

# Setup database
npx prisma generate
npx prisma db push

# Run development server
npm run dev
```

### Key Scripts
- `npm run dev` - Start development server with Turbopack
- `npm run build` - Production build
- `npm run lint` - Run ESLint
- `npm start` - Start production server

## Performance Characteristics

### Optimizations
- Turbopack for fast development builds
- Streaming responses reduce time-to-first-byte
- Efficient pagination for large datasets
- Redis caching for frequently accessed data
- Parallel agent execution within phases

### Scalability
- Horizontal scaling with stateless API design
- Queue-based job processing with QStash
- Database connection pooling
- CDN-ready static assets

## Security Considerations

- API key management with secure storage
- Input validation with Zod schemas
- SQL injection prevention via Prisma ORM
- XSS protection in React components
- Rate limiting on API endpoints
- Secure authentication with Clerk

## Future Roadmap

### Planned Features
- Enhanced multi-language support
- Advanced analytics dashboard
- Webhook integrations
- API SDK for external integrations
- Mobile-responsive improvements

### Technical Improvements
- Comprehensive test coverage
- Performance monitoring integration
- Enhanced error tracking
- API documentation generation
- GraphQL API option

## Contributing

The project welcomes contributions. Key areas for improvement:
- Adding new AI agents for Fire-Enrich
- Enhancing data extraction prompts
- Creating new processing pipelines
- Improving UI/UX components
- Adding comprehensive tests

## License

MIT License - See LICENSE file for details

---

*This project demonstrates advanced AI integration patterns, modern web development practices, and thoughtful architectural design for building sophisticated marketing automation tools.*