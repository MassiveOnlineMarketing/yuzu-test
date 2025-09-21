# Tasks: CRM Lead Lifecycle Management System

**Input**: Design documents from `/home/guido/yuzu/specs/001-crm-lead-lifecycle/`
**Prerequisites**: plan.md, research.md, data-model.md, contracts/, quickstart.md

## Overview

Implementation of constitutional CRM lead lifecycle management system with automatic progression from Contact → Lead → Opportunity based on AI conversation analysis and BANT qualification scoring. Extends existing `@yuzu/core` and `@yuzu/database` packages following library-first architecture.

**Key Architecture**:
- **Domain**: `packages/core/src/crm/` (new CRM domain)
- **Database**: Extend `packages/database/prisma/schema.prisma`
- **API**: `apps/api/src/app/api/v1/` (Next.js API routes)
- **CLI**: `packages/core/bin/yuzu-crm` (constitutional requirement)

## Phase 1: Project Setup & Structure

### T001 Create CRM domain structure in packages/core
Create the foundational folder structure for the CRM domain within the existing core package:
```
packages/core/src/crm/
├── models/         # Business logic models
├── services/       # Domain services
├── types/          # TypeScript interfaces
├── cli/            # CLI command handlers
└── lib/            # CRM-specific utilities
```

### T002 Extend database schema with CRM entities
Update `packages/database/prisma/schema.prisma` to include all CRM entities:
- Contact (main profile data + enrichment metadata)
- Lead (BANT scoring + AI conversation insights)
- Opportunity (deal management + sales tracking)
- Activity (hybrid master table + detail tables)
- ScoringProfile (configurable business model scoring)
- CompanyEnrichment (external data enrichment)

### T003 [P] Setup CRM domain configuration
Create configuration files in `packages/core/src/crm/`:
- `tsconfig.json` for domain-specific TypeScript settings
- `.eslintrc.js` for CRM code style rules
- `jest.config.js` for CRM domain testing

use shared packages from /tools

### T004 [P] Setup CRM test structure
Create test directory structure:
```
packages/core/tests/crm/
├── unit/           # Unit tests for models/services
├── integration/    # End-to-end flow tests
├── cli/            # CLI command tests
├── fixtures/       # Test data and factories
└── contract/       # API contract tests
```

### T005 Run database migrations
Execute Prisma migrations to create CRM tables:
```bash
cd packages/database
pnpm prisma migrate dev --name add-crm-entities
pnpm prisma generate
```

## Phase 2: Contract Tests (TDD - MUST FAIL FIRST)

### T006 [P] Contact API contract tests
Create failing contract tests in `packages/core/tests/crm/contract/contacts.test.ts`:
- POST /api/v1/contacts (create contact)
- GET /api/v1/contacts (list with filters)
- GET /api/v1/contacts/{id} (get by ID)
- PATCH /api/v1/contacts/{id} (update contact)

### T007 [P] Lead API contract tests
Create failing contract tests in `packages/core/tests/crm/contract/leads.test.ts`:
- GET /api/v1/leads (list with BANT score filtering)
- GET /api/v1/leads/{id} (get lead details)
- PATCH /api/v1/leads/{id} (update lead)

### T008 [P] Opportunity API contract tests
Create failing contract tests in `packages/core/tests/crm/contract/opportunities.test.ts`:
- GET /api/v1/opportunities (list by stage)
- GET /api/v1/opportunities/{id} (get opportunity details)

### T009 [P] Progression API contract tests
Create failing contract tests in `packages/core/tests/crm/contract/progression.test.ts`:
- POST /api/v1/progression/analyze (analyze progression potential)
- POST /api/v1/progression/execute (execute automatic progression)

### T010 [P] Scoring API contract tests
Create failing contract tests in `packages/core/tests/crm/contract/scoring.test.ts`:
- GET /api/v1/scoring/profiles (list scoring profiles)
- POST /api/v1/scoring/profiles (create profile)
- POST /api/v1/scoring/calculate (calculate scores)

### T011 [P] Activity API contract tests
Create failing contract tests in `packages/core/tests/crm/contract/activities.test.ts`:
- GET /api/v1/activities (list with entity filtering)

