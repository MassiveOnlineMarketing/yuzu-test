# 🏗️ Appointiplier Worker & Queue System Guide

This document explains how to use the unified worker and queue system in the Appointiplier monorepo.

---


## 📦 Packages Overview & Usage

- **@repo/queues**
  - Centralized queue and Redis logic for the entire system.
  - Exports all job enqueue functions and queue instances for workers and API routes.
  - **Usage:** Import `add*Job` functions or queue instances from here in all services, APIs, and workers.

- **@repo/worker-intake**
  - Handles the intake flow for new leads and conversations.
  - Gathers all relevant data, structures context for AI, extracts insights, saves context, and triggers the AI worker.
  - **Usage:** Triggered by API or enrichment flow when a new message or lead is received. Runs as a background worker.

- **@repo/worker-enrichment**
  - Processes lead enrichment jobs asynchronously.
  - Enriches new leads with additional data (APIs, DB updates) and updates lead status.
  - **Usage:** Triggered by API or service layer after lead creation. Runs as a background worker.

- **@repo/worker-ai**
  - Processes AI conversation jobs and test scenarios.
  - Handles AI conversations, runs test scenarios, and executes AI tools (calendar, booking, etc.).
  - **Usage:** Triggered by intake worker (after context is built) or directly by API. Runs as a background worker.

---

## 🚀 Starting the Workers

Build all packages first:
```bash
pnpm build
```

Start all workers in parallel:
```bash
pnpm run dev:workers
```

Or start individual workers:
```bash
pnpm --filter @repo/worker-ai dev
pnpm --filter @repo/worker-intake start
pnpm --filter @repo/worker-enrichment start
```

---

## 🧩 How to Use Queues

**Enqueue a job from your service or API:**
```typescript
import { addEnrichmentJob } from '@repo/queues';

await addEnrichmentJob({ leadId, companyId });
```
- Use the provided `add*Job` functions from `@repo/queues` for all job enqueuing.
- **Do not** create or connect to Redis directly in your own code.

**API routes:**  
Use `@repo/queues/api-safe` to avoid persistent Redis connections.

---

## 🛠️ Worker Logic

- Each worker package contains a `worker.ts` file that processes jobs from its queue.
- Worker logic is defined in the worker package (e.g., `src/worker.ts`).
- All workers use the shared Redis connection from `@repo/queues`.

---

## 📝 Best Practices

- Only use the exported queue/job functions from `@repo/queues`.
- Never duplicate queue or Redis logic in other packages.
- Keep worker packages (`worker-*`) focused on background processing only.

---

## 📚 More Info

- See other files in `docs/` for deeper dives into specific flows or architecture.

---
