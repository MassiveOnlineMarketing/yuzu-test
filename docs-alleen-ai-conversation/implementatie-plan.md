# 🚀 Incremental Implementation & Migration Plan

Ref: 
- docs/architecture/02-core-interfaces.md
- docs/architecture/03-agent-architecture.md
- docs/architecture/05-migration-strategy.md
- docs/architecture/08-multi-agent-architecture.md
- notes/ai-agents-architecture/figma-jam-voorbeeld-agent-handoff.md

## 🎯 Doel
Monolithische `SpinSalesAgent` (±700 lijnen) gefaseerd omzetten naar service-gedreven, multi-agent ready architectuur zonder regressies.

---

## 🗺️ Overzicht Fases

| Fase | Week | Kern Output | Feature Flags | Parity Focus |
|------|------|-------------|---------------|--------------|
| 1 | 0-1 | Micro DI + Flags + Boundary Mapping | (baseline flags) | 100% |
| 2 | 2-5 | Context / Analysis / Response Services | USE_NEW_CONTEXT_MANAGER / USE_NEW_ANALYSIS_SERVICE / USE_NEW_RESPONSE_GENERATOR | 100% |
| 3 | 5-6 | AgentFacade & verkleinde SpinSalesAgent | USE_NEW_AGENT_ARCHITECTURE=false | 100% |
| 4 | 6-7 | AgentRegistry + Router + Orchestrator | USE_NEW_AGENT_ARCHITECTURE selective | 100% |
| 5 | 7-8 | Eerste Specialized Agent (HealthcareAppointmentAgent) | ENABLE_HEALTHCARE_AGENT | Side-by-side |
| 6 | 8-10 | ToolRegistry + Handoff System | ENABLE_TOOL_SYSTEM / ENABLE_HANDOFFS | 95%+ |
| 7 | 9-11 | Persona Testing Framework + A/B | ENABLE_PERSONA_TESTING | Drift ≤2% |
| 8 | 11-12 | Performance + Legacy Cleanup | FORCE_NEW_ARCH | ≥ Baseline |
| 9 | Post | Extra agents + scale | per agent flags | Improvement |

---

## 🔧 Fase 1 (Week 0-1) – Foundation & Flags

Deliverables:
1. `core/container/Container.ts` (lichte DI)  
2. Tokens: LOGGER, CONTEXT_STORE, AI_PROVIDER, STATUS_MANAGER  
3. Feature flag module (Refs: 05-migration-strategy.md lines ~386)  
4. Audit SpinSalesAgent: markeer method-blokken met `// [EXTRACT: AnalysisService]` etc.  
5. Baseline regression snapshots (10 conversatie flows)

Acceptance:
- All tests still pass
- No behavior change
- Snapshot diff = 0

---

## 🧱 Fase 2 (Weeks 2-5) – Service Layer Extractie

Services (Refs: 03-agent-architecture.md “Separation of Concerns”):
1. ContextService  
   - Methods: load, save, createNewLeadContext, updateLeadData, addPainPoint, addObjection  
   - Wraps existing persistence functions  
2. AnalysisService  
   - `analyzeMessage`, `analyzeStatusProgression` (Refs: code blocks lines 280 & 339 in spinAgent)  
   - Inject aiProvider  
3. ResponseGenerator  
   - `generateResponse`, prompt builders: business, leadContext, conversationHistory, phasePrompt  
4. QualificationScoreService  
   - Logic uit `updateQualificationScore` + scoring criteria (Refs: docs/api.md scoring sectie)

Integration:
- SpinSalesAgent roept services via container of constructor DI
- Feature flags schakelen per service:
  - If flag false → fallback naar inline legacy method

Acceptance:
- Fallback rate (response_fallback / schema_fallback) niet hoger dan baseline +2%
- Phase progression parity ≥ 98%
- Qualification score drift (avg absolute diff) ≤ 3 punten

---

## 🧩 Fase 3 (Weeks 5-6) – AgentFacade / Slimming

Actions:
- Nieuwe `SpinSalesAgentFacade` die orchestratie afhandelt
- Oude class markeren `@deprecated` intern maar behouden achter flag
- StatusManager calls centraliseren (geen directe persistence in agent)

Acceptance:
- Oude en nieuwe pad geven identieke output (hash van response string + trimmed whitespace) op 30 testcases
- Code size SpinSalesAgent < 180 lijnen (Refs: doel in 03-agent-architecture.md)

---

## 🏗️ Fase 4 (Weeks 6-7) – Core Multi-Agent Infra

Components (Refs: 08-multi-agent-architecture.md Phase 1):
- `AgentRegistry`
- `AgentRouter` (rule-based: industry + intent placeholder)
- `ConversationOrchestrator` (kan 1..n agents aanspreken)
- Wrapper voor legacy SpinSalesAgent → `LegacySpinAdapter`

Acceptance:
- Registry lookup O(1)
- Router fallback to SpinSalesAgent 100%
- No latency increase > +5% p95

---

## 🏥 Fase 5 (Weeks 7-8) – Eerste Specialized Agent

Agent: `HealthcareAppointmentAgent`
- Scope: intake + booking prompt skeleton (Refs: appointiplier calendar doc Phase 3)
- Tool stub: `book_appointment` (no external call yet)
- Routing rule: if businessContext.industry in ['dental','fysio','beauty','clinic'] -> route specialized

