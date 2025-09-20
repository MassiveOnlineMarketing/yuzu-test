# Tasks: CRM Foundation System

**Input**: Design documents from `/specs/001-build-a-crm/`
**Prerequisites**: plan.md (✓), research.md (✓), data-model.md (✓), contracts/ (✓)

## Execution Flow (main)
```
1. Load plan.md from feature directory ✓
   → Tech stack: TypeScript 5.2.2, Node.js 18+, Prisma ORM, PostgreSQL
   → Libraries: Express.js, Zod, Jest, Winston, Commander
   → Structure: Monorepo packages (@yuzu/crm-core, @yuzu/crm-api, @yuzu/lead-enrichment)
2. Load design documents ✓
   → data-model.md: 7 entities (Contact, Lead, Opportunity, Activity, ScoringProfile, CompanyEnrichment, ProgressionEvent)
   → contracts/: API spec (api-spec.yaml), CLI spec (cli-spec.md)
   → research.md: Technology decisions and constitutional compliance
3. Generate tasks by category ✓
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests (TDD requirement)
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules ✓
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (constitutional TDD requirement)
5. Number tasks sequentially (T001, T002...) ✓
6. Generate dependency graph ✓
7. Create parallel execution examples ✓
8. Validate task completeness ✓
   → All contracts have tests? ✓
   → All entities have models? ✓
   → All endpoints implemented? ✓
9. Return: SUCCESS (tasks ready for execution) ✓
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Monorepo structure**: `packages/[package-name]/src/`, `packages/[package-name]/tests/`
- Paths follow plan.md structure with 3 new packages + database extension

## Phase 3.1: Setup

- [ ] T001 [P] Create @yuzu/crm-core package structure in packages/crm-core/
- [ ] T002 [P] Create @yuzu/crm-api package structure in packages/crm-api/
- [ ] T003 [P] Create @yuzu/lead-enrichment package structure in packages/lead-enrichment/
- [ ] T004 [P] Initialize @yuzu/crm-core dependencies (zod, commander, winston) in packages/crm-core/package.json
- [ ] T005 [P] Initialize @yuzu/crm-api dependencies (express, helmet, cors) in packages/crm-api/package.json
- [ ] T006 [P] Initialize @yuzu/lead-enrichment dependencies (minimal setup) in packages/lead-enrichment/package.json
- [ ] T007 [P] Configure TypeScript for @yuzu/crm-core in packages/crm-core/tsconfig.json
- [ ] T008 [P] Configure TypeScript for @yuzu/crm-api in packages/crm-api/tsconfig.json
- [ ] T009 [P] Configure TypeScript for @yuzu/lead-enrichment in packages/lead-enrichment/tsconfig.json
- [ ] T010 [P] Configure ESLint and Prettier for all CRM packages
- [ ] T011 Extend @yuzu/database schema with CRM tables in packages/database/src/schema/crm/

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**

### Contract Tests for API Endpoints
- [ ] T012 [P] Contract test POST /api/v1/contacts in packages/crm-api/tests/contract/contacts-post.test.ts
- [ ] T013 [P] Contract test GET /api/v1/contacts in packages/crm-api/tests/contract/contacts-get.test.ts
- [ ] T014 [P] Contract test GET /api/v1/contacts/{id} in packages/crm-api/tests/contract/contacts-get-by-id.test.ts
- [ ] T015 [P] Contract test PUT /api/v1/contacts/{id} in packages/crm-api/tests/contract/contacts-put.test.ts
- [ ] T016 [P] Contract test POST /api/v1/leads in packages/crm-api/tests/contract/leads-post.test.ts
- [ ] T017 [P] Contract test GET /api/v1/leads in packages/crm-api/tests/contract/leads-get.test.ts
- [ ] T018 [P] Contract test PUT /api/v1/leads/{id}/bant in packages/crm-api/tests/contract/leads-bant-put.test.ts
- [ ] T019 [P] Contract test POST /api/v1/opportunities in packages/crm-api/tests/contract/opportunities-post.test.ts
- [ ] T020 [P] Contract test GET /api/v1/opportunities in packages/crm-api/tests/contract/opportunities-get.test.ts
- [ ] T021 [P] Contract test POST /api/v1/activities in packages/crm-api/tests/contract/activities-post.test.ts
- [ ] T022 [P] Contract test GET /api/v1/activities in packages/crm-api/tests/contract/activities-get.test.ts
- [ ] T023 [P] Contract test POST /api/v1/scoring-profiles in packages/crm-api/tests/contract/scoring-profiles-post.test.ts
- [ ] T024 [P] Contract test POST /api/v1/progression in packages/crm-api/tests/contract/progression-post.test.ts

### Contract Tests for CLI Commands
- [ ] T025 [P] Contract test crm-core score command in packages/crm-core/tests/contract/cli-score.test.ts
- [ ] T026 [P] Contract test crm-core progress command in packages/crm-core/tests/contract/cli-progress.test.ts
- [ ] T027 [P] Contract test crm-core bant command in packages/crm-core/tests/contract/cli-bant.test.ts
- [ ] T028 [P] Contract test crm-core validate command in packages/crm-core/tests/contract/cli-validate.test.ts
- [ ] T029 [P] Contract test crm-core config command in packages/crm-core/tests/contract/cli-config.test.ts
- [ ] T030 [P] Contract test lead-enrichment enrich command in packages/lead-enrichment/tests/contract/cli-enrich.test.ts

### Integration Tests for Business Logic
- [ ] T031 [P] Integration test contact→lead progression in packages/crm-core/tests/integration/contact-to-lead-progression.test.ts
- [ ] T032 [P] Integration test lead→opportunity progression in packages/crm-core/tests/integration/lead-to-opportunity-progression.test.ts
- [ ] T033 [P] Integration test BANT scoring system in packages/crm-core/tests/integration/bant-scoring.test.ts
- [ ] T034 [P] Integration test lead scoring algorithms in packages/crm-core/tests/integration/lead-scoring.test.ts
- [ ] T035 [P] Integration test activity logging in packages/crm-core/tests/integration/activity-logging.test.ts
- [ ] T036 [P] Integration test multi-tenant isolation in packages/crm-core/tests/integration/multi-tenant-isolation.test.ts

### Quickstart Validation Tests
- [ ] T037 [P] Quickstart test contact import and enrichment in packages/crm-api/tests/integration/quickstart-contact-import.test.ts
- [ ] T038 [P] Quickstart test automatic lead progression in packages/crm-api/tests/integration/quickstart-lead-progression.test.ts
- [ ] T039 [P] Quickstart test BANT qualification flow in packages/crm-api/tests/integration/quickstart-bant-qualification.test.ts
- [ ] T040 [P] Quickstart test activity logging and audit trail in packages/crm-api/tests/integration/quickstart-audit-trail.test.ts
- [ ] T041 [P] Quickstart test configurable business model profiles in packages/crm-api/tests/integration/quickstart-business-profiles.test.ts
- [ ] T042 [P] Quickstart test multi-tenant data isolation in packages/crm-api/tests/integration/quickstart-multi-tenant.test.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)

### Database Schema and Models
- [ ] T043 [P] Contact model in packages/database/src/schema/crm/contacts.ts
- [ ] T044 [P] Lead model in packages/database/src/schema/crm/leads.ts
- [ ] T045 [P] Opportunity model in packages/database/src/schema/crm/opportunities.ts
- [ ] T046 [P] Activity model in packages/database/src/schema/crm/activities.ts
- [ ] T047 [P] ScoringProfile model in packages/database/src/schema/crm/scoring-profiles.ts
- [ ] T048 [P] CompanyEnrichment model in packages/database/src/schema/crm/company-enrichment.ts
- [ ] T049 [P] ProgressionEvent model in packages/database/src/schema/crm/progression-events.ts
- [ ] T050 CRM schema index file in packages/database/src/schema/crm/index.ts
- [ ] T051 Prisma schema updates for CRM models in packages/database/prisma/schema.prisma
- [ ] T052 Database migrations for CRM tables in packages/database/migrations/

### Core Business Logic (@yuzu/crm-core)
- [ ] T053 [P] Scoring service in packages/crm-core/src/lib/scoring/scoring-service.ts
- [ ] T054 [P] BANT calculator in packages/crm-core/src/lib/scoring/bant-calculator.ts
- [ ] T055 [P] Progression engine in packages/crm-core/src/lib/progression/progression-engine.ts
- [ ] T056 [P] Progression rules engine in packages/crm-core/src/lib/progression/rules-engine.ts
- [ ] T057 [P] Contact service in packages/crm-core/src/lib/entities/contact-service.ts
- [ ] T058 [P] Lead service in packages/crm-core/src/lib/entities/lead-service.ts
- [ ] T059 [P] Opportunity service in packages/crm-core/src/lib/entities/opportunity-service.ts
- [ ] T060 [P] Activity service in packages/crm-core/src/lib/entities/activity-service.ts
- [ ] T061 [P] ScoringProfile service in packages/crm-core/src/lib/entities/scoring-profile-service.ts
- [ ] T062 [P] Validation service in packages/crm-core/src/lib/validation/validation-service.ts
- [ ] T063 [P] Data enrichment interface in packages/crm-core/src/lib/enrichment/enrichment-interface.ts
- [ ] T064 Core library index in packages/crm-core/src/index.ts

### CLI Implementation (@yuzu/crm-core)
- [ ] T065 [P] CLI score command in packages/crm-core/src/cli/commands/score.ts
- [ ] T066 [P] CLI progress command in packages/crm-core/src/cli/commands/progress.ts
- [ ] T067 [P] CLI bant command in packages/crm-core/src/cli/commands/bant.ts
- [ ] T068 [P] CLI validate command in packages/crm-core/src/cli/commands/validate.ts
- [ ] T069 [P] CLI config command in packages/crm-core/src/cli/commands/config.ts
- [ ] T070 CLI main entry point in packages/crm-core/src/cli/index.ts
- [ ] T071 CLI binary configuration in packages/crm-core/package.json

### API Implementation (@yuzu/crm-api)
- [ ] T072 [P] Contacts controller in packages/crm-api/src/controllers/contacts-controller.ts
- [ ] T073 [P] Leads controller in packages/crm-api/src/controllers/leads-controller.ts
- [ ] T074 [P] Opportunities controller in packages/crm-api/src/controllers/opportunities-controller.ts
- [ ] T075 [P] Activities controller in packages/crm-api/src/controllers/activities-controller.ts
- [ ] T076 [P] ScoringProfiles controller in packages/crm-api/src/controllers/scoring-profiles-controller.ts
- [ ] T077 [P] Progression controller in packages/crm-api/src/controllers/progression-controller.ts
- [ ] T078 [P] Contacts routes in packages/crm-api/src/routes/contacts.ts
- [ ] T079 [P] Leads routes in packages/crm-api/src/routes/leads.ts
- [ ] T080 [P] Opportunities routes in packages/crm-api/src/routes/opportunities.ts
- [ ] T081 [P] Activities routes in packages/crm-api/src/routes/activities.ts
- [ ] T082 [P] ScoringProfiles routes in packages/crm-api/src/routes/scoring-profiles.ts
- [ ] T083 [P] Progression routes in packages/crm-api/src/routes/progression.ts
- [ ] T084 API main router in packages/crm-api/src/routes/index.ts

### Lead Enrichment Placeholder (@yuzu/lead-enrichment)
- [ ] T085 [P] Enrichment placeholder service in packages/lead-enrichment/src/enrichment-service.ts
- [ ] T086 [P] CLI enrich command placeholder in packages/lead-enrichment/src/cli/commands/enrich.ts
- [ ] T087 Lead enrichment CLI entry in packages/lead-enrichment/src/cli/index.ts
- [ ] T088 Lead enrichment index in packages/lead-enrichment/src/index.ts

## Phase 3.4: Integration

### Middleware and Security
- [ ] T089 [P] Authentication middleware in packages/crm-api/src/middleware/auth.ts
- [ ] T090 [P] Tenant isolation middleware in packages/crm-api/src/middleware/tenant.ts
- [ ] T091 [P] Validation middleware in packages/crm-api/src/middleware/validation.ts
- [ ] T092 [P] Error handling middleware in packages/crm-api/src/middleware/error-handler.ts
- [ ] T093 [P] Rate limiting middleware in packages/crm-api/src/middleware/rate-limit.ts
- [ ] T094 [P] Request logging middleware in packages/crm-api/src/middleware/logger.ts
- [ ] T095 [P] CORS configuration in packages/crm-api/src/middleware/cors.ts

### Application Setup
- [ ] T096 Express app configuration in packages/crm-api/src/app.ts
- [ ] T097 API server startup in packages/crm-api/src/server.ts
- [ ] T098 Prisma client setup in packages/crm-core/src/lib/database/prisma.ts
- [ ] T099 Environment configuration in packages/crm-core/src/lib/config/environment.ts
- [ ] T100 Logging configuration in packages/crm-core/src/lib/config/logger.ts

### Database Integration
- [ ] T101 Database seeding for CRM in packages/database/seeds/crm-seed.ts
- [ ] T102 Prisma transaction support in packages/crm-core/src/lib/database/transactions.ts

## Phase 3.5: Polish

### Unit Tests
- [ ] T103 [P] Unit tests for scoring algorithms in packages/crm-core/tests/unit/scoring-service.test.ts
- [ ] T104 [P] Unit tests for BANT calculator in packages/crm-core/tests/unit/bant-calculator.test.ts
- [ ] T105 [P] Unit tests for progression rules in packages/crm-core/tests/unit/rules-engine.test.ts
- [ ] T106 [P] Unit tests for validation service in packages/crm-core/tests/unit/validation-service.test.ts
- [ ] T107 [P] Unit tests for contact service in packages/crm-core/tests/unit/contact-service.test.ts
- [ ] T108 [P] Unit tests for lead service in packages/crm-core/tests/unit/lead-service.test.ts
- [ ] T109 [P] Unit tests for opportunity service in packages/crm-core/tests/unit/opportunity-service.test.ts

### Performance and Monitoring
- [ ] T110 [P] Performance tests for API endpoints (<200ms requirement) in packages/crm-api/tests/performance/api-performance.test.ts
- [ ] T111 [P] Performance tests for CLI commands (<500ms requirement) in packages/crm-core/tests/performance/cli-performance.test.ts
- [ ] T112 [P] Load testing for database operations in packages/crm-core/tests/performance/database-load.test.ts
- [ ] T113 [P] Memory usage monitoring in packages/crm-core/src/lib/monitoring/memory-monitor.ts
- [ ] T114 [P] Response time monitoring in packages/crm-api/src/middleware/metrics.ts

### Documentation and Final Setup
- [ ] T115 [P] API documentation generation from OpenAPI spec
- [ ] T116 [P] CLI help documentation and man pages
- [ ] T117 [P] Database schema documentation
- [ ] T118 [P] Environment setup documentation
- [ ] T119 Execute quickstart validation scenarios
- [ ] T120 Run constitutional compliance verification

## Dependencies

### Setup Dependencies
- T001-T003 can run in parallel (different packages)
- T004-T006 depend on T001-T003 respectively
- T007-T009 depend on T004-T006 respectively
- T010 depends on T007-T009
- T011 depends on T001 (database package structure)

### Testing Dependencies
- Tests (T012-T042) can run in parallel as they test different endpoints/commands
- All tests MUST be complete before any implementation starts (Constitutional TDD requirement)

### Implementation Dependencies
- Database models (T043-T050) can run in parallel (different files)
- T051-T052 depend on T043-T050
- Core services (T053-T064) can run in parallel but depend on T043-T050
- CLI commands (T065-T071) depend on T053-T064
- API controllers (T072-T084) depend on T053-T064
- Lead enrichment (T085-T088) can run in parallel (different files)

### Integration Dependencies
- Middleware (T089-T095) can run in parallel (different files)
- T096 depends on T089-T095
- T097 depends on T096
- T098-T100 can run in parallel
- T101-T102 depend on T051-T052

### Polish Dependencies
- Unit tests (T103-T109) can run in parallel (different files)
- Performance tests (T110-T114) can run in parallel
- Documentation (T115-T118) can run in parallel
- T119-T120 depend on all previous tasks

## Parallel Execution Examples

### Phase 3.1 Setup (Example)
```bash
# Launch T001-T003 together:
Task: "Create @yuzu/crm-core package structure in packages/crm-core/"
Task: "Create @yuzu/crm-api package structure in packages/crm-api/"
Task: "Create @yuzu/lead-enrichment package structure in packages/lead-enrichment/"

