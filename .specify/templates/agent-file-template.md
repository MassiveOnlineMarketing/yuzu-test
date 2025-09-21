# Yuzu Development Guidelines

Auto-generated from all feature plans. Last updated: [DATE]

## Yuzu Platform Overview
AI-driven sales funnel platform with CRM, email marketing, and multi-channel conversation capabilities.

## Active Technologies
[EXTRACTED FROM ALL PLAN.MD FILES]
- TypeScript 5.2.2+ with Node.js 18+
- Next.js 15+ with React 19+
- Prisma ORM with PostgreSQL
- Tailwind CSS 4.0+
- Vercel AI SDK 5.0+

## Constitutional Architecture
```
# Yuzu Constitutional Monorepo (≤3 packages)
apps/
├── api/                     # Next.js API routes (thin wrappers)
├── dashboard/               # Admin dashboard
└── website/                 # Public website

packages/
├── core/                    # @yuzu/core - Domain business logic
│   └── src/
│       ├── crm/            # CRM lead lifecycle domain
│       ├── campaigns/      # Email marketing domain (future)
│       ├── ai-agents/      # AI conversation domain (future)
│       └── lib/            # Cross-domain utilities
├── database/               # @yuzu/database - Schemas & client
└── ui/                     # @yuzu/ui - Shared components
```

## Domain Commands (via @yuzu/core CLI)
```bash
# CRM Commands
yuzu crm contacts list
yuzu crm leads progress --status=qualified
yuzu crm opportunities score --threshold=75

# Email Marketing Commands (future)
yuzu campaigns create --template=lead-nurture
yuzu campaigns schedule --delay=2d

# AI Agent Commands (future)  
yuzu agents deploy --channel=whatsapp
yuzu agents analyze --conversation-id=12345
```

## Code Patterns
- **Library-First**: All business logic in packages/core/src/{domain}/
- **API Thin Wrappers**: Next.js routes delegate to @yuzu/core services
- **Multi-Tenancy**: Strict tenant isolation in all database operations
- **CLI Interface**: Every domain feature exposed via yuzu CLI
- **Constitutional Compliance**: Always ≤3 packages, domain growth within packages/core

## Recent Changes
[LAST 3 FEATURES AND WHAT THEY ADDED]

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->