Acceptance:
- Routing precision > 95% test fixtures
- Spin fallback for non-healthcare unaffected
- Appointment agent responses max 800 tokens

---

## 🛠️ Fase 6 (Weeks 8-10) – Tool & Handoff System

Refs:
- Handoff flows (notes/figma-jam-voorbeeld-agent-handoff.md)
- NEVER LOSE CONTEXT principle (three-agent-sales-flow.md)

Deliverables:
1. ToolRegistry + ITool interface
2. HandoffPayload schema (full conversation subset + structured lead state)
3. Internal tool calls logging (audit trail)
4. Sales → Booking demo path (INTERNAL: sales_handoff) bridging payload

Acceptance:
- Handoff latency overhead < 400ms
- Zero context loss: checksum(historyIds) pre vs post
- Tool error fallback path returns graceful message

---

## 🧪 Fase 7 (Weeks 9-11) – Persona & A/B Testing

Refs: 04-testing-framework.md
Deliverables:
- 10 persona JSON profiles
- Test runner: scenario matrix (persona × channel × phase)
- A/B harness: legacy vs new architecture diff reporter
- Metrics export (JSON) for CI gate

Acceptance:
- ≥ 300 automated conversation testcases
- Drift thresholds:
  - Phase mismatch < 5%
  - Qualification score diff mean < 4
  - Objection detection recall ≥ baseline

---

## 📈 Fase 8 (Weeks 11-12) – Performance & Decommission

Tasks:
- Instrumentation: response time, token usage, fallback ratio
- Flip defaults: all new services ON
- Remove dead legacy code blocks (guarded by last flag removal commit)
- Update docs cross-links (03-agent-architecture.md summary, 05-migration-strategy.md checklist Phase 3/4)

Acceptance:
- p95 latency ≤ baseline +5%
- Fallback rate ≤ baseline
- All checklists in 05-migration-strategy.md Phase 3 & 4 ticked

---

## 🌱 Fase 9 (Post) – Scale & Expansion

- Add EcommerceSalesAgent, DemoSchedulingAgent (Refs: 08-multi-agent-architecture.md Phases 2 & 3)
- Introduce dynamic routing scoring
- Multi-language prompts (roadmap item)
- Advanced analytics (monitoring strategy doc – pending)

---

## 📊 Metrics Dashboard (Minimal Set)

| Metric | Source | Target |
|--------|--------|--------|
| p95_processing_ms | orchestrator | ≤ 5000 |
| fallback_rate | logger tags | < 5% |
| phase_accuracy | persona tests | ≥ 95% |
| qualification_score_drift | test harness | ≤ 3 |
| objection_detection_recall | analysis compare | ≥ baseline |
| handoff_integrity (checksum) | handoff validator | 100% |

---

## ⚠️ Risico & Mitigatie

| Risico | Impact | Mitigatie |
|--------|--------|-----------|
| Schema drift tijdens extractie | Silent regressie | Contract tests + snapshot |
| Token kosten stijging door extra prompts | Hogere kosten | Prompt consolidation in ResponseGenerator |
| Routing misclassificatie | Verkeerde agent | Conservative fallback to Spin |
| Handoff context truncation | Verlies info | Length guard + checksum |
| Overlapping flag combinaties | Onvoorspelbaar gedrag | Flag matrix test in CI |

---

## ✅ Acceptatie Checklist Eind Migratie
- [ ] Alle services actief zonder flags
- [ ] Multi-agent router actief in productie
- [ ] ≥ 500 conversatie tests groen
- [ ] Specialized agent conversies ≥ baseline
- [ ] Legacy Spin code verwijderd / gemarkeerd
- [ ] Documentatie geüpdatet (links tussen 03 / 05 / 08)

---

## 📂 Structuur (Doel Eind Fase 8)

```
packages/
  core/ (interfaces, tokens)
  conversation/ (ResponseGenerator, Orchestrator)
  analysis/ (AnalysisService)
  context/ (ContextService)
  agents/
    spin/
    healthcare/
  tools/
    calendar/
  testing/
```

---

## 🔄 Feature Flags (Samenvatting)

```ts
export const FEATURE_FLAGS = {
  USE_NEW_CONTEXT_MANAGER: true,
  USE_NEW_ANALYSIS_SERVICE: true,
  USE_NEW_RESPONSE_GENERATOR: true,
  USE_NEW_AGENT_ARCHITECTURE: false, // toggled in Fase 8
  ENABLE_HEALTHCARE_AGENT: false,
  ENABLE_TOOL_SYSTEM: false,
  ENABLE_HANDOFFS: false,
  ENABLE_PERSONA_TESTING: false
};
```

---

## 🧭 Volgorde Commits (Kern)

1. chore(core): add micro container + flags
2. feat(context): extract ContextService (flagged)
3. feat(analysis): extract AnalysisService (flagged)
4. feat(response): extract ResponseGenerator (flagged)
5. refactor(agent): SpinAgent -> Facade
6. feat(infra): AgentRegistry + Router + Orchestrator
7. feat(agent): HealthcareAppointmentAgent + routing
8. feat(tools): ToolRegistry + handoff payload
9. feat(testing): persona harness + A/B runner
10. perf(all): instrumentation + metrics
11. chore(cleanup): remove legacy paths
12. docs(all): update architecture references
