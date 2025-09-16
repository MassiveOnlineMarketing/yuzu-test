# 📅 Appointiplier Calendar Integration Migration

**Migration Date:** September 2024
**Estimated Duration:** 4-6 hours
**Risk Level:** Medium (requires careful dependency updates)

---

## 📋 Migration Overview

This document outlines the migration of Appointiplier's calendar and appointment functionality into the Yuzu multi-agent architecture. We're integrating two key packages:

- `@packages/appointment/` → `@repo/tools/src/calendar/`
- `@packages/integrations/` → Updated `@repo/integrations/` (merge with existing)

## 🎯 Goals

✅ **Integrate calendar functionality** into Yuzu's tool system
✅ **Enable dual access**: Frontend direct usage + AI agent tool usage
✅ **Enable all agents** to use appointment booking capabilities
✅ **Maintain existing** Google Calendar integration
✅ **Preserve extensibility** for Outlook/Calendly providers
✅ **Align with multi-agent** architecture patterns

## 🔄 **Dual Access Architecture**

### **Access Pattern 1: AI Agent Tools**
```typescript
// AI agents use tools through ToolExecutor
const healthcareAgent = new HealthcareAppointmentAgent();
await healthcareAgent.processMessage("Ik wil een afspraak boeken");
// → Internally uses: toolExecutor.execute('book_appointment', {...})
```

### **Access Pattern 2: Frontend Direct Usage**
```typescript
// Frontend/API directly imports CalendarService
import { CalendarService } from '@repo/calendar';
const booking = await CalendarService.bookAppointment(companyId, eventData, provider);
```

### **Package Structure:**
```
@repo/calendar/          # ← Core service (used by both)
├── CalendarService      # ← Frontend can import directly
├── orchestration.ts     # ← Provider routing
└── adapters/           # ← Google/Outlook/Calendly

@repo/tools/src/calendar/ # ← AI tool wrappers
├── CalendarTools.ts     # ← Tool definitions for agents
└── index.ts            # ← Tool registry integration
```

---

## 🚨 Pre-Migration Checklist

### **Backup & Verification**
- [ ] **Create branch**: `git checkout -b migration/appointiplier-calendar`
- [ ] **Backup existing packages**: Create backup of current `/packages/` directory
- [ ] **Verify Appointiplier packages**: Confirm `/packages/appointment/` and `/packages/integrations/` exist
- [ ] **Check dependencies**: Review existing Yuzu tool system structure

### **Environment Preparation**
- [ ] **Stop all processes**: Stop any running development servers
- [ ] **Install dependencies**: Ensure all existing packages build successfully
- [ ] **Test baseline**: Run existing tests to ensure clean starting state

---

## 🔧 Migration Steps

### **Phase 1: Package Structure Reorganization (1-2 hours)**

#### **Step 1.1: Create New Directory Structure**
```bash
# Create calendar service directories (accessible by both tools AND frontend)
mkdir -p packages/calendar/src
mkdir -p packages/calendar/src/adapters
mkdir -p packages/calendar/src/__tests__

# Create calendar tools directories (for AI agents)
mkdir -p packages/tools/src/calendar

# Verify integrations structure exists
ls packages/integrations/src/
```

#### **Step 1.2: Move Appointment Package Contents**
```bash
# Move appointment package core files to standalone calendar service
cp packages/appointment/src/types.ts packages/calendar/src/
cp packages/appointment/src/orchestration.ts packages/calendar/src/
cp -r packages/appointment/src/adapters/* packages/calendar/src/adapters/
cp -r packages/appointment/__tests__/* packages/calendar/src/__tests__/

# Create calendar service index file
touch packages/calendar/src/index.ts

# Create calendar tool wrapper (for AI agents)
touch packages/tools/src/calendar/index.ts
touch packages/tools/src/calendar/CalendarTools.ts
```

#### **Step 1.3: Merge Integrations Package**
```bash
# Merge calendar integrations (preserve existing integrations)
cp -r packages/integrations/src/google packages/integrations/src/ || echo "Google integration exists"
cp -r packages/integrations/src/outlook packages/integrations/src/ || echo "Outlook integration exists"
cp -r packages/integrations/src/calendly packages/integrations/src/ || echo "Calendly integration exists"

# Preserve existing integrations (don't overwrite unipile, openai, etc.)
ls packages/integrations/src/
```

#### **Step 1.4: Create Package Dependencies**

**Create `packages/calendar/package.json`:**
```json
{
  "name": "@repo/calendar",
  "version": "1.0.0",
  "description": "Calendar and appointment management service",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "dependencies": {
    "@repo/core": "workspace:*",
    "@repo/integrations": "workspace:*",
    "@repo/database": "workspace:*",
    "zod": "^3.22.4"
  },
  "scripts": {
    "build": "tsc",
    "test": "jest"
  }
}
```

