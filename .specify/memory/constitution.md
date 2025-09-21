<!--
Sync Impact Report:
Version change: 1.1.0 → 1.2.0 (MINOR - added Spec-Driven Development principles)
Modified principles: Enhanced Test-First Development to NON-NEGOTIABLE status
Added sections: Library-First Architecture, CLI Interface Requirements, Architectural Simplicity, Integration-First Testing Standards
Removed sections: None
Templates requiring updates:
  ✅ .specify/templates/plan-template.md - Updated with SDD constitutional checks
  ✅ .specify/templates/spec-template.md - Compatible with SDD principles
  ✅ .specify/templates/tasks-template.md - No updates needed (task execution focus)
  ✅ .specify/templates/agent-file-template.md - No updates needed (auto-generated)
Follow-up TODOs: ✅ Updated plan-template.md with SDD constitutional checks for Library-First, CLI interfaces, and Architectural Simplicity
-->

# 🏛️ Yuzu Development Constitution

**Version:** 1.0
**Effective Date:** September 2025
**Status:** Immutable Principles
**Scope:** All Yuzu Platform Development

---

## 🎯 Purpose

This constitution establishes the immutable principles that govern all development within the Yuzu platform. These principles ensure consistency, quality, and architectural integrity across all features, services, and applications.

---

## Article I: Library-First Principle

**Every feature in Yuzu MUST begin its existence as a standalone library.**

### Section 1.1: Implementation Requirements
- No feature shall be implemented directly within application code without first being abstracted into a reusable library component
- All libraries MUST be published as separate npm packages with proper versioning
- Libraries MUST have clear boundaries and minimal dependencies
- Libraries MUST be framework-agnostic when possible

### Section 1.2: Package Structure
- All libraries MUST be placed in `/packages/` directory
- Package naming convention: `@yuzu/[feature-name]`
- Example: `@yuzu/crm-core`, `@yuzu/lead-enrichment`, `@yuzu/email-marketing`

---

## Article II: CLI Interface Mandate

**All libraries MUST expose their functionality through command-line interfaces.**

### Section 2.1: CLI Requirements
- Accept text as input (via stdin, arguments, or files)
- Produce text as output (via stdout)
- Support JSON format for structured data exchange
- Provide `--help` documentation for all commands
- Follow conventional CLI patterns (flags, subcommands, etc.)

### Section 2.2: Observability & Testing
- All functionality MUST be accessible and verifiable through text-based interfaces
- No opaque classes or hidden functionality
- CLI interfaces enable automated testing and monitoring

---

## Article III: Test-First Imperative

**All implementation MUST follow strict Test-Driven Development.**

### Section 3.1: NON-NEGOTIABLE Requirements
No implementation code shall be written before:
1. Unit tests are written
2. Tests are validated and approved by the user
3. Tests are confirmed to FAIL (Red phase)

### Section 3.2: Testing Standards
- Real database integration tests preferred over mocks
- Contract tests mandatory before implementation
- Test coverage minimum: 90% for core business logic
- Integration tests MUST use realistic environments

---

## Article IV: Scalable SaaS Architecture

**All services MUST be horizontally scalable and built for multi-tenant SaaS operations.**

### Section 4.1: Scalability Requirements
- All services MUST be horizontally scalable and stateless where possible
- Database design MUST support multi-tenancy with strict data isolation
- API design MUST follow RESTful principles with versioning strategy
- Infrastructure MUST support auto-scaling based on demand
- All external integrations MUST be resilient to failures with circuit breaker patterns

**Rationale**: SaaS success requires elastic scaling to handle varying customer loads without manual intervention.

### Section 4.2: Technology Stack Standards
**Core Technologies:**
- **Runtime**: Node.js ≥18
- **Language**: TypeScript 5.8+
- **Package Manager**: pnpm 9.0+
- **Monorepo Tool**: Turborepo
- **Build System**: Turbo + native TypeScript compiler

**Database & ORM:**
- **Primary Database**: PostgreSQL with multi-tenant schema design
- **ORM**: Prisma 6.16+ with tenant isolation
- **Validation**: Zod schemas for all data models
- **Migrations**: Prisma migrate with version control

