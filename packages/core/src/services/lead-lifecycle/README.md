# Lead Lifecycle Service

> **Automatische lead progressie van Contact → Lead → Opportunity door conversation AI agents**

---

## 📋 Wat doet deze service?

De Lead Lifecycle Service automatiseert het hele proces van lead kwalificatie en progressie. In plaats van handmatig leads te moeten sorteren en kwalificeren, analyseert deze service conversation data van AI agents en laat leads automatisch door de sales funnel bewegen.

### 🔄 Progressie Flow

```mermaid
graph LR
    A[Website Visitor] --> B[AI Conversation]
    B --> C[Contact Created]
    C --> D{Business Interest?}
    D -->|Yes| E[Lead Created]
    D -->|No| F[Stay Contact]
    E --> G{BANT Qualified?}
    G -->|Yes| H[Opportunity Created]
    G -->|No| I[Stay Lead]
```

---

## 🏗️ Architectuur Keuzes

### Waarom Gescheiden Tabellen?

We gebruiken **3 gescheiden tabellen** (Contacts, Leads, Opportunities) in plaats van één grote tabel omdat:

1. **🎯 Single Responsibility**: Elke tabel heeft één doel
   - `Contacts` = Statische persoon/bedrijf informatie
   - `Leads` = Sales qualification & conversation insights  
   - `Opportunities` = Active deal management

2. **📈 Performance**: Geoptimaliseerde queries per use case
   ```typescript
   // Snel zoeken naar alle hot leads
   SELECT * FROM leads WHERE status = 'hot' AND score > 80;
   
   // Snel zoeken naar opportunities die deze maand sluiten
   SELECT * FROM opportunities WHERE expected_close_date <= end_of_month;
   ```

3. **🔧 Flexibiliteit**: Één persoon kan meerdere leads/opportunities hebben
   ```typescript
   // Sarah van TechCorp kan verschillende producten overwegen
   Contact: sarah@techcorp.com
   ├── Lead 1: CRM Software (qualified)
   ├── Lead 2: Analytics Platform (nurturing)  
   └── Opportunity: CRM Software Deal (€50K)
   ```

4. **🛡️ Data Integriteit**: Verschillende validatie regels per fase
   - Contact: Email verplicht
   - Lead: Score tussen 0-100, status enum
   - Opportunity: Value > 0, probability tussen 0-100

### Waarom ProgressionRules als Static Class?

```typescript
export class ProgressionRules {
  static contactToLeadRules(analysis: ConversationAnalysis) { ... }
  static leadToOpportunityRules(analysis: ConversationAnalysis) { ... }
}
```

**Voordelen:**
- ✅ **Pure Functions**: Geen side effects, makkelijk te testen
- ✅ **Consistent**: Dezelfde regels voor alle agents
- ✅ **Configureerbaar**: Later kunnen we dit database-driven maken
- ✅ **Traceable**: Elk besluit heeft duidelijke `reasons[]`

**Alternatief overwogen**: Database-driven rules engine
**Waarom niet**: Te complex voor MVP, static rules zijn transparanter

### Waarom ConversationAnalysis Interface?

```typescript
interface ConversationAnalysis {
  intent: string;                    // Wat wil de user?
  painPoints: PainPoint[];           // Welke problemen heeft hij?
  leadData: {                        // Business context
    company?: string;
    budget?: string;
    timeline?: string;
    decisionMaker?: boolean;
  };
  companyEnrichment?: {              // Enhanced business intelligence
    employeeRange?: string;          // Company size from enrichment
    annualRevenue?: number;          // Financial capacity
    intentSignals?: IntentSignal[];  // Buying signals (hiring, funding, etc.)
    fundingInfo?: FundingInfo;       // Investment stage & capacity
    technologies?: Technology[];     // Current tech stack
  };
  confidence: number;                // Hoe zeker is de AI?
  conversationLength: number;        // Hoeveel engagement?
}
```

Dit is onze **"lingua franca"** tussen AI agents en lead progression. Alle agents (SpinSales, Healthcare, E-commerce) produceren deze standardized analysis.

**Core Service Scope**: This interface includes **essential fields** for lead qualification and company enrichment. For extended sales intelligence fields (buying signals, competitor mentions, technical requirements, etc.), see `docs/lead-lifecycle-management.md`.

**Waarom dit design:**
- 🎯 **Agent Agnostic**: Werkt met elke conversation AI
- 📊 **Rich Context**: Bevat alles wat we nodig hebben voor qualification
- 🏢 **Company Intelligence**: Enhanced scoring met firmographic data en intent signals
- 🔧 **Extensible**: Kunnen later fields toevoegen zonder breaking changes
- 🧪 **Testable**: Makkelijk mock data maken voor tests
- 🎯 **Focused Scope**: Core qualification only - extensible for advanced sales intelligence