# Then T004-T006 together:
Task: "Initialize @yuzu/crm-core dependencies in packages/crm-core/package.json"
Task: "Initialize @yuzu/crm-api dependencies in packages/crm-api/package.json"
Task: "Initialize @yuzu/lead-enrichment dependencies in packages/lead-enrichment/package.json"
```

### Phase 3.2 Contract Tests (Example)
```bash
# Launch T012-T016 together (API contract tests):
Task: "Contract test POST /api/v1/contacts in packages/crm-api/tests/contract/contacts-post.test.ts"
Task: "Contract test GET /api/v1/contacts in packages/crm-api/tests/contract/contacts-get.test.ts"
Task: "Contract test GET /api/v1/contacts/{id} in packages/crm-api/tests/contract/contacts-get-by-id.test.ts"
Task: "Contract test PUT /api/v1/contacts/{id} in packages/crm-api/tests/contract/contacts-put.test.ts"
Task: "Contract test POST /api/v1/leads in packages/crm-api/tests/contract/leads-post.test.ts"
```

### Phase 3.3 Core Models (Example)
```bash
# Launch T043-T049 together (database models):
Task: "Contact model in packages/database/src/schema/crm/contacts.ts"
Task: "Lead model in packages/database/src/schema/crm/leads.ts"
Task: "Opportunity model in packages/database/src/schema/crm/opportunities.ts"
Task: "Activity model in packages/database/src/schema/crm/activities.ts"
Task: "ScoringProfile model in packages/database/src/schema/crm/scoring-profiles.ts"
Task: "CompanyEnrichment model in packages/database/src/schema/crm/company-enrichment.ts"
Task: "ProgressionEvent model in packages/database/src/schema/crm/progression-events.ts"
```

## Validation Checklist
*GATE: Checked before implementation begins*

- [x] All contracts have corresponding tests (T012-T030)
- [x] All entities have model tasks (T043-T049)
- [x] All tests come before implementation (Phase 3.2 before 3.3)
- [x] Parallel tasks truly independent (different files/packages)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] Constitutional TDD requirement enforced
- [x] All quickstart scenarios have tests (T037-T042)
- [x] CLI commands follow text in/out protocol (T064-T070)
- [x] Multi-tenant isolation verified (T036, T089, T042)
- [x] Performance requirements tested (T110-T112)

## Implementation Notes

### Constitutional Compliance
- **TDD Enforced**: All tests (T012-T042) MUST be written and MUST FAIL before any implementation
- **Library-First**: @yuzu/crm-core implements all business logic before API layer
- **CLI Interface**: All library functionality exposed via CLI (T064-T070)
- **Multi-Tenancy**: All entities include tenantId, isolation middleware (T089)
- **Performance**: <200ms API, <500ms CLI requirements tested (T110-T111)

### Technical Standards
- TypeScript 5.2.2 with strict mode
- Prisma ORM for database operations
- Jest for all testing (real database integration)
- Zod for validation
- Winston for logging
- Express.js for API layer

### Quality Gates
1. All tests must pass before moving to next phase
2. ESLint and Prettier checks must pass
3. Performance benchmarks must meet constitutional requirements
4. Multi-tenant isolation must be verified
5. CLI interfaces must follow text in/out protocol
6. Quickstart scenarios must complete successfully

Ready for task execution following constitutional TDD principles.