**Frontend Stack:**
- **Framework**: Next.js 15+
- **React Version**: React 19+
- **Styling**: Tailwind CSS 4.0+
- **UI Components**: Shadcn/ui or equivalent design system

**AI & Integrations:**
- **AI SDK**: Vercel AI SDK 5.0+
- **LLM Provider**: OpenAI (primary), with provider abstraction
- **HTTP Client**: Native fetch or framework-provided client

### Section 4.3: API Design Standards
- All APIs MUST follow RESTful design principles with consistent resource naming
- API versioning MUST use header-based versioning strategy
- Rate limiting MUST be implemented to prevent abuse
- Authentication MUST use OAuth 2.0 or equivalent secure protocols
- API documentation MUST be auto-generated and include interactive examples
- Response formats MUST be consistent with standardized error codes and messages
- Pagination MUST be implemented for collection endpoints
- Caching strategies MUST be implemented for frequently accessed data

---

## Article V: Architecture Principles

**Yuzu follows Clean Architecture principles with clear separation of concerns.**

### Section 5.1: Layer Structure
- **Entities**: Core business logic (domain models)
- **Use Cases**: Application business rules
- **Interface Adapters**: Controllers, presenters, gateways
- **Frameworks & Drivers**: External interfaces, databases, web frameworks

### Section 5.2: Dependency Rules
- Dependencies point inward (toward business logic)
- Inner layers never depend on outer layers
- Use dependency injection for external dependencies
- Interfaces defined in inner layers, implemented in outer layers

### Section 5.3: Repository Growth Standards

**Growth Strategy**: Start constitutional (max 3 packages), evolve to target architecture

#### **Phase 1: Constitutional Foundation (≤3 packages)**
```
packages/
├── core/           # All business domains (crm/, campaigns/, ai-agents/, etc.)
├── database/       # Schemas, migrations, client
└── ui/            # UI components (if needed)
```

#### **Target Architecture (Future Growth)**
```
yuzu/
├── apps/                    # Applications (dashboard, website, api)
├── packages/               # Shared libraries (core, ui, database, types, utils)
├── services/               # Microservices (lead-discovery, email-marketing, etc.)
├── integrations/           # External APIs (salesforce, hubspot, apollo, etc.)
├── python-services/        # ML & AI services (scoring, analysis, training)
├── infrastructure/         # IaC, docker, monitoring
└── tools/                 # Dev tools, configs, scripts
```

#### **Migration Rules**
1. **Start**: All domains in `packages/core/src/{domain}/`
2. **Extract**: When `packages/core` >50MB or >10 domains
3. **Maintain**: Constitutional compliance during extraction
4. **Preserve**: Library-first architecture through all phases

#### **Service Extraction Criteria**
- Package size >50MB
- Independent deployment needs
- Different technology stack requirements (Python ML services)
- External integration complexity requires isolation

---

## Article VI: Security & Compliance

**Security and data protection are foundational requirements.**

### Section 6.1: Data Protection
- All sensitive data MUST be encrypted at rest and in transit
- No plaintext passwords or secrets in code
- Logging MUST never contain PII (Personally Identifiable Information)
- GDPR compliance mandatory for all customer data handling

### Section 6.2: Secret Management
- Environment variables for all configuration
- Use proper secret management (never commit secrets)
- API keys and tokens MUST be rotated regularly
- Separate environments for development, staging, production

### Section 6.3: Audit Trail Requirements
- All data mutations MUST be logged with timestamp and user
- Lead progression events MUST maintain complete audit trail
- Activity tracking mandatory for compliance and debugging

---

## Article VII: Architectural Simplicity

**Start simple with YAGNI principles - complexity is the enemy of maintainable AI systems.**

