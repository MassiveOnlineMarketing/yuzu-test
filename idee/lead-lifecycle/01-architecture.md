# Architecture Overview

**System design & core concepts voor Lead Lifecycle Management**

---

## 🎯 Waarom Lead Lifecycle Management?

### Het Probleem: Handmatige Lead Progressie

In traditionele CRM systemen moet je **handmatig** leads door verschillende fasen bewegen:

```mermaid
graph LR
    A[Website Visitor] --> B[Contact Form]
    B --> C[Sales Rep Review]
    C --> D[Manual Lead Creation]
    D --> E[Manual Qualification]
    E --> F[Manual Opportunity]
```

**Problemen:**
- ⏰ **Vertraging**: Leads worden pas uren/dagen later opgepakt
- 🎯 **Inconsistentie**: Verschillende sales reps gebruiken verschillende criteria
- 📉 **Verlies**: Veel potentiële leads vallen tussen wal en schip
- 💸 **Kosten**: Handmatige triage is duur en foutgevoelig

### Onze Oplossing: AI-Driven Automatische Progressie

Met conversation AI agents die **real-time** leads kunnen kwalificeren en doorsturen:

```mermaid
graph LR
    A[Website Visitor] --> B[AI Conversation]
    B --> C[Real-time Analysis]
    C --> D[Auto Lead Creation]
    D --> E[Auto Qualification]
    E --> F[Auto Opportunity]
    F --> G[Sales Rep Notification]
```

**Voordelen:**
- ⚡ **Instant**: Leads worden binnen seconden gekwalificeerd
- 🎯 **Consistent**: AI gebruikt altijd dezelfde kwalificatie criteria
- 📈 **Hogere Conversie**: Geen leads gaan verloren
- 💰 **Cost Efficient**: Automatisering scheelt 80% handmatig werk

---

## 🏗️ Architectuur Overzicht

### Core Components

```typescript
// Lead Lifecycle Management Architecture
┌─────────────────────────────────────────────────────────────┐
│                    CONVERSATION AI AGENTS                   │
├─────────────────┬─────────────────┬─────────────────────────┤
│   SpinSales     │   Healthcare    │   E-commerce   │   ...  │
│     Agent       │     Agent       │     Agent      │        │
└─────────────────┴─────────────────┴─────────────────────────┘
                           │
                    ILeadProgressionCapable
                           │
┌─────────────────────────────────────────────────────────────┐
│                  LEAD LIFECYCLE SERVICE                     │
├─────────────────────────────────────────────────────────────┤
│  • Contact → Lead Progression                               │
│  • Lead → Opportunity Progression                           │
│  • BANT Qualification Logic                                 │
│  • Scoring & Valuation                                      │
│  • Activity Logging                                         │
└─────────────────────────────────────────────────────────────┘
                           │
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE LAYER                           │
├─────────────────┬─────────────────┬─────────────────────────┤
│    Contacts     │      Leads      │    Opportunities        │
│      Table      │      Table      │       Table             │
└─────────────────┴─────────────────┴─────────────────────────┘
```

### Data Flow

```mermaid
sequenceDiagram
    participant V as Visitor
    participant A as AI Agent
    participant L as Lifecycle Service
    participant D as Database
    participant S as Sales Rep

    V->>A: Starts conversation
    A->>A: Analyzes messages
    A->>L: evaluateLeadProgression()
    L->>D: Check existing contact/lead
    L->>L: Apply progression rules
    L->>D: Create/update records
    L->>A: Return progression result
    A->>S: Notify if opportunity created
    A->>V: Continue conversation
```

---

## 🔌 Interface Definities

### Core Interface

```typescript
export interface ILeadProgressionCapable {
  /**
   * Evalueer en progresseer lead door lifecycle
   */
  evaluateLeadProgression(
    conversationId: ConversationId,
    analysis: MessageAnalysis
  ): Promise<ProgressionResult>;
}
```

### Progression Result

```typescript
export interface ProgressionResult {
  contactToLead?: {
    triggered: boolean;
    leadId?: string;
    reason: string;
    confidence: number;
  };
  leadToOpportunity?: {
    triggered: boolean;
    opportunityId?: string;
    reason: string;
    confidence: number;
    estimatedValue?: number;
  };
  statusUpdates?: Array<{
    entity: 'contact' | 'lead' | 'opportunity';
    field: string;
    oldValue: any;
    newValue: any;
    reason: string;
  }>;
}
```

### Message Analysis

```typescript
export interface MessageAnalysis {
  // Intent classification
  intent: 'discovery' | 'qualification' | 'pricing_inquiry' | 'demo_request' | 'closing' | 'general_inquiry';
  confidence: number; // 0-100

  // Pain points discovered
  painPoints: Array<{
    category: string;
    description: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    confidence: number;
  }>;

  // Lead qualification data
  leadData: {
    company?: string;
    budget?: string;
    timeline?: string;
    decisionMaker?: boolean;
    productInterest?: string[];
  };

  // Conversation metadata
  conversationLength: number;
  currentPhase?: 'situation' | 'problem' | 'implication' | 'need_payoff' | 'closing';

  // Company enrichment (optional)
  companyEnrichment?: CompanyEnrichment;
}
```

