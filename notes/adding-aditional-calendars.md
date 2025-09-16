# How to Add a New Calendar Provider to Appointiplier

This document outlines the steps and best practices for integrating a new calendar provider (e.g., Outlook, Apple, Zoho, etc.) into the Appointiplier platform. The architecture is designed for easy extensibility and provider-agnostic orchestration.

> **📋 Current Status**: Only Google Calendar is fully implemented. Calendly/Outlook have skeleton structure but need completion.

---

## Step-by-Step Implementation Guide

### 1. Add Provider to Core Types

**Location:** `packages/appointment/src/types.ts`

Add your new provider to the `PROVIDERS` constant:
```typescript
export const PROVIDERS = ['google', 'outlook', 'calendly'] as const; // Add your provider here
```

This automatically updates the `Provider` type and all Zod schemas that reference it.

---

### 2. Create Integration Layer

**Location:** `packages/integrations/src/<provider>/`

Create two files:

#### `calendar.ts` - Core Calendar Operations
```typescript
import { getOAuthTokens } from '@repo/db';
import type { AppointmentEventData, TimeRange } from '@repo/appointment/types';

export interface <Provider>CalendarEvent {
  // Define provider-specific event type
}

export async function createEvent(companyId: string, eventData: AppointmentEventData) {
  const tokens = await getOAuthTokens(companyId, '<provider>', 'calendar');
  // Implement provider-specific event creation
  // Return event with id property
}

export async function updateEvent(companyId: string, eventId: string, eventData: AppointmentEventData) {
  const tokens = await getOAuthTokens(companyId, '<provider>', 'calendar');
  // Implement provider-specific event update
}

export async function deleteEvent(companyId: string, eventId: string) {
  const tokens = await getOAuthTokens(companyId, '<provider>', 'calendar');
  // Implement provider-specific event deletion
}

export async function getAvailability(companyId: string, timeRange: TimeRange) {
  const tokens = await getOAuthTokens(companyId, '<provider>', 'calendar');
  // Implement provider-specific availability query
}
```

#### `oauth.ts` - OAuth Flow
```typescript
import { storeOAuthTokens, getOAuthTokens } from '@repo/db';

export function getOAuthUrl(companyId: string, service: string): string {
  // Generate OAuth URL with state containing companyId and service
}

export async function handleOAuthCallback(companyId: string, service: string, code: string) {
  // Exchange code for tokens
  await storeOAuthTokens(companyId, '<provider>', service, {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
  });
}
```

---

### 3. Create Appointment Adapter

**Location:** `packages/appointment/src/adapters/<provider>.ts`

```typescript
import * as <provider>Calendar from '@repo/integrations/<provider>/calendar';
import type { AppointmentEventData, TimeRange } from '../types';

// Map generic event data to provider-specific format
function mapToProviderEvent(data: AppointmentEventData): <provider>Calendar.<Provider>CalendarEvent {
  return {
    // Transform generic data to provider format
  };
}

// Map provider event back to generic format
function mapFromProviderEvent(event: <provider>Calendar.<Provider>CalendarEvent) {
  return {
    id: event.id,
    // Transform provider data to generic format
  };
}

export const <Provider>AppointmentAdapter = {
  async create(companyId: string, eventData: AppointmentEventData) {
    const providerEvent = mapToProviderEvent(eventData);
    const result = await <provider>Calendar.createEvent(companyId, providerEvent);
    return mapFromProviderEvent(result);
  },

  async update(companyId: string, eventId: string, eventData: AppointmentEventData) {
    const providerEvent = mapToProviderEvent(eventData);
    const result = await <provider>Calendar.updateEvent(companyId, eventId, providerEvent);
    return mapFromProviderEvent(result);
  },

  async delete(companyId: string, eventId: string) {
    return await <provider>Calendar.deleteEvent(companyId, eventId);
  },

  async getAvailability(companyId: string, timeRange: TimeRange) {
    return await <provider>Calendar.getAvailability(companyId, timeRange);
  },
};
```

---

### 4. Register in Orchestration

**Location:** `packages/appointment/src/orchestration.ts`