**Update `packages/tools/package.json`:**
```json
{
  "name": "@repo/tools",
  "dependencies": {
    "@repo/core": "workspace:*",
    "@repo/calendar": "workspace:*",
    "@repo/integrations": "workspace:*",
    "zod": "^3.22.4"
  }
}
```

### **Phase 2: Code Integration & Refactoring (2-3 hours)**

#### **Step 2.1: Create Calendar Service & Tool Wrappers**

**Create `packages/calendar/src/index.ts` (Main Service - for Frontend & API):**
```typescript
// Export all calendar functionality for direct frontend/API usage
export * from './types';
export * from './orchestration';
export { GoogleAppointmentAdapter } from './adapters/google';
export { OutlookAppointmentAdapter } from './adapters/outlook';
export { CalendlyAppointmentAdapter } from './adapters/calendly';

// Main service class for frontend usage
export class CalendarService {
  static async bookAppointment(companyId: string, eventData: AppointmentEventData, provider: Provider) {
    const adapter = getAppointmentAdapter(provider);
    return await adapter.create(companyId, eventData);
  }

  static async checkAvailability(companyId: string, timeRange: TimeRange, provider: Provider) {
    const adapter = getAppointmentAdapter(provider);
    return await adapter.getAvailability(companyId, timeRange);
  }

  static async cancelAppointment(companyId: string, eventId: string, provider: Provider) {
    const adapter = getAppointmentAdapter(provider);
    return await adapter.delete(companyId, eventId);
  }
}
```

**Create `packages/tools/src/calendar/CalendarTools.ts` (AI Agent Tools):**
```typescript
import { CalendarService } from '@repo/calendar';
import type { Provider, TimeRange, AppointmentEventData } from '@repo/calendar';

// Tool wrappers for AI agents
export const CALENDAR_TOOLS = {
  book_appointment: {
    name: 'book_appointment',
    description: 'Book a calendar appointment',
    // ... parameters schema
    async execute(params: any) {
      return await CalendarService.bookAppointment(
        params.companyId,
        params.eventData,
        params.provider
      );
    }
  },
  // ... other tools
};
```

#### **Step 2.2: Update Import Paths**
**Fix imports in all moved files:**

**In `packages/tools/src/calendar/orchestration.ts`:**
```typescript
// OLD
import { GoogleAppointmentAdapter } from './adapters/google';

// NEW
import { GoogleAppointmentAdapter } from './adapters/google';
import type { Provider, AppointmentEventData } from './types';
```

**In adapter files (`packages/tools/src/calendar/adapters/*.ts`):**
```typescript
// OLD
import * as GoogleCalendar from '@repo/integrations/google/calendar';

// NEW - should remain the same
import * as GoogleCalendar from '@repo/integrations/google/calendar';
import type { AppointmentEventData } from '../types';
```

#### **Step 2.3: Integrate with Tool Registry**
**Update `packages/tools/src/registry/ToolRegistry.ts`:**
```typescript
import { getAppointmentAdapter } from '../calendar/orchestration';
import type { Provider, TimeRange, AppointmentEventData } from '../calendar/types';

// Add calendar tools to registry
export const CALENDAR_TOOLS = {
  book_appointment: {
    name: 'book_appointment',
    description: 'Book a calendar appointment with automatic provider detection',
    parameters: {
      type: 'object',
      properties: {
        companyId: { type: 'string' },
        eventData: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            startTime: { type: 'string', format: 'date-time' },
            endTime: { type: 'string', format: 'date-time' },
            attendees: {
              type: 'array',
              items: { type: 'string', format: 'email' }
            }
          },
          required: ['title', 'startTime', 'endTime']
        },
        provider: { type: 'string', enum: ['google', 'outlook', 'calendly'] }
      },
      required: ['companyId', 'eventData', 'provider']
    },
    async execute({ companyId, eventData, provider }: {
      companyId: string;
      eventData: AppointmentEventData;
      provider: Provider;
    }) {
      const adapter = getAppointmentAdapter(provider);
      return await adapter.create(companyId, eventData);
    }
  },

  check_availability: {
    name: 'check_availability',
    description: 'Check calendar availability for a given time range',
    parameters: {
      type: 'object',
      properties: {
        companyId: { type: 'string' },
        timeRange: {
          type: 'object',
          properties: {
            start: { type: 'string', format: 'date-time' },
            end: { type: 'string', format: 'date-time' }
          },
          required: ['start', 'end']
        },
        provider: { type: 'string', enum: ['google', 'outlook', 'calendly'] }
      },
      required: ['companyId', 'timeRange', 'provider']
    },
    async execute({ companyId, timeRange, provider }: {
      companyId: string;
      timeRange: TimeRange;
      provider: Provider;
    }) {
      const adapter = getAppointmentAdapter(provider);
      return await adapter.getAvailability(companyId, timeRange);
    }
  },

  cancel_appointment: {
    name: 'cancel_appointment',
    description: 'Cancel an existing calendar appointment',
    parameters: {
      type: 'object',
      properties: {
        companyId: { type: 'string' },
        eventId: { type: 'string' },
        provider: { type: 'string', enum: ['google', 'outlook', 'calendly'] }
      },
      required: ['companyId', 'eventId', 'provider']
    },
    async execute({ companyId, eventId, provider }: {
      companyId: string;
      eventId: string;
      provider: Provider;
    }) {
      const adapter = getAppointmentAdapter(provider);
      return await adapter.delete(companyId, eventId);
    }
  }
};

// Update main tool registry
export const ALL_TOOLS = {
  ...EXISTING_TOOLS,
  ...CALENDAR_TOOLS
};
```