### Section 7.1: Simplicity Requirements
- Maximum 3 services/projects for initial implementation
- Additional complexity requires documented justification in implementation plans
- YAGNI (You Aren't Gonna Need It) principles strictly enforced
- Avoid premature optimization and speculative features
- Use framework features directly rather than creating unnecessary abstractions

**Rationale**: Complex AI-driven systems are inherently complex - infrastructure must remain simple to maintain focus on business logic.

### Section 7.2: YAGNI Enforcement
- No future-proofing beyond known requirements
- No abstractions until third concrete use case
- Delete unused code aggressively during reviews
- Prefer composition over inheritance
- Measure and monitor cyclomatic complexity

### Section 7.3: Framework Trust
- Trust mature frameworks (Next.js, Prisma, React)
- Don't wrap framework APIs unless absolutely necessary
- Prefer framework conventions over custom patterns
- Single model representation (avoid unnecessary mapping layers)

---

## Article VIII: Test-First Development (NON-NEGOTIABLE)

**TDD is mandatory with strict enforcement - this is fundamental to system reliability.**

### Section 8.1: Strict TDD Requirements
Tests MUST be written before implementation with no exceptions:
1. Tests MUST be written first
2. Tests MUST be user-approved before implementation begins
3. Tests MUST be confirmed to FAIL (Red phase) before implementation
4. Red-Green-Refactor cycle is strictly enforced

**Rationale**: AI systems require rigorous testing to ensure reliable qualification, scoring, and customer interactions.

### Section 8.2: Testing Hierarchy
- Contract tests define external interfaces
- Integration tests verify real-world workflows
- Unit tests validate individual components
- End-to-end tests confirm complete user journeys
- All tests MUST use realistic data and environments where possible

---

## Article IX: Monitoring & Observability

**All systems MUST be observable and monitorable.**

### Section 9.1: Required Monitoring
- **Error Tracking**: Sentry for all applications and services
- **Logging**: Structured JSON logging with consistent format
- **Metrics**: Performance and business metrics collection
- **Health Checks**: All services MUST expose health endpoints

### Section 9.2: Logging Standards
```typescript
// Required log structure
interface LogEntry {
  timestamp: string;
  level: 'error' | 'warn' | 'info' | 'debug';
  message: string;
  service: string;
  userId?: string; // Never PII
  traceId?: string;
  metadata?: Record<string, any>; // Never PII
}
```

### Section 9.3: Performance Requirements
- API responses MUST be ≤200ms for 95th percentile
- AI inference MUST be ≤500ms for 95th percentile
- Database queries MUST be ≤100ms for 95th percentile
- Page load times MUST be ≤2s for 95th percentile

---

## Article X: Data Governance & Privacy

**All customer data MUST be handled with highest security and privacy standards.**

### Section 10.1: Data Classification
- All customer data MUST be classified as: Public, Internal, Confidential, or Restricted
- Data access controls MUST follow least-privilege principles with role-based permissions
- Data anonymization MUST be implemented for analytics and testing environments
- Regular data audits MUST verify compliance with retention and deletion policies
- Cross-border data transfers MUST comply with applicable data sovereignty laws

### Section 10.2: Data Quality Standards
- Real-time validation for all data inputs
- Duplicate detection and prevention mechanisms
- Enrichment accuracy metrics and monitoring
- Source attribution for all data points
- Error handling, retry logic, and data integrity checks for all integrations

---

## Article XI: Multi-Channel Communication Standards

**All customer communication channels MUST maintain consistency and quality.**

### Section 11.1: Channel Management
- Consistent messaging and branding across all channels
- Channel selection based on customer preference and message context
- Message delivery with failure handling and retry mechanisms
- Conversation context preservation across channel switches

### Section 11.2: Unipile Integration Requirements
- Bidirectional communication for: WhatsApp, LinkedIn, Instagram, Twitter, Facebook
- Intelligent message routing based on channel availability and customer response patterns
- Rich media and interactive element support where technically possible
- Real-time synchronization across all connected channels

---

## Article XII: Lead Qualification & Scoring Standards

**All lead qualification MUST be transparent, auditable, and configurable.**

### Section 12.1: BANT Qualification Standards
- BANT (Budget, Authority, Need, Timeline) consistently applied across all channels
- Lead progression rules MUST be transparent and auditable with clear scoring criteria
- False positive and false negative rates tracked and optimized continuously
- Configurable scoring algorithms by business model and target market

### Section 12.2: Scoring Profiles
Lead scoring profiles MUST support multiple business models:
- Enterprise-focused: Large company preference, longer sales cycles
- Startup-focused: Early-stage company preference, faster decision making
- Healthcare-compliant: Compliance-focused scoring, regulatory awareness
- Developer-tools-specific: Technical decision maker focus, product-led growth

Each profile MUST include customizable weights for:
- Company size and growth stage
- Funding stage and financial health
- Industry and geographic preferences
- Technology stack and integration capabilities

---

## Article XIII: AI & Machine Learning Governance

**ML systems MUST be ethical, transparent, and continuously improved.**

### Section 13.1: Model Training & Bias Prevention
- ML models MUST be trained on diverse and representative data to avoid bias
- Model predictions MUST be interpretable and auditable by human operators
- Continuous learning with feedback loops to identify and correct prediction errors
- ML model performance monitored for drift and retrained as needed

### Section 13.2: Multi-Level ML Architecture
- System-wide pattern recognition across all customers
- Company-specific models for targeted qualification
- Real-time conversation analysis and intent detection
- ML predictions MUST never fully replace human judgment for high-stakes decisions

### Section 13.3: Conversation Quality Assurance
AI conversation quality monitored through:
- Response relevance scoring and accuracy metrics
- Conversation completion rates and successful outcomes
- Customer satisfaction metrics and feedback loops
- Human oversight and review of conversation logs

---

## Article XIV: Campaign Management Ethics

**All marketing campaigns MUST be ethical, transparent, and compliant.**

### Section 14.1: Ethical Campaign Standards
- Clear unsubscribe mechanisms in every email message
- Accurate personalization without deceptive practices
- AI handover from campaigns to conversations MUST maintain context and respect customer intent
- Campaign performance metrics MUST include ethical compliance indicators

### Section 14.2: Multi-Channel Campaign Orchestration
- Respect customer channel preferences and communication frequency limits
- Avoid overwhelming prospects with excessive multi-channel touchpoints
- Campaign attribution MUST be transparent and support accurate ROI measurement
- No invasive tracking practices beyond necessary business functions

---

## Article XV: Integration-First Testing Standards

**Focus on real-world integration testing over isolated unit tests.**

### Section 15.1: Critical Integration Testing Areas
- Lead lifecycle progression end-to-end flows
- AI conversation handoffs and context preservation
- Multi-channel communication synchronization
- Campaign-to-conversation transitions
- CRM synchronization and data consistency

### Section 15.2: Testing Requirements
- Prefer real databases over mocks for integration tests
- Use actual service instances over stubs where possible
- Contract tests mandatory before implementation
- Complete workflow validation: email campaign → response → AI handover → qualification → CRM updates
- All external service integrations MUST include failure scenarios and recovery procedures

---

## Amendment Process

### Section 16.1: Constitutional Changes
Modifications to this constitution require:
- Explicit documentation of the rationale for change
- Review and approval by project maintainers
- Backwards compatibility assessment
- Team consensus (unanimous for core principles)

### Section 16.2: Version Control
- All constitutional changes MUST be versioned
- Changes tracked in git with detailed commit messages
- Amendment history maintained in this document
- Breaking changes require major version bump

---

## Enforcement

### Section 17.1: Automated Enforcement
- ESLint rules enforce code standards
- TypeScript strict mode mandatory
- Automated tests verify constitutional compliance
- CI/CD pipeline enforces all requirements

### Section 17.2: Code Review Process
- All code MUST pass constitutional review
- Two-person approval required for library changes
- Architecture review required for new packages
- Security review required for data handling changes

---

## Amendment History

**Version 1.0** (September 2025)
- Initial constitution established
- Nine core articles defined
- Technology stack standardized
- Security and compliance requirements defined

---

*This constitution serves as the architectural DNA of the Yuzu platform, ensuring that every generated implementation maintains consistency, simplicity, and quality across all development efforts.*

**Version**: 1.2.0 | **Ratified**: 2025-09-20 | **Last Amended**: 2025-09-20