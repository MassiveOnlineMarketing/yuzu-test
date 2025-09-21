
# Implementation Plan: CRM Lead Lifecycle Management System

**Branch**: `001-crm-lead-lifecycle` | **Date**: 2025-09-21 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-crm-lead-lifecycle/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `GEMINI.md` for Gemini CLI, `QWEN.md` for Qwen Code or `AGENTS.md` for opencode).
7. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
Implement a foundational CRM lead lifecycle management system that automatically progresses contacts through a structured sales pipeline (Contact → Lead → Opportunity) based on AI conversation analysis and BANT qualification scoring. The system processes ConversationAnalysis interface data from AI agents to detect business interest (≥70% confidence) for Contact→Lead progression and BANT scores (≥75 points) for Lead→Opportunity conversion, with complete audit trails and manual override capabilities.

## Technical Context
**Language/Version**: TypeScript 5.2.2+ with Node.js 18+
**Primary Dependencies**: Prisma ORM, Next.js 15+, Jest, Zod for validation
**Storage**: PostgreSQL with multi-tenant schema design via Prisma ORM
**Testing**: Jest with real database integration testing
**Target Platform**: Next.js API routes with horizontal scaling capability
**Project Type**: Constitutional library-first architecture extending existing packages (0 new packages)
**Performance Goals**: API responses ≤200ms p95, AI inference ≤500ms p95
**Constraints**: Multi-tenant data isolation, GDPR compliance, real-time score updates
**Scale/Scope**: SaaS multi-tenant system supporting configurable business model scoring profiles

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### AI-First Development Check
- [x] Feature includes intelligent automation as foundation (not optional add-on)
- [x] AI systems include human oversight mechanisms where required
- [x] AI capabilities are transparent and auditable

### Ethical Lead Management Check (if applicable to feature)
- [x] Lead data handling respects consent and transparency
- [x] No deceptive practices in customer communication
- [x] AI communications identify as automated when legally required
- [x] Opt-out mechanisms are immediate and cross-channel

### Privacy Protection Check
- [x] Personal data encrypted at rest and in transit
- [x] Privacy-by-design principles implemented
- [x] GDPR/CCPA compliance verified
- [x] Data retention policies defined and enforced
- [x] User consent is granular and revocable

### Scalable SaaS Architecture Check
- [x] Services designed for horizontal scaling
- [x] Multi-tenancy with strict data isolation
- [x] RESTful API design with versioning
- [x] Auto-scaling capabilities included
- [x] Circuit breaker patterns for external integrations

### Performance Optimization Check
- [x] API response times under 200ms target
- [x] UI interactions under 2 seconds target
- [x] AI model inference under 500ms for real-time features
- [x] Performance monitoring and alerting included

### Lead Qualification Standards Check (if applicable to feature)
- [x] Lead scoring algorithms are configurable by business model
- [x] BANT qualification consistently applied across channels
- [x] Lead progression rules are transparent and auditable
- [x] Scoring profiles support multiple business models

### Campaign Management Ethics Check (if applicable to feature)
- [x] Clear unsubscribe mechanisms in all campaign communications
- [x] Campaign personalization is accurate and not deceptive
- [x] AI handover maintains context and respects customer intent
- [x] Multi-channel orchestration respects customer preferences

### Machine Learning Governance Check (if applicable to feature)
- [x] ML models trained on diverse, representative data
- [x] Model predictions are interpretable and auditable
- [x] Continuous learning includes feedback loops for error correction
- [x] ML predictions do not fully replace human judgment for high-stakes decisions

### Library-First Architecture Check
- [x] Feature implemented as standalone library before application integration
- [x] Library is self-contained and independently testable
- [x] Clear purpose definition (no organizational-only libraries)
- [x] Reusable components abstracted from application code

### CLI Interface Requirements Check
- [x] Library functionality exposed via command-line interface
- [x] Text in/out protocol implemented (stdin/args → stdout, errors → stderr)
- [x] Both JSON and human-readable output formats supported
- [x] CLI interface enables testing and debugging capabilities

### Test-First Development Check (NON-NEGOTIABLE)
- [x] Tests written before any implementation code
- [x] Tests reviewed and approved by user/stakeholder
- [x] Tests confirmed to FAIL (Red phase) before implementation
- [x] Strict TDD Red-Green-Refactor cycle enforced

### Architectural Simplicity Check
- [x] YAGNI principles applied (no speculative features)
- [x] Maximum 3 services/projects for initial implementation
- [x] Framework features used directly (no unnecessary abstractions)
- [x] Additional complexity documented and justified

### Repository Growth Standards Check
- [x] Constitutional foundation approach (≤3 packages) followed
- [x] CRM domain placed in packages/core/src/crm/ per migration rules
- [x] Target architecture alignment maintained for future growth
- [x] Service extraction criteria documented for future scaling

### Integration-First Testing Check (if applicable to feature)
- [x] Integration tests for lead lifecycle progression
- [x] Real databases preferred over mocks where possible
- [x] Contract tests mandatory before implementation
- [x] Complete workflow testing (email→AI→CRM handoffs)

## Project Structure

