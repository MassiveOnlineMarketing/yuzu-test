# Research: CRM Foundation System

**Phase 0 Research Output** | **Date**: 2025-09-20

## Technology Stack Research

### TypeScript + Node.js + Prisma ORM
**Decision**: Use TypeScript 5.2.2 with Node.js 18+ and Prisma ORM for database operations
**Rationale**:
- TypeScript provides type safety essential for CRM data integrity
- Node.js 18+ offers stable performance and LTS support
- Prisma ORM already established in monorepo, provides type-safe database operations
- Strong ecosystem for enterprise applications

**Alternatives considered**:
- Prisma ORM: Rejected due to existing Prisma investment in monorepo
- Python + FastAPI: Rejected due to team TypeScript expertise and monorepo consistency

### Express.js for API Layer
**Decision**: Use Express.js for REST API implementation
**Rationale**:
- Mature, battle-tested framework for Node.js APIs
- Excellent middleware ecosystem for authentication, validation, logging
- Integrates well with TypeScript and existing monorepo tooling
- Performance meets constitutional <200ms response time requirements

**Alternatives considered**:
- Fastify: Considered for performance but Express.js ecosystem advantages outweigh marginal speed gains
- NestJS: Rejected due to constitutional simplicity requirements (avoid unnecessary abstractions)

### Lead Scoring Algorithms
**Decision**: Implement configurable BANT scoring with business model profiles
**Rationale**:
- BANT (Budget, Authority, Need, Timeline) industry standard for B2B qualification
- Configurable profiles support multiple business models (enterprise/startup/healthcare/developer-tools)
- Scoring thresholds: 60+ points (contact→lead), 75+ points (lead→opportunity)
- Transparent, auditable algorithms for constitutional compliance

**Alternatives considered**:
- ML-based scoring: Deferred to future iteration due to complexity and data requirements
- Simple rule-based: Too limited for business model flexibility requirements

### Database Schema Design
**Decision**: Extend existing PostgreSQL schema with CRM-specific tables
**Rationale**:
- PostgreSQL already established in monorepo with excellent TypeScript/Prisma support
- ACID compliance essential for financial and audit trail requirements
- Strong indexing and query optimization capabilities
- Multi-tenancy support built-in

**Key Tables**:
- contacts: Basic contact information and discovery source
- leads: Qualified contacts with BANT scoring data
- opportunities: Sales-qualified leads with deal tracking
- activities: All interactions and events (audit trail)
- scoring_profiles: Configurable business model criteria
- company_enrichment: Enhanced company data

### Testing Strategy
**Decision**: Jest with real PostgreSQL database for integration tests
**Rationale**:
- Constitutional requirement for integration-first testing
- Jest provides excellent TypeScript support and existing monorepo integration
- Real database testing ensures production compatibility
- Contract tests mandatory before implementation

**Test Categories**:
- Contract tests: API endpoint schemas and responses
- Integration tests: Complete lead lifecycle workflows
- Unit tests: Individual business logic components
- End-to-end tests: Full contact→opportunity progression

### CLI Interface Design
**Decision**: Implement CLI commands for each library following text in/out protocol
**Rationale**:
- Constitutional requirement for all libraries
- Enables debugging, testing, and operational visibility
- JSON and human-readable output formats
- Standard Unix-style stdin/stdout/stderr protocols

**CLI Commands**:
- `crm-core score <contact-data>`: Calculate lead scores
- `crm-core progress <lead-id>`: Execute progression rules
- `crm-core validate <entity>`: Validate data integrity
- `lead-enrichment enrich <company>`: Enrich company data (placeholder)

### Performance Requirements
**Decision**: Target <200ms API response times with monitoring
**Rationale**:
- Constitutional requirement for performance optimization
- Database indexing on frequently queried fields
- Connection pooling and query optimization
- Real-time lead scoring updates with event-driven architecture

**Monitoring**:
- Response time tracking for all API endpoints
- Database query performance analysis
- Lead scoring algorithm execution time
- Memory usage and CPU utilization

### Privacy and Security
**Decision**: Implement privacy-by-design with encryption and consent management
**Rationale**:
- Constitutional NON-NEGOTIABLE privacy protection
- GDPR/CCPA compliance requirements
- Data encryption at rest and in transit
- Granular consent tracking and management

**Implementation**:
- Field-level encryption for sensitive data
- Audit trails for all data access and modifications
- Data retention policies with automatic enforcement
- Consent withdrawal mechanisms

## Integration Points

### Email Campaign Integration
**Decision**: Design integration points for future email campaign systems
**Rationale**:
- CRM serves as data foundation for campaign targeting
- Lead scoring updates trigger campaign qualification
- Activity logging captures email engagement data

**Integration Design**:
- Event-driven architecture for real-time updates
- Webhook endpoints for campaign system callbacks
- Shared data models for contact and lead information

### AI Conversation Integration
**Decision**: Prepare conversation context preservation interfaces
**Rationale**:
- AI conversation data influences lead scoring and progression
- Conversation context must be preserved throughout lifecycle
- BANT qualification extraction from conversation analysis

**Integration Design**:
- Conversation activity logging in activities table
- Context preservation with structured metadata
- Real-time scoring updates from conversation events

## Package Dependencies

### @yuzu/crm-core Dependencies
- @yuzu/database: Database schema and connections
- @yuzu/types: Shared TypeScript types
- zod: Runtime validation
- commander: CLI interface
- winston: Structured logging

### @yuzu/crm-api Dependencies
- @yuzu/crm-core: Core business logic
- express: Web framework
- helmet: Security middleware
- cors: Cross-origin resource sharing
- express-rate-limit: Rate limiting

### Development Dependencies
- jest: Testing framework
- supertest: HTTP assertion testing
- @types/node: TypeScript definitions
- ts-node: TypeScript execution
- eslint: Code linting
- prettier: Code formatting

## Constitutional Compliance

### Library-First Architecture
✅ All features implemented as standalone libraries before application integration
✅ @yuzu/crm-core provides reusable business logic
✅ Clear separation between library and API service

### CLI Interface Requirements
✅ Text in/out protocol implementation
✅ JSON and human-readable output formats
✅ stdin/arguments → stdout, errors → stderr

### Test-First Development
✅ TDD enforced: tests written before implementation
✅ Contract tests validate API schemas
✅ Integration tests use real database
✅ Red-Green-Refactor cycle mandatory

### Architectural Simplicity
✅ Maximum 3 packages: crm-core, crm-api, lead-enrichment
✅ Database package extension (not new package)
✅ YAGNI principles applied
✅ Framework features used directly

## Research Complete
All technology choices researched and documented with rationale. No NEEDS CLARIFICATION items remain. Ready for Phase 1 design and contracts.