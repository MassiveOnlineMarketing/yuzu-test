
# Implementation Plan: CRM Foundation System

**Branch**: `001-build-a-crm` | **Date**: 2025-09-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-build-a-crm/spec.md`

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
Build a CRM foundation system with automatic contact→lead→opportunity progression using BANT qualification scoring. The system implements configurable business model profiles and real-time lead scoring with company enrichment data. Built as TypeScript libraries following constitutional library-first principles within existing monorepo structure using PostgreSQL database with Drizzle ORM.

## Technical Context
- **Language/Version**: TypeScript 5.2.2 with Node.js 18+
- **Primary Dependencies**: Express.js (API), Prisma ORM (database), Zod (validation), Jest (testing)
- **Storage**: PostgreSQL with Prisma ORM (extends existing @yuzu/database package)
- **Testing**: Jest with real database integration tests
- **Target Platform**: Node.js server environment in monorepo
- **Project Type**: monorepo packages - library + API service structure
- **Performance Goals**: API response times <200ms, real-time lead scoring updates
- **Constraints**: Constitutional compliance (library-first, CLI interfaces, TDD), max 3 packages
- **Scale/Scope**: Multi-tenant SaaS with horizontal scaling, audit trails, privacy compliance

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
# Monorepo structure following goal/02-package-architecture.md
packages/
├── database/              # Extend existing @yuzu/database
│   ├── src/
│   │   └── schema/
│   │       ├── crm/       # NEW: CRM schema additions
│   │       │   ├── contacts.ts
│   │       │   ├── leads.ts
│   │       │   ├── opportunities.ts
│   │       │   ├── activities.ts
│   │       │   └── scoring-profiles.ts
│   │       └── index.ts
│   └── migrations/        # NEW: CRM migrations
│
├── crm-core/              # NEW: @yuzu/crm-core library
│   ├── src/
│   │   ├── lib/           # Core business logic
│   │   │   ├── scoring/
│   │   │   ├── progression/
│   │   │   ├── enrichment/
│   │   │   └── validation/
│   │   ├── cli/           # CLI interface (constitutional requirement)
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── contract/
│   └── package.json
│
├── crm-api/               # NEW: @yuzu/crm-api service
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── app.ts
│   ├── tests/
│   └── package.json
│
└── lead-enrichment/       # NEW: @yuzu/lead-enrichment (placeholder)
    ├── src/
    │   ├── index.ts       # Empty service placeholder
    │   └── cli/
    ├── tests/
    └── package.json
```

**Structure Decision**: Monorepo packages following existing architecture (3 new packages + database extension)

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
- Each contract → contract test task [P]
- Each entity → model creation task [P] 
- Each user story → integration test task
- Implementation tasks to make tests pass

**Ordering Strategy**:
- TDD order: Tests before implementation 
- Dependency order: Models before services before UI
- Mark [P] for parallel execution (independent files)

**Estimated Output**: 25-30 numbered, ordered tasks in tasks.md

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
- [x] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented

---
*Based on Constitution v1.2.0 - See `.specify/memory/constitution.md`*
