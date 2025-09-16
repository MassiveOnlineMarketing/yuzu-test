### 🔄 Core Data Flow

```
Lead Magnet Download / Ad Response
        ↓
🏢 API Route (/api/intake/leadmagnet)
        ↓
📊 Business Logic (@repo/services)
        ↓
🔍 Enrichment Queue → Enrichment Worker
        ↓
📥 Intake Queue → Intake Worker
        ↓
🤖 AI Queue → Appointment AI Agent
        ↓
💬 Unipile (WhatsApp/LinkedIn/Email)
        ↓
📅 Calendar Integration & Booking
```



## 🛠️ Technology Stack

### **Frontend & API**
- **Next.js 14** - Full-stack React framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Vercel Deployment** - Serverless hosting

### **Backend & Business Logic**
- **Turbo Monorepo** - Workspace management
- **Prisma ORM** - Database operations
- **PostgreSQL** - Primary database
- **Redis** - Queue management & caching

### **AI & Worker System**
- **Vercel AI SDK** - AI model integration
- **OpenAI GPT-4** - Conversational AI
- **BullMQ** - Background job processing
- **Function Calling** - AI tool execution

### **External Integrations**
- **Unipile** - Multi-channel messaging (WhatsApp, LinkedIn, Email)
- **Google Calendar API** - Appointment scheduling
- **Enrichment APIs** - Lead data enhancement

---

## 📦 Monorepo Package Architecture

### 🏗️ Package Structure

```
appointiplier-simple-monorepo/
├── apps/
│   ├── api/                    # Next.js API & Frontend
│   └── web/                    # Customer-facing website
├── packages/
│   ├── ai-agents/              # AI Logic & Prompts
│   ├── appointment/            # Calendar Integration
│   ├── db/                     # Database Layer (Prisma)
│   ├── integrations/           # External API Clients
│   ├── queues/                 # Centralized Queue Management
│   ├── services/               # Business Logic Layer
│   ├── ui/                     # Shared UI Components
│   ├── unipile/                # Unipile Integration
│   ├── worker-ai/              # AI Conversation Workers
│   ├── worker-enrichment/      # Lead Enrichment Workers
│   └── worker-intake/          # Intake Processing Workers
└── tools/                      # Development & Testing Tools
```



## ⚙️ Worker & Queue System

### 🔄 Background Processing Architecture

```
┌─ Queue Management (@repo/queues) ────────────────┐
│  ├─ Redis Connection (Singleton)                │
│  ├─ Job Enqueuing Functions                     │
│  └─ Queue Configuration                         │
├─ Enrichment Worker (@repo/worker-enrichment) ──┤
│  ├─ Lead data enhancement                       │
│  ├─ External API integration                    │
│  └─ Profile completion                          │
├─ Intake Worker (@repo/worker-intake) ───────────┤
│  ├─ Conversation context building               │
│  ├─ Cross-channel data gathering                │
│  └─ AI context preparation                      │
└─ AI Worker (@repo/worker-ai) ───────────────────┘
   ├─ AI conversation processing
   ├─ Tool execution
   └─ Response generation & sending
```

### 📋 Job Processing Flow

#### **1. Enrichment Processing**
```typescript
// Triggered after lead creation
interface EnrichmentJobData {
  leadId: string;
  companyId: string;
}

// Worker processes:
// 1. External API calls (LinkedIn, company data)
// 2. Profile enhancement
// 3. Status updates
// 4. Trigger intake processing
```

#### **2. Intake Processing**
```typescript
// Triggered after enrichment completion
interface IntakeJobData {
  conversationId: string;
  leadId: string;
  source: string;
}

// Worker processes:
// 1. Gather all lead conversations & messages
// 2. Build comprehensive AI context
// 3. Extract insights & intent
// 4. Save context to database
// 5. Trigger AI processing
```

#### **3. AI Processing**
```typescript
// Triggered after intake completion or new messages
interface AIJobData {
  conversationId: string;
  messageId?: string;
  trigger: 'new_message' | 'intake_complete' | 'manual';
}

// Worker processes:
// 1. Load conversation context
// 2. Generate AI response with tools
// 3. Execute any tool calls
// 4. Send response via Unipile
// 5. Update conversation status
```

---


### 📅 Calendar Integration

```typescript
// Google Calendar integration
interface CalendarIntegration {
  // Availability checking
  async checkAvailability(companyId: string, dateRange: DateRange)
  
  // Appointment creation
  async createAppointment(companyId: string, appointmentData: AppointmentData)
  
  // Appointment management
  async updateAppointment(appointmentId: string, updates: AppointmentUpdates)
  async cancelAppointment(appointmentId: string)
}
```