#### **Step 2.4: Update Tools Package Index**
**Update `packages/tools/src/index.ts`:**
```typescript
// Existing exports
export * from './registry/ToolRegistry';

// Add calendar exports
export * from './calendar';
export { CALENDAR_TOOLS } from './registry/ToolRegistry';
```

### **Phase 3: Agent Integration (1 hour)**

#### **Step 3.1: Update HealthcareAppointmentAgent**
**Update `packages/agents/src/healthcare/HealthcareAppointmentAgent.ts`:**
```typescript
import { SpecializedAgent } from '../base/SpecializedAgent';
import type { ProcessMessageRequest, ProcessMessageResponse } from '@repo/core';

export class HealthcareAppointmentAgent extends SpecializedAgent {
  protected specializedTools = [
    'book_appointment',
    'check_availability',
    'cancel_appointment'
  ];

  async handleSpecializedScenarios(scenario: string): Promise<ProcessMessageResponse> {
    switch (scenario) {
      case 'book_appointment':
        return await this.handleAppointmentBooking();

      case 'check_availability':
        return await this.handleAvailabilityCheck();

      case 'reschedule_appointment':
        return await this.handleAppointmentReschedule();

      default:
        return await super.processMessage(request);
    }
  }

  private async handleAppointmentBooking(): Promise<ProcessMessageResponse> {
    // Use calendar tools through tool executor
    const availability = await this.toolExecutor.execute('check_availability', {
      companyId: this.context.customerId,
      timeRange: {
        start: new Date().toISOString(),
        end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      },
      provider: 'google' // Get from business config
    });

    if (availability.slots.length > 0) {
      const booking = await this.toolExecutor.execute('book_appointment', {
        companyId: this.context.customerId,
        eventData: {
          title: 'Tandarts Afspraak',
          description: 'Controle en behandeling',
          startTime: availability.slots[0].start,
          endTime: availability.slots[0].end,
          attendees: [this.context.leadData.email]
        },
        provider: 'google'
      });

      return {
        message: `Perfect! Ik heb een afspraak voor je geboekt op ${new Date(booking.startTime).toLocaleString('nl-NL')}. Je ontvangt een bevestiging per email.`,
        toolCalls: [{
          name: 'book_appointment',
          parameters: booking,
          result: booking
        }],
        confidence: 0.95
      };
    }

    return {
      message: "Helaas heb ik geen beschikbare tijden kunnen vinden. Kun je een paar alternatieve tijden doorsturen?",
      confidence: 0.7
    };
  }

  private async handleAvailabilityCheck(): Promise<ProcessMessageResponse> {
    // Implementation for availability checking
    // ...
  }
}
```

#### **Step 3.2: Update Other Appointment Agents**
Apply similar patterns to:
- `ServiceAppointmentAgent` (for installation appointments)
- `ConsultationAgent` (for professional consultations)
- `DemoSchedulingAgent` (for SaaS demos)

### **Phase 4: Frontend Integration Example**

#### **Step 4.1: API Route Usage (Optional)**
**Create `apps/api/app/api/calendar/book/route.ts`:**
```typescript
import { CalendarService } from '@repo/calendar';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { companyId, eventData, provider } = await request.json();

    // Direct service usage in API
    const booking = await CalendarService.bookAppointment(companyId, eventData, provider);

    return NextResponse.json(booking);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

#### **Step 4.2: Frontend Component Usage**
**Frontend component example:**
```typescript
// Frontend component can directly import calendar service
import { CalendarService } from '@repo/calendar';
import { useState } from 'react';