### T012 [P] CLI interface contract tests
Create failing CLI tests in `packages/core/tests/crm/cli/crm-cli.test.ts`:
- Contact management commands (create, list, get, update)
- Lead management commands (list, get, update)
- Progression commands (analyze, execute)
- Scoring commands (profiles, calculate)
- Activity tracking commands (list)
- JSON and table output formats
- Error handling and exit codes

### T013 [P] Integration flow tests
Create failing integration tests in `packages/core/tests/crm/integration/lead-lifecycle.test.ts`:
- Complete Contact → Lead progression flow
- Complete Lead → Opportunity progression flow
- BANT scoring with multiple profiles
- Multi-tenant data isolation
- Audit trail verification

## Phase 3: Core Entity Models (Make Tests Pass)

### T014 [P] Contact model
Implement `packages/core/src/crm/models/Contact.ts`:
- Contact entity with enrichment metadata
- Company information and professional details
- Source attribution and classification
- Zod validation schemas
- Multi-tenant awareness

### T015 [P] Lead model
Implement `packages/core/src/crm/models/Lead.ts`:
- Lead entity with BANT scoring
- AI conversation insights and pain points
- Buying signals and decision-making process
- Lead stage and status management
- Relationship to Contact

### T016 [P] Opportunity model
Implement `packages/core/src/crm/models/Opportunity.ts`:
- Opportunity entity with deal management
- Pricing and negotiation tracking
- Competitive intelligence
- Sales milestones and risk assessment
- Relationship to Lead and Contact

### T017 [P] Activity model (hybrid system)
Implement `packages/core/src/crm/models/Activity.ts`:
- Master Activity table for timeline
- Detail tables: ContentActivityDetail, CommunicationActivityDetail, SalesActivityDetail
- Polymorphic relationships to Contact/Lead/Opportunity
- Activity type definitions and engagement scoring

### T018 [P] ScoringProfile model
Implement `packages/core/src/crm/models/ScoringProfile.ts`:
- Configurable business model scoring
- Industry and company size targeting
- Weight configuration for scoring factors
- Threshold settings for progression
- Default profile management

### T019 [P] CompanyEnrichment model
Implement `packages/core/src/crm/models/CompanyEnrichment.ts`:
- Company firmographics and technology stack
- Intent signals and funding information
- Enrichment source tracking and confidence
- Domain-based company matching

### T020 [P] Type definitions and schemas
Implement `packages/core/src/crm/types/index.ts`:
- ConversationAnalysis interface (AI agent input)
- ProgressionContext and OpportunityContext
- All enum definitions (LeadStatus, OpportunityStage, etc.)
- Zod schemas for validation

## Phase 4: Business Logic Services

### T021 LeadLifecycleService
Implement `packages/core/src/crm/services/LeadLifecycleService.ts`:
- Contact creation and management
- Lead progression logic
- Opportunity creation from leads
- Multi-tenant data access
- Integration with ScoringEngine

### T022 ScoringEngine
Implement `packages/core/src/crm/services/ScoringEngine.ts`:
- BANT score calculation
- Qualification score computation
- Business model profile application
- Confidence level validation
- Scoring breakdown and reasoning

### T023 ProgressionRules
Implement `packages/core/src/crm/services/ProgressionRules.ts`:
- Contact → Lead progression rules (≥60 score, ≥70% confidence)
- Lead → Opportunity progression rules (≥75 BANT score)
- Manual override handling
- Audit trail creation

### T024 ActivityService
Implement `packages/core/src/crm/services/ActivityService.ts`:
- Activity creation and retrieval
- Polymorphic entity relationships
- Activity detail table management
- Engagement scoring calculation
- Timeline and audit trail maintenance

### T025 CompanyEnrichmentService
Implement `packages/core/src/crm/services/CompanyEnrichmentService.ts`:
- Company data enrichment integration
- Domain-based company matching
- Intent signal processing
- Enrichment confidence scoring
- Caching layer for external API calls

## Phase 5: CLI Implementation (Constitutional Requirement)

### T026 [P] Contact CLI commands
Implement `packages/core/src/crm/cli/contacts.ts`:
- `yuzu-crm contacts list` with filtering options
- `yuzu-crm contacts create` from args and files
- `yuzu-crm contacts get <id>` for details
- `yuzu-crm contacts update <id>` with validation
- JSON and table output formats

### T027 [P] Lead CLI commands
Implement `packages/core/src/crm/cli/leads.ts`:
- `yuzu-crm leads list` with BANT filtering
- `yuzu-crm leads get <id>` with full details
- `yuzu-crm leads update <id>` for status changes
- Pain point and buying signal display

