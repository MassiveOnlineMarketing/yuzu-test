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

# Yuzu Constitution

## Core Principles

### I. AI-First Development
Every feature MUST integrate intelligent automation as its foundation. Manual processes are deprecated unless justified by compliance, legal, or technical constraints. AI capabilities include: conversation agents, lead qualification, sentiment analysis, predictive scoring, and automated decision-making. All AI systems MUST be transparent, auditable, and include human oversight mechanisms.

**Rationale**: Yuzu competes through intelligent automation that scales beyond manual capacity while maintaining authenticity in customer relationships.

### II. Ethical Lead Management
Lead data handling MUST respect consent, transparency, and value exchange. No deceptive practices in lead acquisition. All AI-driven communications MUST identify as automated when legally required. Lead scoring algorithms MUST be bias-free and regularly audited. Prospect opt-out requests MUST be honored immediately and across all channels.

**Rationale**: Sustainable growth requires trust and ethical practices that enhance rather than exploit customer relationships.

### III. User Privacy Protection (NON-NEGOTIABLE)
All personal data MUST be encrypted at rest and in transit. Implement privacy-by-design principles in all features. GDPR, CCPA, and applicable privacy laws MUST be fully complied with. Data retention policies MUST be clearly defined and automatically enforced. User consent MUST be granular and easily revocable.

**Rationale**: Privacy violations risk business existence and customer trust. Non-negotiable means immediate development halt if violated.

### IV. Scalable SaaS Architecture
All services MUST be horizontally scalable and stateless where possible. Database design MUST support multi-tenancy with strict data isolation. API design MUST follow RESTful principles with versioning strategy. Infrastructure MUST support auto-scaling based on demand. All external integrations MUST be resilient to failures with circuit breaker patterns.

**Rationale**: SaaS success requires elastic scaling to handle varying customer loads without manual intervention.

### V. Performance Optimization
Response times MUST be under 200ms for API endpoints and under 2 seconds for UI interactions. Database queries MUST be optimized with proper indexing and query analysis. AI model inference MUST complete within 500ms for real-time conversation features. All performance metrics MUST be continuously monitored with alerting thresholds.

**Rationale**: Performance directly impacts user experience and competitive advantage in real-time conversation scenarios.

### VI. Library-First Architecture
All features MUST begin as standalone libraries before application integration. No feature shall be implemented directly within application code without first being abstracted into a reusable library component. Libraries MUST be self-contained, independently testable, and have clear purpose definitions. Organizational-only libraries without clear functional purpose are prohibited.

**Rationale**: Ensures modular, reusable code architecture that supports both current implementation and future platform extensions.

### VII. CLI Interface Requirements
Every library MUST expose functionality via command-line interface following text in/out protocol: stdin/arguments → stdout, errors → stderr. All CLI interfaces MUST support both JSON and human-readable formats. This ensures observability, testability, and integration capabilities across all system components.

**Rationale**: CLI interfaces provide universal testability and debugging capabilities essential for complex AI-driven systems.

### VIII. Test-First Development (NON-NEGOTIABLE)
TDD is mandatory with strict enforcement: Tests MUST be written before implementation, user-approved, and confirmed to FAIL before any implementation begins. Red-Green-Refactor cycle is strictly enforced. No exceptions allowed - this is fundamental to system reliability.

**Rationale**: AI systems require rigorous testing to ensure reliable qualification, scoring, and customer interactions.