### Documentation (this feature)
```
specs/[###-feature]/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
# Constitutional-Compliant CRM Structure (Library-First Architecture)
apps/
├── api/                     # Next.js API application (thin wrapper over @yuzu/core)
│   ├── src/
│   │   ├── app/
│   │   │   └── api/
│   │   │       └── v1/      # API routes (/api/v1/*)
│   │   │           ├── contacts/
│   │   │           ├── leads/
│   │   │           ├── opportunities/
│   │   │           ├── progression/
│   │   │           └── scoring/
│   │   ├── lib/             # API-specific utilities (minimal)
│   │   └── middleware/      # Next.js middleware
│   ├── tests/
│   │   ├── api/             # API route tests
│   │   ├── integration/     # Integration tests
│   │   └── contract/        # Contract tests
│   ├── package.json
│   ├── next.config.js
│   └── tsconfig.json

packages/
├── core/                    # @yuzu/core - EXTENDED with CRM capabilities
│   ├── src/
│   │   ├── crm/             # NEW: CRM domain features
│   │   │   ├── services/    # LeadLifecycleService, ProgressionRules, ScoringEngine
│   │   │   ├── models/      # Contact, Lead, Opportunity, Activity models
│   │   │   ├── types/       # CRM-specific interfaces and types
│   │   │   └── cli/         # CRM CLI command handlers
│   │   └── lib/             # Shared utilities (validation, encryption, etc.)
│   ├── tests/
│   │   ├── crm/             # CRM-specific tests
│   │   ├── unit/            # Unit tests
│   │   ├── integration/     # Integration tests
│   │   └── fixtures/        # Test data
│   ├── bin/
│   │   └── yuzu-crm         # CLI entrypoint for CRM commands
│   └── package.json

└── database/                # @yuzu/database - EXTENDED with CRM schema
    ├── prisma/
    │   ├── schema.prisma    # Extended with CRM entities
    │   ├── migrations/      # Database migrations (including CRM)
    │   └── seed.ts          # Seed data (including CRM)
    ├── src/
    │   ├── client.ts        # Prisma client setup & connection
    │   └── types.ts         # Raw database types (generated by Prisma)
    └── package.json

# NO additional packages - constitutional limit of 3 maintained
```

**Structure Decision**: Constitutional-compliant library-first architecture extending existing packages (0 new packages)

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - For each NEEDS CLARIFICATION → research task
   - For each dependency → best practices task
   - For each integration → patterns task

2. **Generate and dispatch research agents**:
   ```
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Generate API contracts** from functional requirements:
   - For each user action → endpoint
   - Use standard REST/GraphQL patterns
   - Output OpenAPI/GraphQL schema to `/contracts/`

3. **Generate contract tests** from contracts:
   - One test file per endpoint
   - Assert request/response schemas
   - Tests must fail (no implementation yet)

4. **Extract test scenarios** from user stories:
   - Each story → integration test scenario
   - Quickstart test = story validation steps

5. **Update agent file incrementally** (O(1) operation):
   - Run `.specify/scripts/bash/update-agent-context.sh claude` for your AI assistant
   - If exists: Add only NEW tech from current plan
   - Preserve manual additions between markers
   - Update recent changes (keep last 3)
   - Keep under 150 lines for token efficiency
   - Output to repository root

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, agent-specific file

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Load `.specify/templates/tasks-template.md` as base
- Generate tasks from Phase 1 design docs (contracts, data model, quickstart)
- **App Structure Tasks**: Extend existing Next.js API app (apps/api) + extend @yuzu/core with CRM domain + extend @yuzu/database
- **Database Tasks**: Prisma schema, migrations, seed data from comprehensive data-model.md (includes hybrid activity system)
- **Contract Test Tasks**: Each API endpoint → failing test [P]
- **Entity Model Tasks**: Contact, Lead, Opportunity, Activity, ScoringProfile models [P]
- **Service Implementation Tasks**: LeadLifecycleService, ProgressionRules, ScoringEngine
- **API Routes Tasks**: Next.js API route handlers for all endpoints
- **CLI Tasks**: Command handlers for all cli-spec.md operations
- **Integration Test Tasks**: Complete quickstart.md scenarios as tests

**Ordering Strategy**:
- **Phase 1**: Package setup, database schema, contract tests (all failing)
- **Phase 2**: Entity models and validation (make tests pass)
- **Phase 3**: Core services and business logic (make tests pass)
- **Phase 4**: CLI interfaces and Next.js API routes (make tests pass)
- **Phase 5**: Integration tests and quickstart validation
- Mark [P] for parallel execution within phases

**Constitutional Compliance Tasks**:
- TDD enforcement: All tests written before implementation
- CLI interface: Complete text-based functionality via @yuzu/core/bin/yuzu-crm
- Library-first: CRM functionality in @yuzu/core (library before API wrapper)
- No new packages: Extend existing @yuzu/core and @yuzu/database only
- Multi-tenancy: Tenant isolation in all database operations
- Performance: Sub-200ms API response validation

**Estimated Output**: 35-40 numbered, ordered tasks in tasks.md

**Key Dependencies**:
1. Prisma schema → Entity models
2. Entity models → Service layer
3. Service layer → CLI/Next.js API routes
4. All components → Integration tests

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |


## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented (none required)

---
*Based on Constitution v1.2.0 - See `.specify/memory/constitution.md`*
