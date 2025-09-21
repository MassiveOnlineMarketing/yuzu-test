## 🎯 Monorepo Architecture Overview

### **Repository Structure**

```
yuzu/
├── apps/                          # Applications
│   ├── dashboard/                 # Next.js web application
│   ├── website/                   # Next.js website
│   ├── api/                       # Next.js app met alleen api endpoints
├── packages/                      # Shared packages
│   ├── core/                      # Core business logic
│   ├── ui/                        # UI components library
│   ├── database/                  # Database schemas & migrations
│   ├── api-client/                # API client library
│   ├── types/                     # Shared TypeScript types
│   ├── utils/                     # Utility functions
│   ├── config/                    # Configuration packages
│   └── testing/                   # Testing utilities
├── services/                      # Microservices
│   ├── lead-discovery/            # Lead discovery service
│   ├── lead-enrichment/           # Lead enrichment service
│   ├── email-marketing/           # Email marketing service
│   ├── conversation-ai/           # AI conversation service
│   ├── analytics/                 # Analytics service
│   ├── crm-integration/           # CRM integration service
│   ├── appointment/               # Appointment scheduling
│   ├── monitoring/                # System monitoring
│   ├── queues/                    # Queue management
│   └── worker-ai/                 # AI worker processes
├── integrations/                  # External integrations
│   ├── apollo/                    # Apollo.io integration
│   ├── clearbit/                  # Clearbit integration
│   ├── salesforce/                # Salesforce CRM
│   ├── hubspot/                   # HubSpot CRM
│   ├── gmail/                     # Gmail integration
│   └── calendar/                  # Calendar integrations
├── python-services/               # 🐍 NEW: Python ML Services
│   ├── ml-lead-scoring/           # Lead scoring ML service
│   ├── ml-conversation-analysis/  # Conversation analysis service
│   ├── ml-model-training/         # Model training pipeline
│   ├── lead-discovery-scrapers/   # Python web scrapers
│   ├── data-enrichment/           # Data enrichment services
│   ├── nlp-processing/            # NLP text processing
│   ├── analytics-engine/          # Advanced analytics
│   └── shared/                    # Shared Python utilities
├── infrastructure/                # Infrastructure as code
│   ├── docker/                    # Docker configurations
│   └── monitoring/                # Monitoring configs
├── tools/                         # Development tools
│   ├── eslint-config/             # ESLint configuration
│   ├── typescript-config/         # TypeScript configs
│   ├── pritier-config/            # Pritier configs
│   ├── build-tools/               # Custom build tools
│   └── scripts/                   # Utility scripts
├── docs/                          # Legacy documentation
├── .github/                       # GitHub workflows
├── package.json                   # Root package.json
├── pnpm-workspace.yaml           # PNPM workspace config
├── turbo.json                     # Turborepo configuration
├── tsconfig.json                  # Root TypeScript config
└── README.md                      # Project README
```