---

## 📁 File Structure & Responsibilities

```bash
packages/core/src/services/lead-lifecycle/
├── README.md                    # 📖 Dit bestand - concepten & design decisions
├── index.ts                     # 📦 Public API exports
├── lead-lifecycle.types.ts      # 🏷️  TypeScript interfaces & types
├── progression-rules.ts         # 🧠 Business logic voor progression decisions  
└── lead-lifecycle.service.ts    # 🔧 Main service implementation
```

### 🏷️ `lead-lifecycle.types.ts`

**Doel**: Alle TypeScript interfaces en types op één plek

**Bevat**:
- `ConversationAnalysis` - Standard format voor AI agent output (including company enrichment)
- `ProgressionContext` - Context info voor Contact → Lead progression
- `OpportunityContext` - Context info voor Lead → Opportunity progression  
- `ILeadLifecycleService` - Service interface voor dependency injection

**Scope**: **Core qualification fields only** - basic BANT + company enrichment data for scoring. For complete sales intelligence requirements, see `docs/lead-lifecycle-management.md`.

**Waarom apart bestand**: Types worden door meerdere files gebruikt, voorkomt circular dependencies

### 🧠 `progression-rules.ts`

**Doel**: Alle business logic voor progression decisions

**Bevat**:
- `contactToLeadRules()` - Wanneer wordt Contact een Lead?
- `leadToOpportunityRules()` - Wanneer wordt Lead een Opportunity?
- `calculateLeadScore()` - Hoe berekenen we lead scores?
- `estimateOpportunityValue()` - Hoe schatten we deal values?

**Design Pattern**: Static methods omdat het pure functions zijn
**Return Format**: Altijd `{ score, reasons[], shouldProgress }` voor transparency

### 🔧 `lead-lifecycle.service.ts`

**Doel**: Database operations en orchestration van progression logic

**Key Methods**:
- `progressContactToLead()` - Executes the progression + database updates
- `progressLeadToOpportunity()` - Executes the progression + database updates
- `shouldProgressToLead()` - Decision logic (delegates to ProgressionRules)
- `shouldProgressToOpportunity()` - Decision logic (delegates to ProgressionRules)

**Pattern**: Service Layer - business logic + data persistence

**Scope Limitation**: This core service focuses on **essential lead progression** and **BANT qualification**. For advanced sales intelligence features (buying signals, competitor analysis, risk factors, etc.), see the complete specification in `docs/lead-lifecycle-management.md`.

### 📄 **Related Documentation**

- **`docs/lead-lifecycle-management.md`** - Complete business requirements & sales intelligence platform
- **Current file** - Technical implementation for core progression service

### 🏢 Company Enrichment Integration

De Lead Lifecycle Service integreert naadloos met **Company Enrichment Data** voor enhanced lead scoring:

```typescript
// Company enrichment wordt automatisch meegenomen in scoring
const analysis = {
  intent: 'demo_request',
  leadData: { company: 'TechCorp Solutions' },
  companyEnrichment: {
    employeeRange: 'large',           // +18 points vs medium (+12)
    annualRevenue: 150000000,         // >$100M = 2.5x multiplier
    intentSignals: [
      {
        type: 'hiring',
        description: 'Posted 5 engineering jobs',
        confidence: 95,
        detectedAt: new Date('2024-09-15') // Recent signal
      }
    ],
    fundingInfo: {
      stage: 'series-c',              // +15 points vs series-a (+6)
      totalRaised: 200000000
    },
    technologies: [
      { name: 'Salesforce', category: 'CRM', confidence: 90 }  // +3 points
    ]
  }
};

const score = ProgressionRules.calculateLeadScore(analysis);
// Result: Much higher score due to enrichment signals
```

**Company Enrichment Impact:**

1. **🎯 Enhanced Lead Scoring**
   - Company size: startup (+5) → enterprise (+25 points)
   - Recent intent signals: +5 points per signal (max 20)
   - Funding stage: seed (+3) → IPO (+20 points)
   - Relevant tech stack: +3 points per relevant technology

2. **💰 Better Opportunity Valuation**
   - Revenue-based multipliers: >$100M = 2.5x value
   - Funding stage multipliers: Series-C = 1.8x value
   - Intent signal boosts: +15% per high-confidence signal

3. **🚀 Faster Qualification**
   - High-growth companies (recent funding) qualify faster
   - Intent signals (hiring, expansion) trigger immediate attention
   - Technology stack compatibility increases fit score

---

## 🎯 Hoe Te Gebruiken

### Voor AI Agent Developers