### T028 [P] Progression CLI commands
Implement `packages/core/src/crm/cli/progression.ts`:
- `yuzu-crm progression analyze` with ConversationAnalysis input
- `yuzu-crm progression execute` with manual override support
- File input support for analysis data
- Detailed reasoning output

### T029 [P] Scoring CLI commands
Implement `packages/core/src/crm/cli/scoring.ts`:
- `yuzu-crm scoring profiles list/create`
- `yuzu-crm scoring calculate` with breakdown
- Profile management and selection
- Score reasoning and explanation

### T030 [P] Activity CLI commands
Implement `packages/core/src/crm/cli/activities.ts`:
- `yuzu-crm activities list` with entity filtering
- Activity type and timeline filtering
- Audit trail visualization
- Export capabilities for reporting

### T031 CLI entrypoint and configuration
Implement `packages/core/bin/yuzu-crm`:
- Main CLI entrypoint with command routing
- Global options (--tenant-id, --format, --verbose)
- Configuration file support (~/.yuzu-crm/config.yaml)
- Error handling and exit codes
- Help text and documentation

## Phase 6: Next.js API Routes (Thin Wrappers)

### T032 [P] Contact API routes
Implement Next.js API routes in `apps/api/src/app/api/v1/contacts/`:
- `route.ts` for GET (list) and POST (create)
- `[contactId]/route.ts` for GET (details) and PATCH (update)
- Request validation and tenant extraction
- Error handling and response formatting

### T033 [P] Lead API routes
Implement Next.js API routes in `apps/api/src/app/api/v1/leads/`:
- `route.ts` for GET (list with filtering)
- `[leadId]/route.ts` for GET (details) and PATCH (update)
- BANT score filtering and pagination

### T034 [P] Opportunity API routes
Implement Next.js API routes in `apps/api/src/app/api/v1/opportunities/`:
- `route.ts` for GET (list by stage)
- `[opportunityId]/route.ts` for GET (details)
- Deal value and stage filtering

### T035 [P] Progression API routes
Implement Next.js API routes in `apps/api/src/app/api/v1/progression/`:
- `analyze/route.ts` for POST (progression analysis)
- `execute/route.ts` for POST (progression execution)
- ConversationAnalysis validation
- Force and manual override handling

### T036 [P] Scoring API routes
Implement Next.js API routes in `apps/api/src/app/api/v1/scoring/`:
- `profiles/route.ts` for GET (list) and POST (create)
- `calculate/route.ts` for POST (score calculation)
- Profile management and selection
- Score breakdown response

### T037 [P] Activity API routes
Implement Next.js API routes in `apps/api/src/app/api/v1/activities/`:
- `route.ts` for GET (list with entity filtering)
- Polymorphic entity querying
- Activity type and date filtering

## Phase 7: Middleware & Security

### T038 Multi-tenant middleware
Implement `apps/api/src/middleware.ts`:
- Tenant ID extraction from X-Tenant-ID header
- Tenant validation and authorization
- Request context enhancement
- Database connection tenant scoping

### T039 API authentication middleware
Enhance middleware for API key validation:
- X-API-Key header validation
- Rate limiting per tenant
- Request logging with tenant context
- Security headers (CORS, CSP, etc.)

### T040 Database tenant isolation
Implement tenant-aware database operations:
- Prisma middleware for automatic tenant filtering
- Row-level security enforcement
- Tenant-scoped queries in all services
- Data isolation verification

## Phase 8: Integration & Validation

### T041 Prisma client integration
Connect all services to database:
- Prisma client configuration in services
- Connection pooling optimization
- Transaction management for progressions
- Error handling for database operations

### T042 [P] End-to-end integration tests
Implement comprehensive integration tests:
- Complete quickstart scenarios as automated tests
- Multi-tenant data isolation verification
- Performance benchmarking (API <200ms)
- Error handling and edge cases

### T043 [P] Performance optimization
Optimize system performance:
- Database query optimization and indexing
- API response time validation (<200ms p95)
- Memory usage optimization
- Connection pooling tuning

### T044 [P] GDPR compliance implementation
Implement privacy and compliance features:
- Data encryption for sensitive fields
- Audit trail for all data access
- Right to erasure (soft deletes)
- Consent tracking and management

## Phase 9: Documentation & Polish