```typescript
import { <Provider>AppointmentAdapter } from './adapters/<provider>';

export function getAppointmentAdapter(provider: Provider) {
  switch (provider) {
    case 'google':
      return GoogleAppointmentAdapter;
    case '<provider>': // Add your provider case
      return <Provider>AppointmentAdapter;
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
```

---

### 5. Add OAuth API Endpoints (Optional)

**Location:** `apps/api/app/api/oauth/<provider>/`

Follow the Google pattern:
- `start/route.ts` - Initiate OAuth flow  
- Update callback handler in `apps/api/app/api/auth/callback/<provider>/route.ts`

---

### 6. Test the Integration

Create comprehensive tests:
```typescript
// packages/appointment/__tests__/<provider>.test.ts
import { <Provider>AppointmentAdapter } from '../src/adapters/<provider>';
import * as <provider>Calendar from '@repo/integrations/<provider>/calendar';

jest.mock('@repo/integrations/<provider>/calendar');

describe('<Provider> Appointment Adapter', () => {
  // Test all CRUD operations
  // Mock OAuth tokens and API responses
  // Test error scenarios
});
```

---

## 7. Update Documentation & Validation

- [ ] Update this document with any provider-specific requirements
- [ ] Test with real provider accounts and document any gotchas
- [ ] Update the main architecture guide with provider status

---

## Current Implementation Status

| Provider | Integration | OAuth | Adapter | Status |
|----------|-------------|-------|---------|---------|
| Google | ✅ Complete | ✅ Working | ✅ Complete | **Production Ready** |
| Calendly | 🚧 TODO stubs | 🚧 TODO stubs | ✅ Structure | **Needs Implementation** |
| Outlook | 🚧 TODO stubs | 🚧 TODO stubs | ✅ Structure | **Needs Implementation** |

---

## Example: Completing Outlook Integration

**Current status**: Skeleton files exist but functions are empty TODO stubs.

**Required work**:
1. Add `'outlook'` to `PROVIDERS` in `types.ts` 
2. Implement Microsoft Graph API calls in `packages/integrations/src/outlook/calendar.ts`
3. Implement Microsoft OAuth flow in `packages/integrations/src/outlook/oauth.ts`
4. Update adapter mapping functions in `packages/appointment/src/adapters/outlook.ts`
5. Uncomment Outlook case in `orchestration.ts`
6. Create OAuth endpoints following Google pattern
7. Add comprehensive tests

---

## Summary Table

| Step | File/Location | Required Action | Status |
|------|---------------|----------------|---------|
| 1 | `packages/appointment/src/types.ts` | Add provider to `PROVIDERS` | ⚠️ Google only |
| 2a | `packages/integrations/src/<provider>/calendar.ts` | API integration logic | ❌ TODO stubs |
| 2b | `packages/integrations/src/<provider>/oauth.ts` | OAuth flow logic | ❌ TODO stubs |
| 3 | `packages/appointment/src/adapters/<provider>.ts` | Data mapping adapter | ✅ Structure exists |
| 4 | `packages/appointment/src/orchestration.ts` | Register provider case | ✅ Ready (commented) |
| 5 | `apps/api/app/api/oauth/<provider>/` | OAuth API endpoints | ❌ Google only |
| 6 | `packages/appointment/__tests__/` | Comprehensive tests | ❌ Basic only |

---

## ⚠️ Current Limitations

- **Schema Validation**: Only `'google'` is allowed in schemas, others will fail validation
- **OAuth Endpoints**: Only Google OAuth endpoints exist  
- **Production Ready**: Only Google integration is complete
- **Testing**: Minimal test coverage

**Fix these before adding providers to production!**

---

## Reference Implementation

See **Google Calendar integration** as the complete reference:
- `packages/integrations/src/google/calendar.ts` - Full API implementation
- `packages/integrations/src/google/oauth.ts` - Complete OAuth flow  
- `packages/appointment/src/adapters/google.ts` - Data mapping patterns
- `apps/api/app/api/oauth/google/` - OAuth endpoints
- Tests and error handling patterns