export function AppointmentBooking({ companyId }: { companyId: string }) {
  const [booking, setBooking] = useState(null);

  const handleBookAppointment = async () => {
    try {
      // Direct frontend usage
      const result = await CalendarService.bookAppointment(companyId, {
        title: 'Dentist Appointment',
        startTime: '2024-09-15T10:00:00Z',
        endTime: '2024-09-15T11:00:00Z',
        attendees: ['patient@example.com']
      }, 'google');

      setBooking(result);
    } catch (error) {
      console.error('Booking failed:', error);
    }
  };

  return (
    <div>
      <button onClick={handleBookAppointment}>
        Book Appointment
      </button>
      {booking && <div>Booking confirmed: {booking.id}</div>}
    </div>
  );
}
```

### **Phase 5: Testing & Validation (1 hour)**

#### **Step 4.1: Update Tests**
**Create `packages/tools/src/calendar/__tests__/orchestration.test.ts`:**
```typescript
import { getAppointmentAdapter } from '../orchestration';
import { CALENDAR_TOOLS } from '../../registry/ToolRegistry';

describe('Calendar Tool Integration', () => {
  describe('Tool Registration', () => {
    test('calendar tools are registered', () => {
      expect(CALENDAR_TOOLS.book_appointment).toBeDefined();
      expect(CALENDAR_TOOLS.check_availability).toBeDefined();
      expect(CALENDAR_TOOLS.cancel_appointment).toBeDefined();
    });
  });

  describe('Appointment Adapters', () => {
    test('google adapter is available', () => {
      const adapter = getAppointmentAdapter('google');
      expect(adapter).toBeDefined();
      expect(adapter.create).toBeDefined();
    });

    test('handles unknown provider', () => {
      expect(() => {
        getAppointmentAdapter('unknown' as any);
      }).toThrow('Unknown provider: unknown');
    });
  });

  // Add integration tests with mocked calendar APIs
});
```

#### **Step 4.2: Run Test Suite**
```bash
# Build and test
pnpm build
pnpm test packages/tools/src/calendar/__tests__/
```

#### **Step 4.3: Integration Testing**
```bash
# Test agent integration
pnpm test packages/agents/src/healthcare/__tests__/
```

---

## 🧹 Cleanup & Finalization

### **Remove Old Packages**
```bash
# After successful migration and testing
rm -rf packages/appointment/
# Keep integrations package but remove any conflicting files
```

### **Update Documentation**
- [ ] **Update migration guide**: `notes/adding-additional-calendars.md` → `docs/integrations/calendar-providers.md`
- [ ] **Update package structure docs**: `docs/architecture/01-package-structure.md`
- [ ] **Add tool integration docs**: `docs/tools/calendar-integration.md`

### **Commit Changes**
```bash
git add .
git commit -m "feat: integrate Appointiplier calendar functionality into Yuzu tools

- Migrate appointment package to @repo/tools/src/calendar/
- Integrate calendar providers with existing integrations
- Add calendar tools to ToolRegistry (book_appointment, check_availability, cancel_appointment)
- Update HealthcareAppointmentAgent with calendar tool support
- Maintain backwards compatibility with existing Google Calendar integration
- Preserve extensibility for Outlook/Calendly providers

Closes: appointiplier-integration"
```

---

## ✅ Post-Migration Validation

### **Functional Tests**
- [ ] **Google Calendar**: Test booking appointment through HealthcareAppointmentAgent
- [ ] **Tool Integration**: Verify calendar tools appear in ToolRegistry
- [ ] **Agent Execution**: Test specialized agents can use calendar tools
- [ ] **Error Handling**: Test with invalid providers/data

### **Integration Tests**
- [ ] **Multi-Agent**: Test different agents using calendar tools
- [ ] **Provider Switching**: Test switching between Google/Outlook/Calendly
- [ ] **OAuth Flow**: Verify existing OAuth endpoints still work

### **Documentation Tests**
- [ ] **Updated Guides**: Test new provider integration guide
- [ ] **API Docs**: Verify tool documentation is accurate
- [ ] **Architecture Alignment**: Confirm integration matches documented patterns

---

## 🚨 Rollback Plan

If migration fails:

1. **Restore from backup**: `cp -r backup/packages/ packages/`
2. **Reset git**: `git reset --hard HEAD~1`
3. **Reinstall deps**: `pnpm install`
4. **Run tests**: `pnpm test`

---

## 📊 Success Metrics

- [ ] **All existing tests pass**
- [ ] **New calendar tools are registered and functional**
- [ ] **HealthcareAppointmentAgent can book appointments**
- [ ] **Google Calendar integration still works**
- [ ] **Package structure aligns with documented architecture**
- [ ] **No breaking changes to existing functionality**

---

## 🔗 Related Documentation

- **[Package Structure](../architecture/01-package-structure.md)** - Updated package organization
- **[Multi-Agent Architecture](../additional/08-multi-agent-architecture.md)** - Agent tool integration patterns
- **[Migration Strategy](../architecture/05-migration-strategy.md)** - General migration approach
- **[Calendar Provider Guide](../integrations/calendar-providers.md)** - Updated provider integration guide

---

**⚠️ Important**: Test thoroughly in development before merging to main branch. This migration affects core tool functionality used by multiple agents.