---

## 🎯 Core Services

### LeadLifecycleService

```typescript
export interface ILeadLifecycleService {
  // Progression methods
  shouldProgressToLead(contactId: string, analysis: ConversationAnalysis): Promise<boolean>;
  shouldProgressToOpportunity(leadId: string, analysis: ConversationAnalysis): Promise<boolean>;

  // Progression execution
  progressContactToLead(contactId: string, context: ProgressionContext): Promise<Lead>;
  progressLeadToOpportunity(leadId: string, context: OpportunityContext): Promise<Opportunity>;

  // Scoring & valuation
  calculateLeadScore(analysis: ConversationAnalysis): number;
  estimateOpportunityValue(analysis: ConversationAnalysis): number;

  // Activity tracking
  logProgressionActivity(activityData: ActivityData): Promise<Activity>;
}
```

### Context Service

```typescript
export interface IContextService {
  loadContext(conversationId: ConversationId): Promise<ConversationContext>;
  updateContext(conversationId: ConversationId, updates: Partial<ConversationContext>): Promise<void>;

  // Context enrichment
  enrichCompanyData(domain: string): Promise<CompanyEnrichment>;
  detectBuyingSignals(conversationHistory: Message[]): Promise<BuyingSignal[]>;
}
```

---

## 🔄 Lifecycle States

### Contact → Lead → Opportunity Flow

```mermaid
stateDiagram-v2
    [*] --> Contact
    Contact --> Lead : Qualification
    Lead --> Opportunity : BANT Complete
    Lead --> Nurture : Not Ready
    Nurture --> Lead : Re-engaged
    Opportunity --> ClosedWon : Deal Won
    Opportunity --> ClosedLost : Deal Lost
    ClosedWon --> [*]
    ClosedLost --> [*]
```

### Lead Stages

```typescript
type LeadStage =
  | 'discovery'      // Initial conversation, learning about needs
  | 'enrichment'     // Gathering company & contact data
  | 'qualification'  // BANT qualification in progress
  | 'opportunity'    // Converted to opportunity
  | 'proposal'       // Proposal sent
  | 'closed_won'     // Deal won
  | 'closed_lost'    // Deal lost
  | 'nurture'        // Not ready, nurturing
  | 'archived';      // Inactive
```

### Lead Status

```typescript
type LeadStatus =
  | 'new'           // Just created
  | 'contacted'     // First contact made
  | 'responding'    // Actively engaged
  | 'qualified'     // Passed initial qualification
  | 'unqualified'   // Failed qualification
  | 'hot'          // High priority
  | 'warm'         // Medium priority
  | 'cold'         // Low priority
  | 'do_not_contact' // Opt-out
  | 'converted';    // Became opportunity
```

---

## ⚙️ Configuration

### Scoring Profiles

Het systeem ondersteunt verschillende business models via configureerbare scoring profiles:

```typescript
interface ScoringProfile {
  name: string;
  companySizePreference: 'startup' | 'enterprise' | 'mixed';
  fundingStagePreference: 'early' | 'late' | 'mixed';
  customWeights: {
    companySize: Record<string, number>;
    fundingStage: Record<string, number>;
    intentSignals: number;
    // ... more weights
  };
}
```

**Available Profiles:**
- `ENTERPRISE_FOCUSED_PROFILE` - Voor enterprise software
- `STARTUP_FOCUSED_PROFILE` - Voor startup/SMB tools
- `HEALTHCARE_FOCUSED_PROFILE` - Voor healthcare/compliance
- `DEVELOPER_TOOLS_PROFILE` - Voor developer tools

---

## 🚀 Integration Points

### AI Agent Integration

Alle conversation agents implementeren `ILeadProgressionCapable`:

```typescript
export abstract class BaseConversationAgent implements ILeadProgressionCapable {
  protected lifecycleService: LeadLifecycleService;

  async evaluateLeadProgression(
    conversationId: ConversationId,
    analysis: MessageAnalysis
  ): Promise<ProgressionResult> {
    // Implementation in base class
  }
}
```

### CRM Synchronization

```typescript
export interface ICRMSync {
  syncContact(contact: Contact): Promise<string>; // Returns CRM ID
  syncLead(lead: Lead): Promise<string>;
  syncOpportunity(opportunity: Opportunity): Promise<string>;
  syncActivity(activity: Activity): Promise<string>;
}
```

### Webhook Integration

```typescript
export interface WebhookEvents {
  'lead.created': { leadId: string; contactId: string; score: number };
  'opportunity.created': { opportunityId: string; leadId: string; value: number };
  'lead.qualified': { leadId: string; score: number; reason: string };
  'lead.progressed': { leadId: string; fromStage: string; toStage: string };
}
```

---

## 📊 Next Steps

1. **Database Design** - Review [Database Schema](02-database-schema.md)
2. **Business Rules** - Study [Progression Rules](03-progression-rules.md)
3. **Implementation** - Check [Implementation Guide](09-implementation-guide.md)

---

**Continue to:** [Database Schema →](02-database-schema.md)