```typescript
// In je conversation agent
import { LeadLifecycleService } from '@repo/core/services/lead-lifecycle';

export class YourCustomAgent extends BaseConversationAgent {
  private lifecycleService = new LeadLifecycleService(db, companyId);

  async processMessage(request: ConversationRequest) {
    // 1. Je normale message processing...
    const analysis = await this.analyzeMessage(request.message);
    
    // 2. Check voor lead progression
    const contactId = await this.getContactId(request.conversationId);
    
    const shouldBecomeLead = await this.lifecycleService.shouldProgressToLead(
      contactId, 
      analysis
    );
    
    if (shouldBecomeLead) {
      await this.lifecycleService.progressContactToLead(contactId, {
        source: 'conversation_ai',
        triggerEvent: analysis.intent,
        summary: `AI detected ${analysis.intent} with ${analysis.painPoints.length} pain points`,
        confidence: analysis.confidence
      });
    }
    
    // 3. Return je response
    return { message: response, metadata: { progression: shouldBecomeLead } };
  }
}
```

### Voor Testing

```typescript
import { ProgressionRules } from './progression-rules';

describe('Lead Progression Rules', () => {
  test('should progress contact with business interest', () => {
    const analysis = {
      intent: 'pricing_inquiry',
      painPoints: [{ category: 'cost', severity: 'high', description: 'Too expensive' }],
      leadData: { company: 'TechCorp', budget: '€50K' },
      confidence: 85,
      conversationLength: 5
    };

    const result = ProgressionRules.contactToLeadRules(analysis);
    
    expect(result.shouldProgress).toBe(true);
    expect(result.score).toBeGreaterThan(60);
    expect(result.reasons).toContain('Business interest detected: pricing_inquiry');
  });
});
```

### Voor Sales Team Monitoring

```typescript
// Get progression metrics
const metrics = await analyticsService.getProgressionMetrics({
  dateRange: 'last_30_days',
  agentType: 'spin_sales'
});

console.log(`Contact→Lead Rate: ${metrics.contactToLeadRate}%`);
console.log(`Lead→Opportunity Rate: ${metrics.leadToOpportunityRate}%`);
console.log(`Average Lead Score: ${metrics.averageLeadScore}`);
```

---

## 🧪 Testing Strategy

### Unit Tests (Isolated)

```typescript
// Test progression rules in isolation
ProgressionRules.contactToLeadRules(mockAnalysis) // Pure function, easy to test
ProgressionRules.calculateLeadScore(mockAnalysis) // Pure function, deterministic
```

### Integration Tests (With Database)

```typescript
// Test full service with real database
const service = new LeadLifecycleService(testDb, 'test-company');
await service.progressContactToLead('contact-123', mockContext);
// Verify database state changes
```

### E2E Tests (Full Flow)

```typescript
// Test complete flow: AI Agent → Analysis → Progression → Database
const agent = new SpinSalesAgent();
const response = await agent.processMessage(mockRequest);
// Verify progression happened in database
```

---

## 🔄 Common Patterns & Examples

### Pattern 1: Conditional Progression

```typescript
// Only progress if confidence is high enough
if (analysis.confidence >= 70) {
  const shouldProgress = await lifecycleService.shouldProgressToLead(contactId, analysis);
  if (shouldProgress) {
    await lifecycleService.progressContactToLead(contactId, context);
  }
}
```

### Pattern 2: Batch Progression Analysis

```typescript
// Analyze multiple contacts at once
const contacts = await getUnqualifiedContacts();
const progressionCandidates = [];

for (const contact of contacts) {
  const analysis = await analyzeContact(contact);
  const shouldProgress = await lifecycleService.shouldProgressToLead(contact.id, analysis);
  
  if (shouldProgress) {
    progressionCandidates.push({ contact, analysis });
  }
}

// Batch process the progressions
await Promise.all(
  progressionCandidates.map(({ contact, analysis }) =>
    lifecycleService.progressContactToLead(contact.id, {
      source: 'batch_analysis',
      triggerEvent: 'qualification_review',
      summary: `Batch qualification based on ${analysis.intent}`,
      confidence: analysis.confidence
    })
  )
);
```

### Pattern 3: Custom Progression Rules

```typescript
// Override default rules for specific use cases
class HealthcareProgressionRules extends ProgressionRules {
  static contactToLeadRules(analysis: ConversationAnalysis) {
    const baseResult = super.contactToLeadRules(analysis);
    
    // Healthcare: Lower threshold for compliance pain points
    const hasCompliancePainPoint = analysis.painPoints.some(p => 
      p.category === 'compliance' && p.severity === 'critical'
    );
    
    if (hasCompliancePainPoint) {
      return {
        ...baseResult,
        score: baseResult.score + 20,
        shouldProgress: true, // Always progress compliance issues
        reasons: [...baseResult.reasons, 'Critical compliance pain point detected']
      };
    }
    
    return baseResult;
  }
}
```