### IX. Architectural Simplicity
Start simple with YAGNI (You Aren't Gonna Need It) principles. Maximum 3 services/projects for initial implementation. Additional complexity requires documented justification in implementation plans. Avoid premature optimization and speculative features. Use framework features directly rather than creating unnecessary abstractions.

**Rationale**: Complex AI-driven systems are inherently complex - infrastructure must remain simple to maintain focus on business logic.

## Data Governance

All customer data MUST be classified as: Public, Internal, Confidential, or Restricted. Data access controls MUST follow least-privilege principles with role-based permissions. Data anonymization MUST be implemented for analytics and testing environments. Regular data audits MUST verify compliance with retention and deletion policies. Cross-border data transfers MUST comply with applicable data sovereignty laws.

Data quality standards include: real-time validation, duplicate detection, enrichment accuracy metrics, and source attribution. All data integrations MUST include error handling, retry logic, and data integrity checks.

## Integration-First Testing Standards

Focus areas requiring integration tests: lead lifecycle progression, AI conversation handoffs, multi-channel communication, campaign-to-conversation transitions, CRM synchronization. Prefer real databases over mocks, actual service instances over stubs. Contract tests are mandatory before implementation.

Integration testing MUST validate complete workflows: email campaign → response detection → AI handover → lead qualification → CRM updates. All external service integrations MUST include failure scenarios and recovery procedures.

## API Design Standards

All APIs MUST follow RESTful design principles with consistent resource naming. API versioning MUST use header-based versioning strategy. Rate limiting MUST be implemented to prevent abuse. Authentication MUST use OAuth 2.0 or equivalent secure protocols. API documentation MUST be auto-generated and include interactive examples.

Response formats MUST be consistent with standardized error codes and messages. Pagination MUST be implemented for collection endpoints. Caching strategies MUST be implemented for frequently accessed data. API monitoring MUST track usage patterns, error rates, and performance metrics.

## Multi-Channel Communication

All customer communication channels MUST maintain consistent messaging and branding. Channel selection MUST be based on customer preference and message context. Message delivery MUST include failure handling and retry mechanisms. Conversation context MUST be preserved across channel switches.

Unipile integration MUST handle bidirectional communication for: WhatsApp, LinkedIn, Instagram, Twitter, and Facebook. Message routing MUST be intelligent based on channel availability and customer response patterns. All channels MUST support rich media and interactive elements where technically possible.

## Conversation Quality Assurance

AI conversation quality MUST be monitored through: response relevance scoring, conversation completion rates, customer satisfaction metrics, and successful outcome tracking. Human oversight MUST review conversation logs for quality and compliance. Training data MUST be continuously updated based on successful interactions.

Conversation escalation MUST occur when: AI confidence drops below thresholds, customer explicitly requests human help, conversation context becomes too complex, or compliance issues are detected. All escalations MUST preserve full conversation context for seamless handoffs.

## Lead Qualification Standards

All lead scoring algorithms MUST be configurable by business model and target market. BANT (Budget, Authority, Need, Timeline) qualification MUST be consistently applied across all conversation channels. Lead progression rules MUST be transparent and auditable with clear scoring criteria. False positive and false negative rates MUST be tracked and optimized continuously.

Lead scoring profiles MUST support multiple business models: enterprise-focused, startup-focused, healthcare-compliant, and developer-tools-specific. Each profile MUST include customizable weights for company size, funding stage, industry, technology stack, and geographic preferences.

## Campaign Management Ethics

Email campaign sequences MUST include clear unsubscribe mechanisms in every message. Campaign personalization MUST be accurate and not deceptive. AI handover from campaigns to conversations MUST maintain context and respect customer intent. Campaign performance metrics MUST include ethical compliance indicators alongside conversion metrics.

Multi-channel campaign orchestration MUST respect customer channel preferences and avoid overwhelming prospects. Campaign attribution MUST be transparent and support accurate ROI measurement without invasive tracking practices.

## Machine Learning Governance

ML models MUST be trained on diverse and representative data to avoid bias. Model predictions MUST be interpretable and auditable by human operators. Continuous learning MUST include feedback loops to identify and correct prediction errors. ML model performance MUST be monitored for drift and retrained as needed.

Multi-level ML architecture MUST support: system-wide patterns, company-specific models, and real-time conversation analysis. ML predictions MUST never fully replace human judgment for high-stakes decisions like opportunity creation or customer communication.

## Governance

Constitution supersedes all other development practices and guidelines. All feature development MUST verify compliance with constitutional principles during planning, development, and review phases. Breaking changes to core principles require formal amendment process with stakeholder approval and migration planning.

Code reviews MUST include constitutional compliance checks. Architecture decisions MUST document how they align with scalable SaaS principles. AI implementations MUST include ethical impact assessments. Performance requirements MUST be verified through automated testing.

**Version**: 1.2.0 | **Ratified**: 2025-09-20 | **Last Amended**: 2025-09-20