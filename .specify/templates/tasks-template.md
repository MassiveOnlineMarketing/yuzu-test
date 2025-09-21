# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Yuzu Monorepo**: Constitutional compliance (max 3 packages per feature implementation)
- **Domain Extension**: `packages/core/src/{domain}/` for new features  
- **App Integration**: `apps/{app-name}/src/app/api/` for Next.js API routes
- **Testing**: `packages/core/tests/{domain}/` for domain tests, `apps/{app-name}/tests/` for app tests
- **Database**: `packages/database/prisma/` for schema changes

## Phase 3.1: Setup
- [ ] T001 Extend packages/core/src/ with new {domain} folder structure
- [ ] T002 Update packages/database/prisma/schema.prisma with new entities
- [ ] T003 [P] Configure domain-specific linting in packages/core/src/{domain}/

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T004 [P] Contract test POST /api/v1/{entity} in apps/{app}/tests/contract/test_{entity}_post.ts
- [ ] T005 [P] Contract test GET /api/v1/{entity}/{id} in apps/{app}/tests/contract/test_{entity}_get.ts
- [ ] T006 [P] Integration test {domain} flow in packages/core/tests/{domain}/integration/test_{domain}_flow.ts
- [ ] T007 [P] CLI interface test in packages/core/tests/{domain}/cli/test_{domain}_cli.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T008 [P] {Entity} model in packages/core/src/{domain}/models/{entity}.ts
- [ ] T009 [P] {Domain}Service in packages/core/src/{domain}/services/{domain}-service.ts
- [ ] T010 [P] CLI commands in packages/core/src/{domain}/cli/{domain}-commands.ts
- [ ] T011 Next.js API route POST /api/v1/{entity} in apps/{app}/src/app/api/v1/{entity}/route.ts
- [ ] T012 Next.js API route GET /api/v1/{entity}/[id] in apps/{app}/src/app/api/v1/{entity}/[id]/route.ts
- [ ] T013 Zod validation schemas in packages/core/src/{domain}/types/{entity}-schema.ts
- [ ] T014 Error handling and logging in packages/core/src/{domain}/lib/error-handling.ts

## Phase 3.4: Integration
- [ ] T015 Connect {Domain}Service to Prisma database client
- [ ] T016 Multi-tenant middleware in apps/{app}/src/middleware.ts
- [ ] T017 Request/response logging middleware
- [ ] T018 CORS and security headers for API routes

## Phase 3.5: Polish
- [ ] T019 [P] Unit tests for domain models in packages/core/tests/{domain}/unit/test_{entity}-model.ts
- [ ] T020 Performance tests (API <200ms, service <100ms)
- [ ] T021 [P] Update README.md and domain documentation
- [ ] T022 Remove code duplication and optimize imports
- [ ] T023 Run quickstart.md validation scenarios

## Dependencies
- Tests (T004-T007) before implementation (T008-T014)
- T008 (models) blocks T009 (services), T015 (database integration)
- T002 (schema) blocks T008 (models), T015 (database)
- T016 (middleware) blocks T018 (security)
- Implementation (T008-T018) before polish (T019-T023)

## Parallel Example
```
# Launch T004-T007 together (all different test files):
Task: "Contract test POST /api/v1/{entity} in apps/{app}/tests/contract/test_{entity}_post.ts"
Task: "Contract test GET /api/v1/{entity}/{id} in apps/{app}/tests/contract/test_{entity}_get.ts"
Task: "Integration test {domain} flow in packages/core/tests/{domain}/integration/test_{domain}_flow.ts"
Task: "CLI interface test in packages/core/tests/{domain}/cli/test_{domain}_cli.ts"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Avoid: vague tasks, same file conflicts

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - Each contract file → contract test task [P]
   - Each endpoint → implementation task
   
2. **From Data Model**:
   - Each entity → model creation task [P]
   - Relationships → service layer tasks
   
3. **From User Stories**:
   - Each story → integration test [P]
   - Quickstart scenarios → validation tasks

4. **Ordering**:
   - Setup → Tests → Models → Services → Endpoints → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [ ] All contracts have corresponding tests
- [ ] All entities have model tasks
- [ ] All tests come before implementation
- [ ] Parallel tasks truly independent
- [ ] Each task specifies exact file path
- [ ] No task modifies same file as another [P] task