---

## 🚨 Common Pitfalls & Solutions

### Pitfall 1: Duplicate Lead Creation

**Problem**: Meerdere conversation threads kunnen leiden tot dubbele leads

**Solution**: Service checkt altijd op existing leads
```typescript
const existingLead = await this.db
  .select()
  .from(leads)
  .where(and(
    eq(leads.contactId, contactId),
    not(eq(leads.status, 'converted'))  // Ignore converted leads
  ))
  .limit(1);

if (existingLead.length > 0) {
  return existingLead[0]; // Return existing instead of creating new
}
```

### Pitfall 2: Low Quality Progression

**Problem**: AI agents met lage confidence kunnen slechte progression decisions maken

**Solution**: Confidence thresholds in progression rules
```typescript
const criteria = {
  isQualified: analysis.confidence >= 70  // Require high confidence
};
```

### Pitfall 3: Missing Context in Opportunities

**Problem**: Opportunities zonder voldoende context zijn moeilijk te sluiten

**Solution**: Rich context validation
```typescript
// Ensure we have enough context before creating opportunity
const hasRichContext = analysis.leadData.budget && 
                      analysis.leadData.timeline && 
                      analysis.painPoints.length >= 2;

if (!hasRichContext) {
  // Stay in lead nurturing instead of creating opportunity
  return false;
}
```

---

## 🔮 Toekomstige Uitbreidingen

### Machine Learning Integration

```typescript
// Later: ML-based scoring instead of rule-based
class MLProgressionRules extends ProgressionRules {
  static async calculateLeadScore(analysis: ConversationAnalysis): Promise<number> {
    return await mlScoringService.predictLeadScore(analysis);
  }
}
```

### Dynamic Rule Configuration

```typescript
// Later: Database-driven rules instead of static
interface ProgressionRule {
  id: string;
  condition: string;        // "analysis.intent === 'pricing_inquiry'"
  points: number;          // 25
  reason: string;          // "Business interest detected"
  active: boolean;
}
```

### Multi-Product Progression

```typescript
// Later: Product-specific progression rules
interface ProductProgressionRules {
  productType: 'CRM' | 'Analytics' | 'Marketing';
  rules: ProgressionRule[];
  thresholds: {
    contactToLead: number;
    leadToOpportunity: number;
  };
}
```

---

## 📊 Metrics & KPIs

### Progression Metrics

- **Contact→Lead Rate**: % of contacts that become leads
- **Lead→Opportunity Rate**: % of leads that become opportunities  
- **Time to Progression**: Average hours from contact to lead to opportunity
- **Quality Score**: Average lead score at creation time

### Agent Performance

- **Agent Progression Rate**: Which agents generate the most progressions?
- **Agent Quality Score**: Which agents generate the highest scoring leads?
- **False Positive Rate**: % of progressions that don't result in sales

### Business Impact

- **Pipeline Value**: Total value of opportunities created by AI agents
- **Conversion Rate**: % of AI-generated opportunities that close
- **Time Savings**: Hours saved vs manual qualification process

---

## 🎯 Conclusie

Deze Lead Lifecycle Service is het **hart van onze AI-driven sales automation**. Het zorgt ervoor dat conversation AI niet alleen gesprekken voert, maar ook daadwerkelijk de sales pipeline voedt met gekwalificeerde leads.

**Core Service Focus:**
- 🤖 **Automatic Progression**: Contact → Lead → Opportunity automation
- 🎯 **BANT Qualification**: Consistent qualification criteria  
- 🏢 **Company Enrichment**: Enhanced scoring with firmographic data
- ⚡ **Real-time**: Progression tijdens gesprekken
- 🔧 **Extensible**: Foundation voor advanced sales intelligence

**Key Benefits:**
- 🤖 **Automatic**: Geen handmatige lead triage meer
- 🎯 **Consistent**: Dezelfde kwalificatie criteria voor alle agents  
- 📊 **Transparent**: Elke progression decision is traceerbaar
- ⚡ **Fast**: Real-time progression tijdens gesprekken
- 🔧 **Flexible**: Uitbreidbaar voor verschillende agent types

**Complete Vision**: For the full sales intelligence platform including buying signals, competitor analysis, sales rep handoff scenarios, and advanced lead data, see `docs/lead-lifecycle-management.md`.

**Next Steps:**
1. Implementeer de **core service** in `packages/core`
2. Integreer in `BaseConversationAgent`
3. Test met `SpinSalesAgent`
4. Monitor progression rates en optimaliseer rules
5. **Phase 2**: Extend met advanced sales intelligence features

**Dit is de foundation voor een truly intelligent sales platform!** 🚀
