# 📦 Yuzu Package Structure

**Version:** 2.0  
**Last Updated:** September 2024

---

## 📋 Table of Contents

- [🏗️ Complete Package Structure](#️-complete-package-structure)
- [📦 Package Details](#-package-details)
- [🔗 Dependencies](#-dependencies)
- [⚙️ Worker Consolidation](#️-worker-consolidation)
- [📁 File Organization](#-file-organization)

---

## 🏗️ Complete Package Structure

```
yuzu/
├── apps/
│   ├── api/                     # 🌐 Next.js API & Dashboard
│   └── web/                     # 🖥️ Customer-facing website
├── packages/
│   ├── core/                    # 🎯 Core types, interfaces, abstractions
│   │   ├── src/
│   │   │   ├── types/
│   │   │   ├── interfaces/
│   │   │   ├── enums/
│   │   │   └── constants/
│   │   └── package.json
│   │
│   ├── database/                # 💾 Database schemas, models, migrations
│   │   ├── prisma/
│   │   ├── src/
│   │   │   ├── models/
│   │   │   ├── repositories/
│   │   │   ├── migrations/
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── context/                 # 📊 Context management & analysis
│   │   ├── src/
│   │   │   ├── managers/
│   │   │   ├── stores/
│   │   │   ├── analyzers/
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── conversation/            # 💬 Conversation orchestration & flow
│   │   ├── src/
│   │   │   ├── orchestrators/
│   │   │   ├── handlers/
│   │   │   ├── flows/
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── agents/                  # 🤖 Multi-agent system & orchestration
│   │   ├── src/
│   │   │   ├── base/            # BaseAgent, SpecializedAgent classes
│   │   │   ├── registry/        # AgentRegistry, agent management
│   │   │   ├── orchestration/   # AgentRouter, HandoffManager
│   │   │   ├── detection/       # UseCaseDetector, routing logic
│   │   │   ├── healthcare/      # HealthcareAppointmentAgent
│   │   │   ├── ecommerce/       # EcommerceSalesAgent, ProductSalesAgent
│   │   │   ├── saas/            # SaaSConversionAgent, DemoSchedulingAgent
│   │   │   ├── local-services/  # LocalServiceSalesAgent
│   │   │   ├── financial/       # FinancialConsultationAgent
│   │   │   ├── professional/    # ProfessionalConsultationAgent
│   │   │   ├── spin/            # SpinSalesAgent (legacy compatibility)
│   │   │   ├── persona/         # PersonaAgents for testing (10 personas)
│   │   │   ├── legacy/          # LegacyCompatibilityLayer
│   │   │   └── types/           # Agent interfaces, specialized types
│   │   └── package.json
│   │
│   ├── analysis/                # 🔍 Message analysis & intelligence
│   │   ├── src/
│   │   │   ├── services/
│   │   │   ├── processors/
│   │   │   ├── schemas/
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── tools/                   # 🛠️ AI SDK compatible agent tools
│   │   ├── src/
│   │   │   ├── calendar/
│   │   │   │   ├── check-availability.ts    # AI SDK tool
│   │   │   │   ├── book-appointment.ts      # AI SDK tool
│   │   │   │   └── index.ts
│   │   │   ├── email/
│   │   │   │   ├── send-email.ts           # AI SDK tool
│   │   │   │   ├── template-engine.ts      # Template management
│   │   │   │   └── index.ts
│   │   │   ├── crm/
│   │   │   │   ├── qualify-lead.ts         # AI SDK tool
│   │   │   │   ├── update-lead.ts          # AI SDK tool
│   │   │   │   └── index.ts
│   │   │   ├── registry/
│   │   │   │   ├── ToolRegistry.ts         # AI SDK tool registry
│   │   │   │   └── index.ts
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── channels/                # 📱 Channel adapters
│   │   ├── src/
│   │   │   ├── whatsapp/
│   │   │   ├── linkedin/
│   │   │   ├── email/
│   │   │   ├── instagram/
│   │   │   ├── adapters/
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── messaging/               # 📤 Message formatting & delivery
│   │   ├── src/
│   │   │   ├── formatters/
│   │   │   ├── senders/
│   │   │   ├── templates/
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── testing/                 # 🧪 Testing framework & personas
│   │   ├── src/
│   │   │   ├── personas/
│   │   │   ├── runners/
│   │   │   ├── analyzers/
│   │   │   ├── scenarios/
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── queues/                  # 📋 Queue management
│   │   ├── src/
│   │   │   ├── queues/
│   │   │   ├── jobs/
│   │   │   ├── processors/
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── workers/                 # ⚙️ Background processing
│   │   ├── src/
│   │   │   ├── processing/
│   │   │   ├── communication/
│   │   │   ├── testing/
│   │   │   └── types/
│   │   └── package.json
│   │
│   ├── integrations/            # 🔗 External service integrations
│   │   ├── src/
│   │   │   ├── unipile/
│   │   │   ├── google/
│   │   │   ├── openai/
│   │   │   ├── enrichment/
│   │   │   └── types/
│   │   └── package.json
│   │
│   └── monitoring/              # 📈 Analytics & performance
│       ├── src/
│       │   ├── metrics/
│       │   ├── analytics/
│       │   ├── logging/
│       │   └── types/
│       └── package.json
└── tools/                       # 🛠️ Development & build tools
    ├── eslint-config/
    ├── typescript-config/
    └── build-tools/
```

---

## 📦 Package Details

### **🎯 @repo/core**
**Purpose:** Fundamental types, interfaces, and abstractions used across all packages  
**Dependencies:** None (zero dependencies)  
**Exports:**
- Core interfaces (IAgent, IContextManager, etc.)
- Base types (LeadContext, BusinessContext, etc.)
- Enums (ChannelType, SpinPhase, etc.)
- Constants (configuration values, defaults)

### **💾 @repo/database**
**Purpose:** Database schemas, models, repositories, and migrations  
**Dependencies:** `@repo/core`  
**Key Features:**
- Prisma schemas and generated types
- Repository pattern implementations
- Database migration management
- Type-safe database operations

### **📊 @repo/context**
**Purpose:** Context management and conversation state  
**Dependencies:** `@repo/core`, `@repo/database`  
**Responsibilities:**
- Context creation and persistence
- Context analysis and scoring
- Context updates and versioning
- Context retrieval optimization

### **💬 @repo/conversation**
**Purpose:** Orchestration of conversation flows  
**Dependencies:** `@repo/core`, `@repo/context`, `@repo/analysis`  
**Key Features:**
- Message processing orchestration
- Flow control and state management
- Response coordination
- Error handling and recovery

### **🤖 @repo/agents**
**Purpose:** Multi-agent system with specialized AI agents and orchestration
**Dependencies:** `@repo/core`, `@repo/conversation`
**Implementations:**
- **Specialized Agents:** Healthcare, E-commerce, SaaS, Local Services, Financial, Professional
- **Orchestration:** AgentRouter, HandoffManager, UseCaseDetector
- **Testing:** PersonaAgents (10 business personas for validation)
- **Legacy:** SpinAgent (backwards compatibility)
- **Base Classes:** BaseAgent, SpecializedAgent (shared functionality)
- **Registry:** AgentRegistry (agent management and performance tracking)

### **🔍 @repo/analysis**
**Purpose:** Message analysis and intelligence extraction  
**Dependencies:** `@repo/core`, `@repo/integrations`  
**Capabilities:**
- Pain point detection
- Objection identification
- Lead data extraction
- Sentiment analysis
- Intent classification

### **🛠️ @repo/tools** - AI SDK Compatible Business Tools
**Purpose:** AI SDK compatible tools with Zod schemas for 99% tool call accuracy
**Dependencies:** `@repo/core`, `@repo/integrations`

**Key Features:**
- **AI SDK Compatible**: All tools use `tool()` helper with Zod schemas
- **Claude Code Best Practices**: Detailed descriptions, when to use/not use
- **Type Safety**: Full TypeScript inference with Zod validation
- **Separation**: One tool per function (not grouped in classes)

**Tool Examples:**
- `checkAvailabilityTool`, `bookAppointmentTool` - Calendar operations
- `sendEmailTool`, `templateEngineTool` - Email automation
- `qualifyLeadTool`, `updateLeadTool` - CRM operations
- `generateDocumentTool` - Document creation

### **📱 @repo/channels**
**Purpose:** Business logic adapters that implement IChannelAdapter interface
**Dependencies:** `@repo/core`, `@repo/integrations`
**Responsibilities:**
- Transform Yuzu message requests to provider-specific formats
- Implement channel-specific business rules and formatting
- Handle lead-to-contact mapping and routing logic
- Provide unified interface for all messaging channels

**Channel Adapters:**
- **UnipileAdapter**: WhatsApp, LinkedIn, Instagram, Facebook, Twitter, Telegram
- **EmailAdapter**: SMTP/transactional email providers
- **SmsAdapter**: SMS/text messaging providers

### **📤 @repo/messaging**
**Purpose:** Message formatting and delivery  
**Dependencies:** `@repo/core`, `@repo/integrations`  
**Features:**
- Channel-specific formatting
- Template management
- Delivery orchestration
- Retry mechanisms

### **🧪 @repo/testing**
**Purpose:** Testing framework with business personas  
**Dependencies:** `@repo/core`, `@repo/agents`  
**Components:**
- 10 diverse business personas
- Conversation simulation engine
- Result analysis and reporting
- Performance metrics

---

## 🔗 Dependencies

### **Dependency Graph**
```mermaid
graph TD
    A[core] --> B[database]
    A --> C[context]
    A --> D[conversation]
    A --> E[agents]
    A --> F[analysis]
    A --> G[tools]
    A --> H[channels]
    A --> I[messaging]
    A --> J[testing]
    A --> K[queues]
    A --> L[workers]
    A --> M[integrations]
    A --> N[monitoring]
    
    B --> C
    C --> D
    D --> E
    F --> D
    G --> D
    H --> I
    I --> D
    E --> J
    
    M --> F
    M --> G
    M --> H
    M --> I
```

### **Dependency Rules**
1. **Core has zero dependencies** - keeps it lightweight
2. **Database only depends on core** - clean data layer
3. **Apps can depend on any package** - maximum flexibility
4. **No circular dependencies** - enforced by build tools
5. **Minimal dependencies** - reduces coupling and bundle size

---

## ⚙️ Worker Consolidation

### **From 3 Workers to 2 Workers**

**Previous Structure:**
- `@repo/worker-intake` - Intake processing
- `@repo/worker-enrichment` - Lead enrichment  
- `@repo/worker-ai` - AI conversation processing

**New Structure:**
- `@repo/workers/processing` - Handles intake, enrichment, and analysis
- `@repo/workers/communication` - Handles AI conversations and messaging

### **Why Consolidation?**
1. **Reduced Complexity:** Fewer moving parts to manage
2. **Better Resource Usage:** More efficient memory and CPU utilization
3. **Simplified Deployment:** Fewer services to deploy and monitor
4. **Easier Debugging:** Clearer separation between data processing and communication

### **Worker Responsibilities**

**Processing Worker:**
```typescript
// @repo/workers/src/processing/ProcessingWorker.ts
- Lead enrichment (external API calls)
- Context building and analysis
- Data validation and cleaning
- Database updates and consistency
```

**Communication Worker:**
```typescript
// @repo/workers/src/communication/CommunicationWorker.ts  
- AI conversation processing
- Message formatting and sending
- Channel-specific adaptations
- Response delivery and tracking
```

---

## 📁 File Organization

### **Standard Package Structure**
```
package/
├── src/
│   ├── index.ts                 # Main exports
│   ├── types/                   # Package-specific types
│   ├── [feature-folders]/       # Feature implementations
│   ├── utils/                   # Utility functions
│   └── constants/               # Package constants
├── tests/                       # Unit tests
├── package.json                 # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration  
└── README.md                   # Package documentation
```

### **Import/Export Conventions**
```typescript
// Each package has a clean index.ts export
// @repo/agents/src/index.ts
export { SpinAgent } from './spin/SpinAgent';
export { PersonaAgent } from './persona/PersonaAgent';
export { AgentRegistry } from './registry/AgentRegistry';
export * from './types';

// Usage in other packages
import { SpinAgent, AgentRegistry } from '@repo/agents';
```

---

## 🔗 Related Documentation

### **Architecture Context**
- **[🤖 Multi-Agent Architecture](../additional/08-multi-agent-architecture.md)**: How agents package supports 15+ specialized agents
- **[🤖 Agent Architecture](./03-agent-architecture.md)**: Service implementations in packages
- **[🏗️ Architecture Overview](./00-overview.md)**: Overall package organization rationale

### **Implementation Details**
- **[📈 Migration Strategy](./05-migration-strategy.md)**: Package creation and migration phases
- **[🎯 Core Interfaces](./02-core-interfaces.md)**: Core package interface definitions
- **[🧪 Testing Framework](./04-testing-framework.md)**: Testing package organization

### **Advanced Features**
- **[💬 Message Batching](../additional/06-message-batching.md)**: Message handling across packages
- **[📊 Monitoring Strategy](../additional/07-monitoring-strategy.md)**: Monitoring package implementation

---

## 🎯 Package Structure Summary

*Deze package structuur vormt de basis voor een schaalbare, onderhoudbare Yuzu architectuur. Elke package heeft een duidelijke verantwoordelijkheid en minimale dependencies.*

**Multi-Agent Support**: The updated `@repo/agents` package structure now supports the complete **[Multi-Agent Architecture](../additional/08-multi-agent-architecture.md)** with specialized agents for all 50+ use cases.