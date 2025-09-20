# Yuzu Development Context

**Last Updated**: 2025-09-20
**Active Feature**: CRM Foundation System (001-build-a-crm)

## Project Overview

Yuzu is an AI-driven sales funnel platform implementing lead lifecycle management with automatic contact→lead→opportunity progression using BANT qualification scoring.

## Current Feature: CRM Foundation System

### Architecture
- **Language**: TypeScript 5.2.2 + Node.js 18+
- **Database**: PostgreSQL with Drizzle ORM
- **API**: Express.js REST API
- **Testing**: Jest with real database integration
- **Structure**: Monorepo packages following library-first principles

### Packages
```
packages/
├── database/              # Extend with CRM schema
├── crm-core/              # NEW: @yuzu/crm-core library + CLI
├── crm-api/               # NEW: @yuzu/crm-api Express service
└── lead-enrichment/       # NEW: @yuzu/lead-enrichment placeholder
```

### Key Entities
- **Contact**: Basic information + discovery source + scoring
- **Lead**: Qualified contact + BANT scores + progression history
- **Opportunity**: Sales-qualified lead + deal tracking
- **Activity**: All interactions + events (audit trail)
- **ScoringProfile**: Configurable business model criteria

### Constitutional Requirements
- **Library-First**: All features as standalone libraries with CLI
- **Test-First**: TDD mandatory, real database integration tests
- **Privacy**: GDPR compliance, encryption, audit trails
- **Performance**: <200ms API, <500ms AI inference
- **Simplicity**: Max 3 packages, YAGNI principles

### Current Implementation Status
- [x] Specification complete
- [x] Technical plan complete
- [x] Data model designed
- [x] API contracts defined
- [x] CLI interfaces specified
- [x] Quickstart scenarios documented
- [ ] Package structure created
- [ ] Database schema implemented
- [ ] Core library developed
- [ ] API service built
- [ ] Tests implemented

### Next Steps
Ready for `/tasks` command to generate implementation tasks.

## Recent Changes
- 2025-09-20: Created CRM foundation specification and technical plan
- 2025-09-20: Defined complete data model with 7 core entities
- 2025-09-20: Specified REST API with full OpenAPI schema
- 2025-09-20: Designed CLI interfaces for constitutional compliance

## Technical Constraints
- Maximum 3 new packages (constitutional limit)
- All libraries must expose CLI interfaces
- Real database required for integration tests
- Multi-tenant data isolation mandatory
- Audit trails for all progression events