### T045 [P] Unit test coverage
Implement comprehensive unit tests:
- `packages/core/tests/crm/unit/` for all models
- Service layer unit tests with mocked dependencies
- Business logic validation tests
- Edge case and error handling tests

### T046 [P] API documentation generation
Generate and validate API documentation:
- OpenAPI spec validation against implementation
- Interactive API documentation
- Code examples and integration guides
- Postman collection generation

### T047 [P] CLI documentation
Complete CLI documentation:
- Help text for all commands
- Man pages generation
- Usage examples and tutorials
- Error message improvements

### T048 [P] Performance testing
Implement performance validation:
- Load testing with Artillery.js
- Concurrent user simulation (1000+ users)
- Database performance under load
- Memory leak detection

### T049 Quickstart validation
Execute and validate quickstart scenarios:
- Run complete quickstart.md scenarios
- Verify all outputs match expected results
- Performance timing validation
- Error handling verification

### T050 Code quality and cleanup
Final code quality improvements:
- Remove code duplication
- Optimize imports and dependencies
- ESLint and Prettier formatting
- Security vulnerability scanning

## Dependencies

### Critical Path:
1. **T001-T005** (Setup) → All other tasks
2. **T002** (Schema) → **T014-T019** (Models) → **T021-T025** (Services)
3. **T006-T013** (Tests) → **T014-T050** (Implementation)
4. **T021-T025** (Services) → **T026-T031** (CLI) and **T032-T037** (API)
5. **T038-T040** (Middleware) → **T041-T044** (Integration)

### Parallel Execution Groups:
- **Setup Tests**: T006-T013 (all different test files)
- **Models**: T014-T020 (all different model files)
- **CLI Commands**: T026-T030 (all different command files)
- **API Routes**: T032-T037 (all different route files)
- **Final Polish**: T045-T048 (all different domains)

## Execution Examples

### Parallel Test Creation (T006-T013):
```bash
# Run these tasks simultaneously in different terminals/agents
Task: "Contract test Contact API in packages/core/tests/crm/contract/contacts.test.ts"
Task: "Contract test Lead API in packages/core/tests/crm/contract/leads.test.ts"
Task: "Contract test Progression API in packages/core/tests/crm/contract/progression.test.ts"
Task: "Contract test CLI interface in packages/core/tests/crm/cli/crm-cli.test.ts"
```

### Parallel Model Implementation (T014-T020):
```bash
# After tests are failing, implement models in parallel
Task: "Contact model in packages/core/src/crm/models/Contact.ts"
Task: "Lead model in packages/core/src/crm/models/Lead.ts"
Task: "Opportunity model in packages/core/src/crm/models/Opportunity.ts"
Task: "Activity model in packages/core/src/crm/models/Activity.ts"
```

### Parallel API Routes (T032-T037):
```bash
# After services are complete, implement API routes in parallel
Task: "Contact API routes in apps/api/src/app/api/v1/contacts/"
Task: "Lead API routes in apps/api/src/app/api/v1/leads/"
Task: "Progression API routes in apps/api/src/app/api/v1/progression/"
```

## Constitutional Compliance Validation

### Library-First Architecture ✅:
- All business logic in `packages/core/src/crm/`
- API routes are thin wrappers over core services
- CLI provides complete functionality access

### Test-First Development ✅:
- All contract tests (T006-T013) before implementation
- Tests must fail before writing code
- Integration tests validate complete workflows

### No New Packages ✅:
- Extends existing `@yuzu/core` package with CRM domain
- Extends existing `@yuzu/database` with CRM schema
- Uses existing `apps/api` for API routes

### CLI Interface Requirement ✅:
- Complete CLI interface (T026-T031)
- Text input/output protocol
- JSON and human-readable formats
- Testing and automation support

### Multi-Tenant SaaS ✅:
- Tenant isolation in all operations (T038-T040)
- Row-level security implementation
- Scalable database design
- GDPR compliance features (T044)

### Performance Requirements ✅:
- API responses <200ms (T043, T048)
- Load testing validation (T048)
- Database optimization (T043)
- Performance monitoring

---

**Total Tasks**: 50 tasks across 9 phases
**Estimated Duration**: 4-6 weeks for full implementation
**Key Milestone**: T013 (All tests failing) before any implementation begins
**Success Criteria**: Complete quickstart.md scenarios pass (T049)