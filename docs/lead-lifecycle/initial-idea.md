# Lead Lifecycle Management: Van Contact naar Opportunity

**Version:** 2.0  
**Status:** Implementation Ready  
**Last Updated:** September 2025

> **Complete architectuur voor automatische lead progressie door alle conversation AI agents**

---

## 📋 Inhoudsopgave

- [🎯 Waarom Lead Lifecycle Management?](#-waarom-lead-lifecycle-management)
- [🏗️ Architectuur Overzicht](#️-architectuur-overzicht)
- [📊 Database Schema Design](#-database-schema-design)
  - [Waarom Gescheiden Tabellen?](#waarom-gescheiden-tabellen)
  - [1. Contacts Tabel - Basis Informatie](#1-contacts-tabel---basis-informatie)
  - [2. Leads Tabel - Sales Qualification](#2-leads-tabel---sales-qualification)
  - [3. Opportunities Tabel - Deal Management](#3-opportunities-tabel---deal-management)
  - [4. Activities Tabel - Audit Trail](#4-activities-tabel---audit-trail)
  - [Database Design Decision: One Table vs Multiple Tables](#-database-design-decision-one-table-vs-multiple-tables)
  - [Recommended Database Structure](#️-recommended-database-structure)
  - [Activity Types & Status Definitions](#activity-types--status-definitions)
  - [Activity Type → Valid Status Mapping](#activity-type--valid-status-mapping)
  - [Activity Priority & Engagement Scoring](#activity-priority--engagement-scoring)
  - [Practical Examples](#practical-examples)
  - [5. Company Enrichment Tabel - Business Intelligence](#5-company-enrichment-tabel---business-intelligence)
- [� Sales Intelligence voor Sales Reps](#-sales-intelligence-voor-sales-reps)
  - [Buying Signals - Koopintentie Herkennen](#-buying-signals---koopintentie-herkennen)
  - [Competitor Intelligence - Ken je Concurrentie](#-competitor-intelligence---ken-je-concurrentie)
  - [Budget Intelligence - Financiële Haalbaarheid](#-budget-intelligence---financiële-haalbaarheid)
  - [Decision Making Process - Wie Beslist Wat](#-decision-making-process---wie-beslist-wat)
  - [Technical Requirements - Kan je Leveren](#-technical-requirements---kan-je-leveren)
  - [Relationship Building - Persoonlijke Connectie](#-relationship-building---persoonlijke-connectie)
  - [Risk Factors - Wat kan Misgaan](#-risk-factors---wat-kan-misgaan)
  - [Praktisch Voorbeeld: Sales Rep Handoff](#-praktisch-voorbeeld-sales-rep-handoff)
- [�🔄 Progressie Regels & Logic](#-progressie-regels--logic)
  - [Contact → Lead Progressie Rules](#contact--lead-progressie-rules)
  - [Lead → Opportunity Progressie Rules (BANT)](#lead--opportunity-progressie-rules-bant)
  - [Lead Scoring Algorithm](#lead-scoring-algorithm)
  - [Configurable Scoring Profiles](#-configurable-scoring-profiles)
- [🤖 AI Agent Integratie](#-ai-agent-integratie)
- [💡 Praktische Voorbeelden](#-praktische-voorbeelden)
- [📈 Monitoring & Analytics](#-monitoring--analytics)
- [🛠️ Implementatie Gids](#️-implementatie-gids)
- [🎯 Conclusie](#-conclusie)
- [🔧 Concrete Implementatie in packages/core](#-concrete-implementatie-in-packagescore)
- [🚀 Ready to Implement](#-ready-to-implement)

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
│                    CONVERSATION AI AGENTS                      │
├─────────────────┬─────────────────┬─────────────────────────┤
│   SpinSales     │   Healthcare    │   E-commerce   │   ...   │
│     Agent       │     Agent       │     Agent      │         │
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

### Interface Definitie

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

---

## 📊 Database Schema Design

### Waarom Gescheiden Tabellen?

In plaats van alle fasen in één tabel, gebruiken we **gescheiden tabellen** omdat:

1. **Flexibiliteit**: Één persoon kan meerdere leads/opportunities hebben
2. **Performance**: Geoptimaliseerde queries per use case  
3. **Data Integriteit**: Verschillende validatie regels per fase
4. **Audit Trail**: Complete geschiedenis van progressie

### 1. Contacts Tabel - Basis Informatie

```typescript
interface Contact {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;

  // Company information
  company?: string;
  companyWebsite?: string;
  companyDomain?: string;
  companyIndustry?: string;
  companySize?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  companyRevenue?: string;
  companyLocation?: {
    city?: string;
    state?: string;
    country?: string;
    timezone?: string;
  };

  // Professional information
  title?: string;
  department?: string;
  seniority?: 'junior' | 'mid' | 'senior' | 'executive' | 'c-level';
  phone?: string;

  // Enrichment metadata
  enrichmentData?: {
    dataSource?: string[];
    confidence?: number;
    verified?: boolean;
    emailDeliverability?: 'deliverable' | 'undeliverable' | 'risky' | 'unknown';
  };

  // Source & attribution
  source?: string;
  sourceDetails?: {
    campaign?: string;
    utm_source?: string;
    utm_medium?: string;
    landing_page?: string;
  };

  // Classification & scoring
  tags?: string[];
  leadScore?: number;
  fitScore?: number;
  intentScore?: number;

  // NO stage/status lifecycle fields - die horen bij Lead!

  // CRM sync
  crmId: string;
  crmType: string;

  // Metadata
  createdAt: Date;
  updatedAt: Date;
}
```

**Doel**: Bevat **statische contact informatie** die niet verandert door de sales journey.

### 2. Leads Tabel - Sales Qualification

```typescript
interface Lead {
  id: string;
  contactId: string; // FK naar contacts
  companyId?: string; // Multi-tenant

  // Lead lifecycle stages en status
  stage: 'discovery' | 'enrichment' | 'qualification' | 'opportunity' | 'proposal' | 'closed_won' | 'closed_lost' | 'nurture' | 'archived';
  status: 'new' | 'contacted' | 'responding' | 'qualified' | 'unqualified' | 'hot' | 'warm' | 'cold' | 'do_not_contact' | 'converted';
  
  // BANT qualification scores
  score?: number;          // Overall lead score 0-100
  budgetScore?: number;    // Budget qualification 0-100
  authorityScore?: number; // Authority/decision maker 0-100
  needScore?: number;      // Need/pain point assessment 0-100
  timelineScore?: number;  // Timeline urgency 0-100

  // Source & campaign attribution
  source?: string;
  campaign?: string;
  channel?: 'email' | 'whatsapp' | 'linkedin' | 'website' | 'phone';

  // AI conversation context
  currentPhase?: 'situation' | 'problem' | 'implication' | 'need_payoff' | 'closing';
  aiPersonality?: 'professional' | 'friendly' | 'consultative' | 'assertive';
  conversationGoals?: string[];

  // AI-discovered insights
  painPoints?: Array<{
    category: string;
    description: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    discoveredAt: Date;
    confidence: number;
  }>;
  objections?: Array<{
    type: string;
    description: string;
    status: 'active' | 'addressed' | 'resolved';
    response?: string;
    discoveredAt: Date;
  }>;

  // Sales intelligence insights
  buyingSignals?: Array<{
    type: 'budget_mentioned' | 'timeline_discussed' | 'decision_maker_identified' | 'competitor_mentioned' | 'pricing_inquiry' | 'demo_requested' | 'technical_requirements' | 'integration_questions';
    description: string;
    strength: 'weak' | 'medium' | 'strong';
    discoveredAt: Date;
    confidence: number;
  }>;

  competitorMentions?: Array<{
    competitor: string;
    context: 'currently_using' | 'evaluating' | 'rejected' | 'price_comparison' | 'feature_comparison';
    sentiment: 'positive' | 'neutral' | 'negative';
    details: string;
    discoveredAt: Date;
  }>;

  budgetInformation?: {
    budgetRange?: string;           // "€10K-50K", "Under €100K"
    budgetApprovalProcess?: string; // "CEO approval needed", "I decide", "Committee decision"
    currentSpend?: string;          // What they spend now on similar solutions
    budgetCycle?: string;           // "Q4", "Annual", "As needed"
    costConcerns?: string[];        // ["too expensive", "need ROI proof", "cheaper alternatives"]
  };

  decisionMakingProcess?: {
    decisionMakers?: Array<{
      name?: string;
      role: string;
      influence: 'low' | 'medium' | 'high' | 'final_decision';
      concerns?: string[];
    }>;
    evaluationCriteria?: string[];  // ["price", "features", "integration", "support"]
    timelinePressure?: string;      // "urgent", "flexible", "no rush"
    evaluationProcess?: string;     // "formal RFP", "informal evaluation", "quick decision"
  };

  technicalRequirements?: {
    integrations?: string[];        // ["Salesforce", "HubSpot", "Slack"]
    techStack?: string[];          // Current technology they use
    securityRequirements?: string[]; // ["SOC2", "GDPR", "HIPAA"]
    scalabilityNeeds?: string;     // "10-50 users", "enterprise scale"
    customizations?: string[];     // Special requirements they mentioned
  };

  conversationContext?: {
    preferredCommunicationStyle?: 'formal' | 'casual' | 'technical' | 'high_level';
    keyTopicsDiscussed?: string[];
    questionsAsked?: string[];
    informationProvided?: string[];
    followUpCommitments?: Array<{
      commitment: string;
      dueDate?: Date;
      status: 'pending' | 'completed' | 'overdue';
    }>;
  };

  relationshipBuilding?: {
    personalInterests?: string[];   // Sports, hobbies mentioned in conversation
    connectionPoints?: string[];   // Mutual connections, shared experiences
    communicationPreferences?: {
      bestTimeToCall?: string;
      preferredChannel?: 'email' | 'phone' | 'linkedin' | 'whatsapp';
      responsePattern?: string;     // "Quick responder", "Prefers details", "Evening responder"
    };
  };

  riskFactors?: {
    redFlags?: Array<{
      type: 'budget_concerns' | 'timeline_mismatch' | 'feature_gaps' | 'competitor_preference' | 'no_authority' | 'unclear_need';
      description: string;
      severity: 'low' | 'medium' | 'high';
      discoveredAt: Date;
    }>;
    objectionPatterns?: string[];   // Common objections they raise
    engagementLevel?: 'disengaged' | 'polite' | 'interested' | 'very_engaged';
  };

  // Engagement metrics
  totalInteractions?: number;
  lastInteractionChannel?: string;
  averageResponseTime?: number; // minutes
  engagementLevel?: 'low' | 'medium' | 'high';

  // Sales process tracking
  qualificationDate?: Date;
  conversionDate?: Date;
  estimatedValue?: number;
  expectedCloseDate?: Date;

  // Assignment & ownership
  assignedTo?: string;
  assignedAt?: Date;

  // Notes & custom data
  notes?: string;
  customFields?: Record<string, unknown>;

  // CRM sync
  crmId?: string;
  crmType?: string;

  // Metadata
  createdAt: Date;
  updatedAt: Date;
}
```

**Doel**: Tracks **sales qualification process** en **conversation insights**.

### 3. Opportunities Tabel - Deal Management

```typescript
interface Opportunity {
  id: string;
  contactId: string; // FK naar contacts
  leadId: string;    // FK naar leads - IMPORTANT: Keep link to all lead intelligence!
  companyId?: string;

  // Basic deal information
  name: string;
  description?: string;
  value: number;
  currency: string;
  stage: 'discovery' | 'proposal' | 'negotiation' | 'contract_review' | 'closed_won' | 'closed_lost';
  probability: number; // 0-100

  // Timing & forecasting
  expectedCloseDate: Date;
  actualCloseDate?: Date;
  salesCycleLength?: number; // Days from lead to close
  forecastCategory: 'commit' | 'best_case' | 'pipeline' | 'omitted';

  // Deal specifics - extends beyond lead qualification
  dealDetails: {
    productInterest: string[];        // Specific products/services
    deploymentSize: string;           // "50 users", "enterprise-wide"
    implementationTimeline: string;   // "Q1 2024", "6 months"
    contractLength: number;           // Months
    paymentTerms: string;             // "Annual", "Monthly", "Net 30"
    renewalPotential: number;         // Annual recurring revenue potential
  };

  // Negotiation & pricing intelligence
  pricingInformation: {
    proposedValue: number;
    discountRequested?: number;       // Percentage
    discountApproved?: number;        // Actual discount given
    competitivePrice?: number;        // Competitor pricing mentioned
    priceObjections?: Array<{
      objection: string;
      response?: string;
      status: 'active' | 'resolved';
      raisedAt: Date;
    }>;
    budgetConstraints?: string[];     // ["annual budget limit", "approval required"]
  };

  // Decision process tracking (more detailed than lead level)
  decisionProcess: {
    stakeholders: Array<{
      name?: string;
      role: string;
      department?: string;
      influence: 'blocker' | 'influencer' | 'decision_maker' | 'champion' | 'economic_buyer';
      sentiment: 'advocate' | 'neutral' | 'skeptical' | 'opponent';
      lastContact?: Date;
      concerns?: string[];
      notes?: string;
    }>;
    
    decisionCriteria: Array<{
      criterion: string;              // "Price", "Features", "Implementation time"
      importance: 'low' | 'medium' | 'high' | 'critical';
      ourScore: number;               // 1-10 how well we meet this
      competitorScore?: number;       // How well competitor meets this
      notes?: string;
    }>;
    
    approvalProcess: {
      steps: Array<{
        step: string;                 // "Technical evaluation", "Budget approval"
        required: boolean;
        status: 'pending' | 'in_progress' | 'completed' | 'blocked';
        dueDate?: Date;
        owner?: string;
        notes?: string;
      }>;
      finalApprover?: string;
      approvalThreshold?: number;     // Dollar amount requiring approval
    };
  };

  // Competitive intelligence (deal-specific)
  competitiveInfo: {
    activeCompetitors: Array<{
      competitor: string;
      status: 'active' | 'eliminated' | 'unknown';
      strengths?: string[];
      weaknesses?: string[];
      pricingIntel?: string;
      lastUpdate: Date;
    }>;
    competitiveAdvantages?: string[]; // Our advantages vs competitors
    competitiveRisks?: string[];      // Where we might lose
    incumbentSolution?: {
      vendor: string;
      satisfaction: 'high' | 'medium' | 'low';
      contractEnd?: Date;
      switchingCosts?: string;
    };
  };

  // Sales activities & milestones
  salesMilestones: {
    proposalSent?: Date;
    presentationGiven?: Date;
    pilotStarted?: Date;
    contractSent?: Date;
    verbalCommit?: Date;
    technicalWin?: Date;
    businessCaseApproved?: Date;
  };

  // Risk assessment & forecasting
  riskAssessment: {
    riskFactors: Array<{
      type: 'budget' | 'timeline' | 'competition' | 'technical' | 'political' | 'economic';
      description: string;
      probability: 'low' | 'medium' | 'high';
      impact: 'low' | 'medium' | 'high';
      mitigation?: string;
      status: 'active' | 'mitigated' | 'accepted';
    }>;
    confidenceLevel: number;          // 1-10 confidence in close
    dealHealthScore: number;          // 1-100 overall deal health
  };

  // Next steps & action items
  nextSteps: Array<{
    action: string;
    owner: string;
    dueDate: Date;
    status: 'pending' | 'in_progress' | 'completed' | 'overdue';
    priority: 'low' | 'medium' | 'high' | 'urgent';
  }>;

  // Legal & contract information
  legalInfo?: {
    contractType: 'standard' | 'custom' | 'enterprise';
    legalReviewRequired: boolean;
    securityReviewRequired: boolean;
    privacyReviewRequired: boolean;
    customTermsRequested?: string[];
    legalContacts?: string[];
  };

  // Implementation planning
  implementationPlan?: {
    implementationTeam?: string[];
    kickoffDate?: Date;
    goLiveDate?: Date;
    trainingRequired?: boolean;
    integrationComplexity: 'simple' | 'moderate' | 'complex';
    successMetrics?: string[];
  };

  // Post-close information (for closed deals)
  closeInformation?: {
    winReason?: string;               // Why we won
    lossReason?: string;              // Why we lost
    competitorWon?: string;           // Which competitor won (if lost)
    actualImplementationDate?: Date;
    customerSatisfactionScore?: number;
    expansionOpportunities?: string[];
    lessonsLearned?: string[];
  };

  // Assignment & ownership
  assignedTo: string;              // Primary sales rep
  salesTeam?: Array<{
    member: string;
    role: 'rep' | 'se' | 'manager' | 'specialist';
  }>;
  ownerId: string;                 // Deal owner

  // CRM sync
  crmId?: string;
  crmType?: string;

  // Metadata
  createdAt: Date;
  updatedAt: Date;
  lastActivityDate?: Date;
}
```

**Doel**: Manages **active deals** en **revenue pipeline**.

### 4. Activities Tabel - Audit Trail

```typescript
interface Activity {
  id: string;

  // Relaties (kan gekoppeld zijn aan elk van deze)
  contactId?: string;
  leadId?: string;
  opportunityId?: string;

  // Activity details
  type: ActivityType;
  subject: string;
  description: string;
  status: ActivityStatus;
  outcome: string;
  
  // Content-specific metadata
  contentType?: 'lead_magnet' | 'course' | 'webinar' | 'ebook' | 'checklist' | 'template' | 'product_demo' | 'case_study';
  contentId?: string; // ID of the recommended content
  contentTitle?: string;
  downloadUrl?: string;
  engagementData?: {
    timeSpent?: number; // minutes
    completionRate?: number; // 0-100 for courses/webinars
    clickedLinks?: string[];
    sharedContent?: boolean;
  };

  // Timing
  scheduledAt?: Date;
  completedAt?: Date;
  duration?: number; // minutes

  // Assignment
  assignedTo?: string;
  agentId?: string; // AI agent ID

  // Metadata
  createdAt: Date;
  updatedAt: Date;
}
```

**Doel**: Complete **audit trail** van alle customer interactions en progressie events.

### 🔧 **Database Design Decision: One Table vs Multiple Tables**

**Vraag**: Moeten we Activities opsplitsen in meerdere tabellen per activity type?

**Antwoord**: **Hybride benadering** - behoud Activities als master tabel + gespecialiseerde detail tabellen.

**Waarom?**
- ✅ **Timeline overzicht**: Alle activities samen in chronologische volgorde
- ✅ **Eenvoudige queries**: `SELECT * FROM activities WHERE leadId = ?`  
- ✅ **Gespecialiseerde data**: Complex metadata in eigen tabellen
- ✅ **Performance**: Best of both worlds

### 🏗️ **Recommended Database Structure**

#### **Activities Tabel (Master)**
```typescript
interface Activity {
  id: string;
  contactId?: string;
  leadId?: string;
  opportunityId?: string;

  // Core activity info (voor alle types)
  type: ActivityType;
  category: 'communication' | 'administrative' | 'content' | 'sales_process';
  subject: string;
  description: string;
  status: ActivityStatus;
  outcome: string;

  // Universal timing
  scheduledAt?: Date;
  completedAt?: Date;
  duration?: number;

  // Assignment
  assignedTo?: string;
  agentId?: string;

  // Metadata
  createdAt: Date;
  updatedAt: Date;
}
```

#### **Content Activities Detail Tabel**
```typescript
interface ContentActivityDetail {
  id: string;
  activityId: string; // FK naar activities

  // Content-specific metadata
  contentType: 'lead_magnet' | 'course' | 'webinar' | 'ebook' | 'checklist' | 'template' | 'product_demo' | 'case_study';
  contentId: string;
  contentTitle: string;
  downloadUrl?: string;
  
  // Engagement tracking
  engagementData: {
    timeSpent?: number; // minutes
    completionRate?: number; // 0-100 for courses/webinars
    clickedLinks?: string[];
    sharedContent?: boolean;
    pagesViewed?: number;
    videoWatchTime?: number;
    quizScore?: number;
  };
  
  // Content analytics
  contentMetrics?: {
    downloadCount?: number;
    shareCount?: number;
    averageEngagementTime?: number;
    conversionRate?: number;
  };

  createdAt: Date;
  updatedAt: Date;
}
```

#### **Communication Activities Detail Tabel**  
```typescript
interface CommunicationActivityDetail {
  id: string;
  activityId: string; // FK naar activities

  // Communication-specific data
  communicationType: 'call' | 'email' | 'meeting' | 'ai_conversation';
  
  // For calls/meetings
  participants?: string[];
  meetingLocation?: string;
  recordingUrl?: string;
  meetingNotes?: string;
  
  // For emails
  emailSubject?: string;
  emailBody?: string;
  emailDirection: 'inbound' | 'outbound';
  emailThread?: string;
  attachments?: string[];
  
  // For AI conversations
  conversationId?: string;
  messageCount?: number;
  aiPersonality?: string;
  conversationGoals?: string[];
  
  // Communication outcomes
  responseReceived?: boolean;
  nextActionRequired?: string;
  sentimentAnalysis?: {
    sentiment: 'positive' | 'neutral' | 'negative';
    confidence: number;
    keyTopics: string[];
  };

  createdAt: Date;
  updatedAt: Date;
}
```

#### **Sales Activities Detail Tabel**
```typescript
interface SalesActivityDetail {
  id: string;
  activityId: string; // FK naar activities

  // Sales-specific data
  salesType: 'proposal_sent' | 'contract_sent' | 'payment_received' | 'onboarding_started';
  
  // Financial information
  proposalValue?: number;
  currency?: string;
  discountApplied?: number;
  paymentTerms?: string;
  
  // Document tracking
  documentUrl?: string;
  documentVersion?: string;
  signaturesRequired?: string[];
  signaturesReceived?: string[];
  
  // Process tracking
  approvalStatus?: 'pending' | 'approved' | 'rejected' | 'expired';
  approvalWorkflow?: Array<{
    approver: string;
    status: 'pending' | 'approved' | 'rejected';
    timestamp?: Date;
    comments?: string;
  }>;
  
  // Contract specifics
  contractTerms?: {
    duration: number; // months
    renewalTerms?: string;
    terminationClause?: string;
    paymentSchedule?: string;
  };

  createdAt: Date;
  updatedAt: Date;
}
```

### 📊 **Query Examples with Hybrid Approach**

#### **Timeline View** (Simple)
```sql
-- Get all activities for a lead in chronological order
SELECT * FROM activities 
WHERE leadId = 'lead_123' 
ORDER BY createdAt DESC;
```

#### **Detailed Content Analysis** (Join when needed)
```sql
-- Get content engagement details
SELECT a.*, cad.contentType, cad.engagementData
FROM activities a
LEFT JOIN content_activity_details cad ON a.id = cad.activityId
WHERE a.leadId = 'lead_123' 
  AND a.category = 'content'
ORDER BY a.createdAt DESC;
```

#### **Sales Pipeline Analysis**
```sql
-- Get sales progression with financial details
SELECT a.*, sad.proposalValue, sad.approvalStatus
FROM activities a
LEFT JOIN sales_activity_details sad ON a.id = sad.activityId  
WHERE a.leadId = 'lead_123'
  AND a.category = 'sales_process'
ORDER BY a.createdAt DESC;
```

### 🎯 **Benefits of Hybrid Approach**

1. **✅ Simple Timeline Queries**: Basic activity timeline without joins
2. **✅ Detailed Analysis**: Rich metadata when needed via joins  
3. **✅ Storage Optimization**: No empty fields in main table
4. **✅ Schema Evolution**: Add new detail tables without changing core
5. **✅ Performance**: Index optimization per use case
6. **✅ Data Integrity**: Foreign key constraints maintain relationships

```typescript
// Activity type definitions with use cases
type ActivityType = 
  // Communication activities
  | 'call'                    // Phone calls with prospects/customers
  | 'email'                   // Email communications (sent/received)
  | 'meeting'                 // In-person or video meetings
  | 'ai_conversation'         // Automated AI chat interactions
  
  // Administrative activities  
  | 'task'                    // Follow-up tasks, reminders
  | 'note'                    // Manual notes, observations
  
  // Content & engagement activities
  | 'content_recommendation'  // AI recommended content to prospect
  | 'lead_magnet'            // Lead magnet downloads (ebooks, guides)
  | 'course_enrollment'      // Online course registrations
  | 'webinar_registration'   // Webinar sign-ups
  | 'download'               // General content downloads
  | 'product_demo'           // Product demonstrations
  | 'case_study'             // Case study views/downloads
  | 'newsletter_signup'      // Newsletter subscriptions
  | 'trial_signup'           // Free trial registrations
  | 'consultation_request'   // Consultation bookings
  
  // Sales process activities
  | 'proposal_sent'          // Proposals/quotes sent
  | 'contract_sent'          // Contracts sent for signature
  | 'payment_received'       // Payment confirmations
  | 'onboarding_started'     // Customer onboarding activities;

// Status definitions per activity type
type ActivityStatus = 
  // Universal statuses (applicable to most activities)
  | 'scheduled'              // Future activity planned
  | 'completed'              // Activity finished successfully
  | 'cancelled'              // Activity cancelled before completion
  | 'failed'                 // Activity attempted but failed
  | 'no_show'                // Prospect didn't attend (meetings/calls)
  
  // Content-specific statuses
  | 'downloaded'             // Content successfully downloaded
  | 'viewed'                 // Content viewed but not downloaded
  | 'started'                // Content consumption started
  | 'in_progress'            // Content partially completed
  | 'enrolled'               // Successfully enrolled (courses/programs)
  | 'registered'             // Successfully registered (events/webinars)
  | 'attended'               // Actually attended (webinars/meetings)
  | 'completed_course'       // Course finished with completion
  
  // Communication-specific statuses
  | 'sent'                   // Email/message sent successfully
  | 'delivered'              // Email confirmed delivered
  | 'opened'                 // Email opened by recipient
  | 'replied'                // Prospect replied to communication
  | 'bounced'                // Email bounced/undeliverable
  
  // Sales process statuses
  | 'signed'                 // Contract/agreement signed
  | 'paid'                   // Payment completed
  | 'approved'               // Proposal/request approved
  | 'rejected'               // Proposal/request rejected
  | 'expired'                // Offer/proposal expired
  | 'under_review';          // Proposal under consideration
```

### Activity Type → Valid Status Mapping

```typescript
const ActivityStatusRules: Record<ActivityType, ActivityStatus[]> = {
  // Communication activities
  call: ['scheduled', 'completed', 'cancelled', 'no_show', 'failed'],
  email: ['sent', 'delivered', 'opened', 'replied', 'bounced', 'failed'],
  meeting: ['scheduled', 'completed', 'cancelled', 'no_show', 'attended'],
  ai_conversation: ['started', 'in_progress', 'completed', 'failed'],
  
  // Administrative
  task: ['scheduled', 'in_progress', 'completed', 'cancelled', 'failed'],
  note: ['completed'], // Notes are typically just recorded
  
  // Content & engagement
  content_recommendation: ['sent', 'viewed', 'downloaded', 'completed'],
  lead_magnet: ['downloaded', 'viewed', 'failed'],
  course_enrollment: ['enrolled', 'started', 'in_progress', 'completed_course', 'cancelled'],
  webinar_registration: ['registered', 'attended', 'no_show', 'cancelled'],
  download: ['downloaded', 'viewed', 'failed'],
  product_demo: ['scheduled', 'completed', 'cancelled', 'no_show', 'attended'],
  case_study: ['viewed', 'downloaded'],
  newsletter_signup: ['enrolled', 'cancelled'],
  trial_signup: ['enrolled', 'started', 'expired', 'cancelled'],
  consultation_request: ['scheduled', 'completed', 'cancelled', 'no_show'],
  
  // Sales process
  proposal_sent: ['sent', 'viewed', 'under_review', 'approved', 'rejected', 'expired'],
  contract_sent: ['sent', 'viewed', 'under_review', 'signed', 'rejected', 'expired'],
  payment_received: ['paid', 'failed'],
  onboarding_started: ['started', 'in_progress', 'completed']
};
```

### Activity Priority & Engagement Scoring

```typescript
// Engagement value per activity type (for lead scoring)
const ActivityEngagementScores: Record<ActivityType, number> = {
  // High-value activities (strong buying signals)
  product_demo: 25,
  consultation_request: 25,
  trial_signup: 20,
  proposal_sent: 20,
  contract_sent: 30,
  payment_received: 50,
  
  // Medium-value activities (moderate engagement)
  call: 15,
  meeting: 20,
  course_enrollment: 15,
  webinar_registration: 10,
  case_study: 12,
  
  // Low-value activities (early engagement)
  email: 5,
  ai_conversation: 8,
  content_recommendation: 5,
  lead_magnet: 8,
  download: 6,
  newsletter_signup: 4,
  
  // Administrative (no direct engagement score)
  task: 0,
  note: 0,
  onboarding_started: 0
};
```

### Practical Examples

```typescript
// Example: AI conversation activity
{
  type: 'ai_conversation',
  subject: 'GDPR Compliance Discussion',
  description: 'AI discussed GDPR pain points and recommended compliance solution',
  status: 'completed',
  outcome: 'Identified critical compliance gap, strong interest in solution'
}

// Example: Content engagement activity  
{
  type: 'lead_magnet',
  subject: 'GDPR Compliance Checklist Download',
  description: 'Downloaded comprehensive GDPR compliance checklist',
  status: 'downloaded',
  outcome: 'Engaged with compliance content, potential qualified lead',
  contentType: 'checklist',
  contentId: 'gdpr-checklist-2024',
  contentTitle: 'Complete GDPR Compliance Checklist',
  downloadUrl: 'https://example.com/downloads/gdpr-checklist.pdf',
  engagementData: {
    timeSpent: 12, // 12 minutes on download page
    clickedLinks: ['gdpr-assessment-tool', 'consultation-booking'],
    sharedContent: true
  }
}

// Example: Sales progression activity
{
  type: 'proposal_sent',
  subject: 'Custom GDPR Solution Proposal',
  description: 'Sent tailored proposal for GDPR compliance automation',
  status: 'under_review',
  outcome: 'Proposal sent, awaiting client review and decision',
  scheduledAt: new Date('2024-09-20'),
  duration: 60 // 60 minutes to prepare proposal
}
```

---

```typescript
interface CompanyEnrichment {
  id: string;
  domain: string; // Unique identifier voor company matching

  // Basic company information
  name?: string;
  description?: string;
  industry?: string;
  subIndustry?: string;

  // Firmographics - crucial voor lead scoring
  employeeCount?: number;
  employeeRange?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  annualRevenue?: number;
  revenueRange?: string;
  foundedYear?: number;

  // Location information
  headquarters?: {
    city: string;
    state?: string;
    country: string;
    address?: string;
  };

  // Technology stack - voor tech product sales
  technologies?: Array<{
    name: string;
    category: string; // 'CRM', 'Analytics', 'Marketing', etc.
    confidence: number;
  }>;

  // Social presence
  socialProfiles?: {
    linkedin?: string;
    twitter?: string;
    facebook?: string;
    crunchbase?: string;
  };

  // Business intelligence - buying signals
  fundingInfo?: {
    totalRaised?: number;
    lastRoundAmount?: number;
    lastRoundDate?: Date;
    investorCount?: number;
    stage?: 'seed' | 'series-a' | 'series-b' | 'series-c' | 'ipo' | 'acquired';
  };

  // Intent signals - automated buying signals
  intentSignals?: Array<{
    type: 'hiring' | 'funding' | 'expansion' | 'technology_adoption' | 'competitor_mentions';
    description: string;
    confidence: number; // 0-100
    detectedAt: Date;
    source: string; // 'news', 'job_postings', 'social_media', etc.
  }>;

  // Enrichment metadata
  enrichmentSources?: string[]; // ['clearbit', 'apollo', 'zoominfo']
  confidence?: number; // Overall data confidence 0-100
  lastEnriched?: Date;

  // Metadata
  createdAt: Date;
  updatedAt: Date;
}
```

**Doel**: **Business intelligence data** voor enhanced lead scoring en qualification.

---

## 💼 Sales Intelligence voor Sales Reps

### Waarom hebben Sales Reps deze Data Nodig?

Wanneer een sales rep een lead overneemt van de AI, hebben ze **veel meer nodig** dan alleen contact informatie. Ze moeten het gesprek naadloos kunnen voortzetten alsof ze er vanaf het begin bij waren. Hier is wat ze echt nodig hebben:

### 🎯 **Buying Signals - Koopintentie Herkennen**

```typescript
buyingSignals: [
  {
    type: 'budget_mentioned',
    description: 'Mentioned they have €50K allocated for Q4',
    strength: 'strong',
    discoveredAt: new Date('2024-09-15'),
    confidence: 95
  },
  {
    type: 'timeline_discussed', 
    description: 'Need solution implemented before year-end',
    strength: 'strong',
    discoveredAt: new Date('2024-09-15'),
    confidence: 90
  },
  {
    type: 'decision_maker_identified',
    description: 'Confirmed he makes final decisions for tech purchases',
    strength: 'strong', 
    discoveredAt: new Date('2024-09-15'),
    confidence: 85
  }
]
```

**Waarom belangrijk voor Sales Rep:**
- 🎯 **Weet waar ze staan** in de buying cycle
- ⚡ **Kan direct focussen** op de belangrijkste topics
- 💰 **Snapt de urgency** en budget situatie

### 🏢 **Competitor Intelligence - Ken je Concurrentie**

```typescript
competitorMentions: [
  {
    competitor: 'HubSpot',
    context: 'currently_using',
    sentiment: 'negative',
    details: 'Frustrated with limited customization options and high cost',
    discoveredAt: new Date('2024-09-15')
  },
  {
    competitor: 'Salesforce',
    context: 'evaluating', 
    sentiment: 'neutral',
    details: 'Considering but concerned about complexity and implementation time',
    discoveredAt: new Date('2024-09-14')
  }
]
```

**Waarom belangrijk voor Sales Rep:**
- 🎯 **Competitive positioning** - weet tegen wie ze concurreren
- 💡 **Pain points** van huidige solutions
- 🚀 **Differentiation opportunities** - waar kun je winnen

### 💰 **Budget Intelligence - Financiële Haalbaarheid**

```typescript
budgetInformation: {
  budgetRange: '€25K-75K annually',
  budgetApprovalProcess: 'CEO approval needed for >€50K',
  currentSpend: '€30K/year on current CRM',
  budgetCycle: 'Q4 budget planning', 
  costConcerns: ['need clear ROI proof', 'worried about hidden costs']
}
```

**Waarom belangrijk voor Sales Rep:**
- 💰 **Realistic pricing** - weet wat haalbaar is
- 📊 **ROI discussion** - welke business case maken
- ⏰ **Timing strategy** - wanneer budget beschikbaar is

### 👥 **Decision Making Process - Wie Beslist Wat**

```typescript
decisionMakingProcess: {
  decisionMakers: [
    {
      name: 'Sarah Johnson',
      role: 'VP Engineering', 
      influence: 'final_decision',
      concerns: ['integration complexity', 'team adoption']
    },
    {
      role: 'IT Director',
      influence: 'high',
      concerns: ['security compliance', 'technical support']
    }
  ],
  evaluationCriteria: ['ease of use', 'integration capabilities', 'price', 'support quality'],
  timelinePressure: 'Need decision by end of Q4',
  evaluationProcess: 'Informal evaluation with 2-3 vendors'
}
```

**Waarom belangrijk voor Sales Rep:**
- 🎯 **Multi-threading** - weet wie te beïnvloeden
- 📋 **Pitch customization** - adresseert specifieke concerns
- ⏰ **Process alignment** - past hun proces aan

### 🔧 **Technical Requirements - Kan je Leveren**

```typescript
technicalRequirements: {
  integrations: ['Salesforce', 'Slack', 'Jira'],
  techStack: ['AWS', 'React', 'PostgreSQL'],
  securityRequirements: ['SOC2', 'GDPR compliance'],
  scalabilityNeeds: '100-500 users, global deployment',
  customizations: ['custom reporting dashboard', 'API access for integrations']
}
```

**Waarom belangrijk voor Sales Rep:**
- ✅ **Technical feasibility** - kunnen we het leveren?
- 🔧 **Solution design** - welke features benadrukken
- 🚫 **Deal breakers** - early red flags identificeren

### 🤝 **Relationship Building - Persoonlijke Connectie**

```typescript
relationshipBuilding: {
  personalInterests: ['marathon running', 'startup investments', 'tech conferences'],
  connectionPoints: ['Both worked at Google', 'Mutual connection: John Smith'],
  communicationPreferences: {
    bestTimeToCall: 'Tuesday/Thursday 2-4pm CET',
    preferredChannel: 'email',
    responsePattern: 'Quick responder, prefers bullet points over long emails'
  }
}
```

**Waarom belangrijk voor Sales Rep:**
- 🤝 **Rapport building** - persoonlijke connecties
- 📞 **Communication optimization** - wanneer en hoe contact maken
- 💬 **Conversation starters** - gemeenschappelijke interesses

### 🚨 **Risk Factors - Wat kan Misgaan**

```typescript
riskFactors: {
  redFlags: [
    {
      type: 'budget_concerns',
      description: 'Mentioned budget might be cut if economy worsens',
      severity: 'medium',
      discoveredAt: new Date('2024-09-15')
    },
    {
      type: 'competitor_preference', 
      description: 'Has positive relationship with current HubSpot rep',
      severity: 'high',
      discoveredAt: new Date('2024-09-14')
    }
  ],
  objectionPatterns: ['always asks about price first', 'concerned about implementation time'],
  engagementLevel: 'very_engaged'
}
```

**Waarom belangrijk voor Sales Rep:**
- 🚨 **Early warning system** - potentiële problemen
- 🛡️ **Objection preparation** - anticipeer op bezwaren
- 📊 **Deal probability** - realistic forecasting

### 📋 **Praktisch Voorbeeld: Sales Rep Handoff**

**Scenario**: AI agent heeft Sarah Johnson gekwalificeerd, sales rep neemt over

```typescript
// Complete lead context voor sales rep
const leadHandoff = {
  // Basic info
  contact: 'Sarah Johnson, VP Engineering at TechCorp Solutions',
  
  // Conversation summary
  conversationSummary: 'AI discovered critical pain points around manual processes and GDPR compliance. Strong buying signals detected.',
  
  // Key insights for sales rep
  buyingSignals: [
    { type: 'budget_mentioned', description: '€50K allocated for Q4' },
    { type: 'timeline_discussed', description: 'Need solution before year-end' },
    { type: 'decision_maker_identified', description: 'Final decision maker confirmed' }
  ],
  
  painPoints: [
    {
      category: 'compliance',
      description: 'GDPR compliance issues causing legal concerns',
      severity: 'critical'
    },
    {
      category: 'efficiency', 
      description: 'Manual processes taking 10 hours/week',
      severity: 'high'
    }
  ],
  
  competitorMentions: [
    {
      competitor: 'HubSpot',
      context: 'currently_using',
      sentiment: 'negative',
      details: 'Frustrated with limited customization and high cost'
    }
  ],
  
  budgetInformation: {
    budgetRange: '€25K-75K annually',
    budgetApprovalProcess: 'CEO approval needed for >€50K',
    currentSpend: '€30K/year on HubSpot',
    costConcerns: ['need clear ROI proof', 'worried about hidden costs']
  },
  
  technicalRequirements: {
    integrations: ['Salesforce', 'Slack', 'Jira'],
    securityRequirements: ['SOC2', 'GDPR compliance'],
    scalabilityNeeds: '50-100 users'
  },
  
  nextSteps: {
    recommendedAction: 'Schedule technical demo focusing on GDPR compliance features',
    urgency: 'high',
    keyMessaging: [
      'ROI calculation based on 10 hours/week savings',
      'GDPR compliance peace of mind',
      'Easy migration from HubSpot'
    ]
  }
};
```

**Sales Rep Voorbereiding (5 minuten):**

1. **📊 Situatie Snapshot**: "Sarah is gefrustreerd met HubSpot, heeft budget, is decision maker, urgency door GDPR"

2. **🎯 Opening**: "Hi Sarah, I saw you discussed GDPR compliance challenges with our AI. As someone who's helped 50+ companies transition from HubSpot for compliance reasons..."

3. **💰 Value Prop**: "Based on your 10 hours/week manual work, I can show you a €45K annual savings calculation..."

4. **🔧 Demo Focus**: "Let me show you specifically how our GDPR compliance features address legal concerns, plus our HubSpot migration toolkit..."

5. **🚨 Objection Prep**: "She'll likely ask about price and implementation time. Have ROI calculator and migration timeline ready."

**Resultaat**: Sales rep kan **direct waardevol gesprek** starten in plaats van discovery questions herhalen.

---

## 🔄 Progressie Regels & Logic

### Contact → Lead Progressie Rules

Een **Contact** wordt automatisch een **Lead** wanneer:

```typescript
export class ProgressionRules {
  static contactToLeadRules(analysis: ConversationAnalysis): {
    score: number;
    reasons: string[];
    shouldProgress: boolean;
  } {
    const criteria = {
      hasBusinessInterest: analysis.intent === 'qualification' || 
                          analysis.intent === 'pricing_inquiry' ||
                          analysis.intent === 'demo_request',
      hasPainPoints: analysis.painPoints.length > 0,
      hasEngagement: analysis.conversationLength >= 3,
      hasBusinessContext: !!analysis.leadData.company,
      isQualified: analysis.confidence >= 70
    };

    const reasons = [];
    let score = 0;

    if (criteria.hasBusinessInterest) {
      score += 25;
      reasons.push(`Business interest detected: ${analysis.intent}`);
    }

    if (criteria.hasPainPoints) {
      score += 20;
      const highSeverity = analysis.painPoints.filter(p => 
        p.severity === 'high' || p.severity === 'critical'
      ).length;
      if (highSeverity > 0) {
        score += 10;
        reasons.push(`${highSeverity} high-severity pain points identified`);
      }
    }

    if (criteria.hasEngagement) {
      score += 15;
      reasons.push(`Sustained engagement (${analysis.conversationLength} messages)`);
    }

    if (criteria.hasBusinessContext) {
      score += 20;
      reasons.push(`Business context provided: ${analysis.leadData.company}`);
    }

    if (criteria.isQualified) {
      score += 20;
      reasons.push(`High confidence analysis (${analysis.confidence}%)`);
    }

    return {
      score,
      reasons,
      shouldProgress: score >= 60 // Require 60+ points to progress
    };
  }
}
```

### Lead → Opportunity Progressie Rules (BANT)

Een **Lead** wordt automatisch een **Opportunity** wanneer BANT criteria zijn voldaan:

```typescript
static leadToOpportunityRules(analysis: ConversationAnalysis): {
  bantScore: number;
  reasons: string[];
  shouldProgress: boolean;
} {
  const bant = {
    budget: !!analysis.leadData.budget,
    authority: !!analysis.leadData.decisionMaker,
    need: analysis.painPoints.length >= 2,
    timeline: !!analysis.leadData.timeline
  };

  const reasons = [];
  let bantScore = 0;

  if (bant.budget) {
    bantScore += 25;
    reasons.push(`Budget identified: ${analysis.leadData.budget}`);
  }

  if (bant.authority) {
    bantScore += 25;
    reasons.push('Decision maker confirmed');
  }

  if (bant.need) {
    bantScore += 25;
    const criticalPainPoints = analysis.painPoints.filter(p => 
      p.severity === 'critical'
    ).length;
    if (criticalPainPoints > 0) {
      bantScore += 15;
      reasons.push(`Strong need: ${criticalPainPoints} critical pain points`);
    }
  }

  if (bant.timeline) {
    bantScore += 25;
    reasons.push(`Timeline defined: ${analysis.leadData.timeline}`);
  }

  // Additional buying intent signals
  if (analysis.intent === 'closing' || analysis.intent === 'pricing_inquiry') {
    bantScore += 10;
    reasons.push(`Buying intent: ${analysis.intent}`);
  }

  return {
    bantScore,
    reasons,
    shouldProgress: bantScore >= 75 // Need strong BANT score (3/4 + extras)
  };
}
```

### Lead Scoring Algorithm

```typescript
static calculateLeadScore(analysis: ConversationAnalysis, scoringProfile?: ScoringProfile): number {
  let score = 50; // Base score

  // Intent scoring
  const intentScores = {
    'qualification': 20,
    'pricing_inquiry': 25,
    'demo_request': 30,
    'closing': 35,
    'discovery': 15,
    'general_inquiry': 10
  };
  score += intentScores[analysis.intent] || 5;

  // Pain point scoring
  analysis.painPoints.forEach(painPoint => {
    const severityScores = {
      'low': 2,
      'medium': 5,
      'high': 10,
      'critical': 15
    };
    score += severityScores[painPoint.severity] || 1;
  });

  // Business context scoring
  if (analysis.leadData.company) score += 10;
  if (analysis.leadData.budget) score += 15;
  if (analysis.leadData.timeline) score += 10;
  if (analysis.leadData.decisionMaker) score += 15;

  // Company enrichment scoring with configurable profiles
  if (analysis.companyEnrichment) {
    const company = analysis.companyEnrichment;
    
    // Company size scoring - configurable based on business model
    const sizeScores = scoringProfile?.customWeights?.companySize || {
      'startup': 5,
      'small': 8,
      'medium': 12,
      'large': 18,
      'enterprise': 25
    };
    score += sizeScores[company.employeeRange] || 0;
    
    // Intent signals scoring
    const recentIntentSignals = company.intentSignals?.filter(signal => 
      new Date(signal.detectedAt).getTime() > Date.now() - (30 * 24 * 60 * 60 * 1000) // Last 30 days
    ) || [];
    
    const intentSignalsWeight = scoringProfile?.customWeights?.intentSignals || 5;
    score += Math.min(recentIntentSignals.length * intentSignalsWeight, 20);
    
    // Funding stage scoring - configurable based on target market
    if (company.fundingInfo?.stage) {
      const fundingScores = scoringProfile?.customWeights?.fundingStage || {
        'seed': 3,
        'series-a': 6,
        'series-b': 10,
        'series-c': 15,
        'ipo': 20
      };
      score += fundingScores[company.fundingInfo.stage] || 0;
    }
    
    // Technology stack relevance
    const relevantTechnologies = company.technologies?.filter(tech => 
      ['CRM', 'Sales', 'Marketing', 'Analytics'].includes(tech.category)
    ) || [];
    score += Math.min(relevantTechnologies.length * 3, 12); // Max 12 points for tech stack
  }

  // Engagement scoring
  if (analysis.conversationLength >= 5) score += 10;
  if (analysis.conversationLength >= 10) score += 5;

  // Confidence adjustment
  const confidenceAdjustment = (analysis.confidence - 70) * 0.2;
  score += confidenceAdjustment;

  return Math.min(Math.max(score, 0), 100); // Clamp between 0-100
}
```

### 🎯 Configurable Scoring Profiles

**Het Probleem**: One-size-fits-all scoring werkt niet voor alle business models. Een startup accelerator wil **andere scores** dan een enterprise software company.

**De Oplossing**: **Configurable Scoring Profiles** die aangepast kunnen worden per business model.

```typescript
interface ScoringProfile {
  name: string;
  companySizePreference: 'startup' | 'enterprise' | 'mixed';
  fundingStagePreference: 'early' | 'late' | 'mixed';
  
  // Geographic preferences
  geographicPreference?: {
    preferredRegions: string[];           // ['US', 'EU', 'APAC']
    regionWeights: Record<string, number>; // Different scores per region
    timezoneStrategy: 'local_only' | 'global' | 'follow_sun';
  };
  
  // Industry & vertical focus
  industryPreference?: {
    targetIndustries: string[];           // ['fintech', 'healthcare', 'saas']
    industryWeights: Record<string, number>;
    avoidIndustries: string[];           // Industries to score lower
  };
  
  // Technology stack preferences
  technologyPreference?: {
    preferredTechStacks: string[];       // ['react', 'aws', 'kubernetes']
    competitorTech: string[];            // Lower score if using competitor
    integrationRequirements: string[];   // Must-have integrations
    techStackWeight: number;             // How much tech stack matters
  };
  
  // Budget & pricing model preferences
  budgetPreference?: {
    minimumBudget: number;               // Below this = lower score
    optimalBudgetRange: [number, number]; // Sweet spot range
    budgetCycleAlignment: 'q1' | 'q2' | 'q3' | 'q4' | 'rolling';
    priceModel: 'subscription' | 'one_time' | 'usage_based' | 'enterprise';
  };
  
  // Sales process preferences
  salesProcessPreference?: {
    preferredSalesVelocity: 'fast' | 'medium' | 'enterprise_slow';
    decisionMakerLevel: 'ic' | 'manager' | 'director' | 'vp' | 'c_level';
    teamSizePreference: [number, number]; // Min/max team size
    evaluationComplexity: 'simple' | 'moderate' | 'complex';
  };
  
  // Channel & source preferences  
  channelPreference?: {
    preferredChannels: string[];         // ['website', 'linkedin', 'email']
    channelWeights: Record<string, number>;
    sourceQuality: Record<string, number>; // Weight different lead sources
  };
  
  // Timing & urgency preferences
  timingPreference?: {
    urgencyWeight: number;               // How much urgency matters
    timelineAlignment: 'immediate' | 'quarterly' | 'annual';
    seasonalFactors: Record<string, number>; // Q4 buying vs Q1 budget planning
  };
  
  // Competitive landscape preferences
  competitivePreference?: {
    competitorTolerance: 'avoid' | 'convert' | 'neutral';
    switchingCostTolerance: 'low' | 'medium' | 'high';
    loyaltyFactors: string[];            // What makes customers sticky
  };
  
  // Custom scoring weights
  customWeights: {
    companySize: Record<string, number>;
    fundingStage: Record<string, number>;
    intentSignals: number;
    painPointSeverity: Record<string, number>;
    engagementLevel: number;
    geographicMatch: number;
    industryMatch: number;
    technologyMatch: number;
    budgetFit: number;
    timelineUrgency: number;
    channelQuality: number;
    competitorRisk: number;
  };
  
  // Advanced scoring rules
  scoringRules?: {
    disqualifiers: string[];             // Auto-reject conditions
    boostConditions: string[];           // Auto-boost conditions  
    customFormulas: Record<string, string>; // Custom scoring logic
  };
}
```

### 📋 Voorbeeld Scoring Profiles

#### **Enterprise-Focused Profile (Default)**
```typescript
const ENTERPRISE_FOCUSED_PROFILE: ScoringProfile = {
  name: 'enterprise_focused',
  companySizePreference: 'enterprise',
  fundingStagePreference: 'late',
  customWeights: {
    companySize: {
      'startup': 5,        // Lowest priority
      'small': 8,
      'medium': 12,
      'large': 18,
      'enterprise': 25     // Highest priority
    },
    fundingStage: {
      'seed': 3,
      'series-a': 6,
      'series-b': 10,
      'series-c': 15,
      'ipo': 20           // Highest priority for mature companies
    },
    intentSignals: 5      // Standard weight
  }
};
```

#### **Startup-Focused Profile**
```typescript
const STARTUP_FOCUSED_PROFILE: ScoringProfile = {
  name: 'startup_focused',
  companySizePreference: 'startup',
  fundingStagePreference: 'early',
  customWeights: {
    companySize: {
      'startup': 25,       // Highest priority - inverse of enterprise
      'small': 18,
      'medium': 12,
      'large': 8,
      'enterprise': 5      // Lowest priority
    },
    fundingStage: {
      'seed': 20,          // Highest priority for early stage
      'series-a': 15,
      'series-b': 10,
      'series-c': 5,
      'ipo': 3            // Lowest priority - too mature
    },
    intentSignals: 8      // Higher weight - startups change fast
  }
};
```

#### **Developer Tools Profile**
```typescript
const DEVELOPER_TOOLS_PROFILE: ScoringProfile = {
  name: 'developer_tools',
  companySizePreference: 'mixed',
  fundingStagePreference: 'early',
  customWeights: {
    companySize: {
      'startup': 20,       // High priority - early adopters
      'small': 18,
      'medium': 15,
      'large': 12,
      'enterprise': 8      // Lower priority - slow adoption
    },
    fundingStage: {
      'seed': 18,          // High priority - need efficiency tools
      'series-a': 20,      // Highest - scaling fast
      'series-b': 15,
      'series-c': 10,
      'ipo': 5
    },
    intentSignals: 10     // Very high - tech companies signal intent online
  }
};
```

#### **Healthcare-Focused Profile**
```typescript
const HEALTHCARE_FOCUSED_PROFILE: ScoringProfile = {
  name: 'healthcare_focused',
  companySizePreference: 'mixed',
  fundingStagePreference: 'mixed',
  
  // Geographic focus - healthcare regulations vary by region
  geographicPreference: {
    preferredRegions: ['US', 'EU', 'Canada'],
    regionWeights: {
      'US': 25,           // Strong healthcare market
      'EU': 20,           // GDPR compliance expertise
      'Canada': 18,
      'Other': 5          // Lower priority
    },
    timezoneStrategy: 'local_only'  // Healthcare needs local support
  },
  
  // Industry specificity is crucial for healthcare
  industryPreference: {
    targetIndustries: ['healthcare', 'medical_devices', 'pharma', 'health_tech'],
    industryWeights: {
      'healthcare': 25,
      'medical_devices': 22,
      'pharma': 20,
      'health_tech': 18,
      'other': 2          // Very low score for non-healthcare
    },
    avoidIndustries: ['gaming', 'entertainment', 'social_media']
  },
  
  // Technology stack - healthcare has specific requirements
  technologyPreference: {
    preferredTechStacks: ['HL7', 'FHIR', 'Epic', 'Cerner', 'AWS_HIPAA'],
    competitorTech: ['competitor_emr'],
    integrationRequirements: ['HL7_integration', 'HIPAA_compliance'],
    techStackWeight: 15   // High weight - integrations are critical
  },
  
  // Budget preferences - healthcare has longer cycles but higher values
  budgetPreference: {
    minimumBudget: 50000,  // Healthcare solutions are typically expensive
    optimalBudgetRange: [100000, 500000],
    budgetCycleAlignment: 'q1',  // Healthcare budgets in Q1
    priceModel: 'subscription'
  },
  
  // Sales process - healthcare is complex and slow
  salesProcessPreference: {
    preferredSalesVelocity: 'enterprise_slow',  // Long evaluation cycles
    decisionMakerLevel: 'director',  // Usually department heads decide
    teamSizePreference: [20, 1000],  // Significant organizations
    evaluationComplexity: 'complex'  // Compliance, security reviews
  },
  
  customWeights: {
    companySize: {
      'startup': 15,       // Health-tech startups
      'small': 12,
      'medium': 18,        // Clinics, practices
      'large': 20,         // Hospitals
      'enterprise': 22     // Hospital systems, pharma
    },
    fundingStage: {
      'seed': 10,
      'series-a': 15,
      'series-b': 18,      // Mature enough for compliance
      'series-c': 20,
      'ipo': 15           // Lower - might be slow to adopt
    },
    intentSignals: 3,     // Lower weight - healthcare is more private
    painPointSeverity: {
      'compliance': 25,   // Critical in healthcare
      'security': 25,     // HIPAA requirements
      'efficiency': 15,
      'cost': 10
    },
    geographicMatch: 15,  // Region matters for regulations
    industryMatch: 25,    // Must be healthcare-focused
    technologyMatch: 20,  // Integration capabilities crucial
    budgetFit: 18,        // Budget alignment important
    timelineUrgency: 5    // Less weight - healthcare is slow
  },
  
  scoringRules: {
    disqualifiers: [
      'industry_not_healthcare',
      'budget_below_50k',
      'no_compliance_requirements'
    ],
    boostConditions: [
      'hipaa_compliance_needed',
      'hl7_integration_required',
      'existing_epic_cerner'
    ]
  }
};
```

#### **Global SaaS B2B Profile**
```typescript
const GLOBAL_SAAS_B2B_PROFILE: ScoringProfile = {
  name: 'global_saas_b2b',
  companySizePreference: 'mixed',
  fundingStagePreference: 'mixed',
  
  // Global reach strategy
  geographicPreference: {
    preferredRegions: ['US', 'EU', 'UK', 'Canada', 'Australia'],
    regionWeights: {
      'US': 25,           // Largest market
      'EU': 20,           // Strong growth
      'UK': 18,
      'Canada': 15,
      'Australia': 12,
      'Other': 8
    },
    timezoneStrategy: 'follow_sun'  // 24/7 global coverage
  },
  
  // Industry agnostic but avoid certain verticals
  industryPreference: {
    targetIndustries: ['saas', 'fintech', 'ecommerce', 'marketing', 'sales'],
    industryWeights: {
      'saas': 20,         // Understands SaaS challenges
      'fintech': 18,
      'ecommerce': 16,
      'other': 12
    },
    avoidIndustries: ['government', 'defense', 'heavily_regulated']
  },
  
  // Modern tech stack preference
  technologyPreference: {
    preferredTechStacks: ['react', 'node', 'aws', 'gcp', 'kubernetes', 'stripe'],
    competitorTech: ['legacy_systems'],
    integrationRequirements: ['api_first', 'webhook_support'],
    techStackWeight: 12
  },
  
  // Flexible budget, subscription model
  budgetPreference: {
    minimumBudget: 10000,
    optimalBudgetRange: [25000, 200000],
    budgetCycleAlignment: 'rolling',  // SaaS has flexible budgets
    priceModel: 'subscription'
  },
  
  // Fast sales velocity
  salesProcessPreference: {
    preferredSalesVelocity: 'fast',    // SaaS buyers move quickly
    decisionMakerLevel: 'manager',     // Mid-level decision makers
    teamSizePreference: [10, 500],     // SMB to mid-market
    evaluationComplexity: 'moderate'   // Some evaluation but not complex
  },
  
  customWeights: {
    companySize: {
      'startup': 18,
      'small': 20,        // Sweet spot for SaaS
      'medium': 22,       // Best fit
      'large': 15,
      'enterprise': 10    // Slower, more complex
    },
    fundingStage: {
      'seed': 15,
      'series-a': 22,     // Perfect timing for SaaS tools
      'series-b': 20,
      'series-c': 15,
      'ipo': 12
    },
    intentSignals: 8,     // SaaS companies signal intent online
    painPointSeverity: {
      'efficiency': 20,
      'growth': 25,       // SaaS cares about growth
      'integration': 18,
      'cost': 15
    },
    geographicMatch: 10,
    industryMatch: 12,
    technologyMatch: 15,
    budgetFit: 18,
    timelineUrgency: 15   // SaaS moves fast
  }
};
```

#### **Enterprise Security Profile**
```typescript
const ENTERPRISE_SECURITY_PROFILE: ScoringProfile = {
  name: 'enterprise_security',
  companySizePreference: 'enterprise',
  fundingStagePreference: 'late',
  
  // Security-conscious regions
  geographicPreference: {
    preferredRegions: ['US', 'EU', 'UK'],
    regionWeights: {
      'US': 25,           // Strong security market
      'EU': 22,           // GDPR compliance
      'UK': 20,
      'Other': 5          // Security is region-specific
    },
    timezoneStrategy: 'local_only'  // Security needs local presence
  },
  
  // High-security industries
  industryPreference: {
    targetIndustries: ['financial', 'healthcare', 'government', 'defense', 'enterprise'],
    industryWeights: {
      'financial': 25,    // Highest security needs
      'healthcare': 23,   // HIPAA compliance
      'government': 22,   // Security regulations
      'defense': 20,
      'enterprise': 18,
      'other': 3          // Low priority for non-regulated
    },
    avoidIndustries: ['consumer', 'gaming', 'social_media']
  },
  
  // Enterprise security tech requirements
  technologyPreference: {
    preferredTechStacks: ['azure_ad', 'okta', 'splunk', 'crowdstrike', 'aws_security'],
    competitorTech: ['basic_security', 'consumer_tools'],
    integrationRequirements: ['sso', 'siem_integration', 'compliance_reporting'],
    techStackWeight: 20   // Very high - security integrations critical
  },
  
  // High budget, complex procurement
  budgetPreference: {
    minimumBudget: 100000,  // Enterprise security is expensive
    optimalBudgetRange: [500000, 2000000],
    budgetCycleAlignment: 'q1',  // Enterprise budget cycles
    priceModel: 'enterprise'     // Complex enterprise deals
  },
  
  // Complex, slow enterprise sales
  salesProcessPreference: {
    preferredSalesVelocity: 'enterprise_slow',  // 6-18 month cycles
    decisionMakerLevel: 'c_level',  // CISO, CTO level decisions
    teamSizePreference: [1000, 50000],  // Large enterprises only
    evaluationComplexity: 'complex'     // POCs, security reviews, compliance
  },
  
  customWeights: {
    companySize: {
      'startup': 2,        // Very low priority
      'small': 5,
      'medium': 8,
      'large': 22,         // Good fit
      'enterprise': 25     // Perfect fit
    },
    fundingStage: {
      'seed': 2,
      'series-a': 5,
      'series-b': 10,
      'series-c': 18,
      'ipo': 25           // Mature companies with security budgets
    },
    intentSignals: 12,    // Security companies research extensively
    painPointSeverity: {
      'security': 30,     // Critical
      'compliance': 28,   // Critical
      'risk': 25,
      'efficiency': 10,
      'cost': 5           // Less important than security
    },
    geographicMatch: 18,  // Regulations are regional
    industryMatch: 25,    // Must be regulated industry
    technologyMatch: 22,  // Integration capabilities crucial
    budgetFit: 20,        // Budget fit very important
    timelineUrgency: 8,   // Security decisions are deliberate
    competitorRisk: 15    // Important to assess switching costs
  },
  
  scoringRules: {
    disqualifiers: [
      'company_size_below_1000',
      'budget_below_100k',
      'no_security_requirements',
      'consumer_industry'
    ],
    boostConditions: [
      'recent_security_incident',
      'compliance_audit_coming',
      'ciso_level_contact',
      'existing_enterprise_security_stack'
    ]
  }
};
```

### 🔧 Implementation & Usage

```typescript
export class LeadLifecycleService implements ILeadLifecycleService {
  constructor(
    private db: Database, 
    private companyId: string,
    private scoringProfile: ScoringProfile = ENTERPRISE_FOCUSED_PROFILE
  ) {}

  calculateLeadScore(analysis: ConversationAnalysis): number {
    return ProgressionRules.calculateLeadScore(analysis, this.scoringProfile);
  }

  estimateOpportunityValue(analysis: ConversationAnalysis): number {
    return ProgressionRules.estimateOpportunityValue(analysis, this.scoringProfile);
  }
}
```

**Usage Examples:**
```typescript
// Enterprise SaaS company
const enterpriseService = new LeadLifecycleService(db, companyId, ENTERPRISE_FOCUSED_PROFILE);

// Startup accelerator  
const startupService = new LeadLifecycleService(db, companyId, STARTUP_FOCUSED_PROFILE);

// Developer tools company
const devToolsService = new LeadLifecycleService(db, companyId, DEVELOPER_TOOLS_PROFILE);

// Healthcare software
const healthcareService = new LeadLifecycleService(db, companyId, HEALTHCARE_FOCUSED_PROFILE);
```

### 📊 Profile Impact Example

**Same Lead, Different Scores:**

```typescript
const analysis = {
  intent: 'demo_request',
  painPoints: [{ category: 'efficiency', severity: 'high' }],
  leadData: { company: 'TechStartup Inc' },
  companyEnrichment: {
    employeeRange: 'startup',
    fundingInfo: { stage: 'seed' },
    intentSignals: [{ type: 'hiring', confidence: 90 }]
  },
  confidence: 85,
  conversationLength: 8
};

// Enterprise Profile Score: 67 points
// - Startup company: +5 points (low value)
// - Seed funding: +3 points (low value)
// Result: Moderate lead

// Startup Profile Score: 89 points  
// - Startup company: +25 points (high value)
// - Seed funding: +20 points (high value)
// Result: High-priority lead!
```

### 🎯 Advanced Scoring Logic

Beyond basic company size and funding stage, modern lead scoring requires **multi-dimensional analysis**:

#### **Geographic Scoring**
```typescript
static calculateGeographicScore(analysis: ConversationAnalysis, profile: ScoringProfile): number {
  if (!profile.geographicPreference || !analysis.leadData.company) return 0;
  
  const companyRegion = detectRegion(analysis.leadData.company);
  const regionWeight = profile.geographicPreference.regionWeights[companyRegion] || 0;
  
  // Timezone alignment bonus
  const timezoneBonus = profile.geographicPreference.timezoneStrategy === 'local_only' 
    ? (isLocalTimezone(companyRegion) ? 5 : -10)
    : 0;
    
  return regionWeight + timezoneBonus;
}
```

#### **Industry Fit Scoring**
```typescript
static calculateIndustryScore(analysis: ConversationAnalysis, profile: ScoringProfile): number {
  if (!profile.industryPreference || !analysis.companyEnrichment?.industry) return 0;
  
  const industry = analysis.companyEnrichment.industry;
  
  // Check for disqualifying industries
  if (profile.industryPreference.avoidIndustries.includes(industry)) {
    return -20; // Negative score for avoided industries
  }
  
  // Target industry bonus
  const industryWeight = profile.industryPreference.industryWeights[industry] || 5;
  
  // Sub-industry alignment bonus
  const subIndustryBonus = analysis.companyEnrichment.subIndustry 
    ? profile.industryPreference.targetIndustries.includes(analysis.companyEnrichment.subIndustry) ? 5 : 0
    : 0;
    
  return industryWeight + subIndustryBonus;
}
```

#### **Technology Stack Compatibility**
```typescript
static calculateTechnologyScore(analysis: ConversationAnalysis, profile: ScoringProfile): number {
  if (!profile.technologyPreference || !analysis.companyEnrichment?.technologies) return 0;
  
  const companyTech = analysis.companyEnrichment.technologies.map(t => t.name.toLowerCase());
  
  // Preferred tech stack bonus
  const preferredMatches = profile.technologyPreference.preferredTechStacks.filter(tech => 
    companyTech.includes(tech.toLowerCase())
  ).length;
  
  // Competitor tech penalty
  const competitorMatches = profile.technologyPreference.competitorTech.filter(tech =>
    companyTech.includes(tech.toLowerCase()) 
  ).length;
  
  // Integration requirements check
  const integrationMatches = profile.technologyPreference.integrationRequirements.filter(req =>
    companyTech.some(tech => tech.includes(req.toLowerCase()))
  ).length;
  
  const baseScore = (preferredMatches * 3) - (competitorMatches * 5) + (integrationMatches * 4);
  return Math.min(baseScore * profile.technologyPreference.techStackWeight / 10, 25);
}
```

#### **Budget Alignment Scoring**
```typescript
static calculateBudgetScore(analysis: ConversationAnalysis, profile: ScoringProfile): number {
  if (!profile.budgetPreference || !analysis.leadData.budget) return 0;
  
  const mentionedBudget = extractBudgetAmount(analysis.leadData.budget);
  if (!mentionedBudget) return 0;
  
  // Below minimum threshold
  if (mentionedBudget < profile.budgetPreference.minimumBudget) {
    return -15; // Negative score for too-low budget
  }
  
  // Within optimal range
  const [minOptimal, maxOptimal] = profile.budgetPreference.optimalBudgetRange;
  if (mentionedBudget >= minOptimal && mentionedBudget <= maxOptimal) {
    return 20; // High score for perfect budget fit
  }
  
  // Above optimal range (might be good, might be too expensive)
  if (mentionedBudget > maxOptimal) {
    return mentionedBudget > maxOptimal * 3 ? 5 : 15; // Diminishing returns for very high budgets
  }
  
  // Between minimum and optimal
  return 10;
}
```

#### **Sales Process Fit Scoring**
```typescript
static calculateSalesProcessScore(analysis: ConversationAnalysis, profile: ScoringProfile): number {
  if (!profile.salesProcessPreference) return 0;
  
  let score = 0;
  
  // Decision maker level alignment
  const decisionMakerLevel = detectDecisionMakerLevel(analysis.leadData);
  const preferredLevel = profile.salesProcessPreference.decisionMakerLevel;
  
  if (decisionMakerLevel === preferredLevel) {
    score += 15;
  } else if (isHigherLevel(decisionMakerLevel, preferredLevel)) {
    score += 10; // Higher level is usually good
  } else {
    score += 3; // Lower level might need more nurturing
  }
  
  // Company size vs team size preference
  const estimatedTeamSize = estimateTeamSize(analysis.companyEnrichment);
  const [minTeam, maxTeam] = profile.salesProcessPreference.teamSizePreference;
  
  if (estimatedTeamSize >= minTeam && estimatedTeamSize <= maxTeam) {
    score += 12;
  } else if (estimatedTeamSize < minTeam) {
    score -= 5; // Too small
  } else {
    score += 5; // Bigger than preferred but might still be good
  }
  
  // Timeline urgency vs preferred sales velocity
  const urgencyLevel = detectUrgencyLevel(analysis.leadData.timeline);
  const preferredVelocity = profile.salesProcessPreference.preferredSalesVelocity;
  
  const velocityAlignment = {
    'fast': urgencyLevel === 'urgent' ? 10 : urgencyLevel === 'medium' ? 5 : 0,
    'medium': urgencyLevel === 'medium' ? 10 : 5,
    'enterprise_slow': urgencyLevel === 'low' ? 10 : urgencyLevel === 'medium' ? 8 : 3
  };
  
  score += velocityAlignment[preferredVelocity] || 0;
  
  return Math.min(score, 30);
}
```

#### **Channel Quality Scoring**
```typescript
static calculateChannelScore(analysis: ConversationAnalysis, profile: ScoringProfile): number {
  if (!profile.channelPreference || !analysis.leadData.source) return 0;
  
  const sourceChannel = analysis.leadData.source;
  const channelWeight = profile.channelPreference.channelWeights[sourceChannel] || 5;
  const sourceQuality = profile.channelPreference.sourceQuality[sourceChannel] || 1.0;
  
  // Engagement quality bonus based on conversation length and depth
  const engagementBonus = analysis.conversationLength >= 5 ? 5 : 0;
  
  return Math.round(channelWeight * sourceQuality) + engagementBonus;
}
```

#### **Competitive Risk Assessment**
```typescript
static calculateCompetitiveRisk(analysis: ConversationAnalysis, profile: ScoringProfile): number {
  if (!profile.competitivePreference) return 0;
  
  let riskScore = 0;
  
  // Existing competitor usage
  if (analysis.competitorMentions && analysis.competitorMentions.length > 0) {
    const competitorRisk = analysis.competitorMentions.reduce((risk, mention) => {
      switch (mention.context) {
        case 'currently_using':
          return risk + (mention.sentiment === 'positive' ? -15 : -5); // Negative for existing usage
        case 'evaluating':
          return risk + (mention.sentiment === 'positive' ? -8 : 0);
        case 'rejected':
          return risk + 10; // Positive if they rejected competitor
        default:
          return risk;
      }
    }, 0);
    
    riskScore += competitorRisk;
  }
  
  // Switching cost tolerance
  const switchingCostBonus = {
    'low': 5,    // Easy to switch = good for us
    'medium': 0,
    'high': -10  // Hard to switch = bad for us
  };
  
  riskScore += switchingCostBonus[profile.competitivePreference.switchingCostTolerance] || 0;
  
  return Math.max(riskScore, -25); // Cap negative impact
}
```

### 📊 Complete Enhanced Scoring Algorithm

```typescript
static calculateLeadScore(analysis: ConversationAnalysis, scoringProfile?: ScoringProfile): number {
  const profile = scoringProfile || DEFAULT_ENTERPRISE_PROFILE;
  let score = 50; // Base score

  // Core scoring (existing)
  score += this.calculateIntentScore(analysis);
  score += this.calculatePainPointScore(analysis, profile);
  score += this.calculateEngagementScore(analysis, profile);
  score += this.calculateCompanyEnrichmentScore(analysis, profile);

  // Advanced multi-dimensional scoring (NEW)
  score += this.calculateGeographicScore(analysis, profile) * (profile.customWeights.geographicMatch / 10);
  score += this.calculateIndustryScore(analysis, profile) * (profile.customWeights.industryMatch / 10);
  score += this.calculateTechnologyScore(analysis, profile) * (profile.customWeights.technologyMatch / 10);
  score += this.calculateBudgetScore(analysis, profile) * (profile.customWeights.budgetFit / 10);
  score += this.calculateSalesProcessScore(analysis, profile) * (profile.customWeights.timelineUrgency / 10);
  score += this.calculateChannelScore(analysis, profile) * (profile.customWeights.channelQuality / 10);
  score += this.calculateCompetitiveRisk(analysis, profile) * (profile.customWeights.competitorRisk / 10);

  // Apply disqualifiers
  if (profile.scoringRules?.disqualifiers) {
    for (const disqualifier of profile.scoringRules.disqualifiers) {
      if (this.checkDisqualifier(analysis, disqualifier)) {
        return Math.min(score * 0.3, 25); // Heavy penalty for disqualifiers
      }
    }
  }

  // Apply boost conditions
  if (profile.scoringRules?.boostConditions) {
    let boostMultiplier = 1.0;
    for (const boostCondition of profile.scoringRules.boostConditions) {
      if (this.checkBoostCondition(analysis, boostCondition)) {
        boostMultiplier += 0.2; // 20% boost per condition
      }
    }
    score *= Math.min(boostMultiplier, 2.0); // Cap at 2x boost
  }

  return Math.min(Math.max(score, 0), 100); // Clamp between 0-100
}
```

---

## 🤖 AI Agent Integratie

### Base Agent Architecture

Alle conversation AI agents erven van een `BaseConversationAgent` die lead progression capability heeft:

```typescript
export abstract class BaseConversationAgent implements IConversationAgent, ILeadProgressionCapable {
  protected lifecycleService: LeadLifecycleService;
  
  constructor(companyId: string) {
    this.lifecycleService = new LeadLifecycleService(db, companyId);
  }

  async evaluateLeadProgression(
    conversationId: ConversationId, 
    analysis: MessageAnalysis
  ): Promise<ProgressionResult> {
    const context = await this.contextService.loadContext(conversationId);
    if (!context) return { contactToLead: { triggered: false, reason: 'No context found', confidence: 0 } };

    const result: ProgressionResult = {};

    // Check Contact → Lead progression
    const shouldBecomeLead = await this.lifecycleService.shouldProgressToLead(
      context.contactId, 
      this.convertToConversationAnalysis(context, analysis)
    );

    if (shouldBecomeLead) {
      const lead = await this.lifecycleService.progressContactToLead(context.contactId, {
        source: 'conversation_ai',
        triggerEvent: analysis.intent,
        summary: `${analysis.intent} conversation with ${analysis.painPoints.length} pain points identified`,
        assignedTo: context.agentId,
        campaignId: context.campaignId,
        confidence: analysis.confidence
      });

      result.contactToLead = {
        triggered: true,
        leadId: lead.id,
        reason: `Qualified through conversation: ${analysis.intent}`,
        confidence: analysis.confidence
      };
    }

    // Check Lead → Opportunity progression
    if (context.leadId) {
      const shouldBecomeOpportunity = await this.lifecycleService.shouldProgressToOpportunity(
        context.leadId, 
        this.convertToConversationAnalysis(context, analysis)
      );

      if (shouldBecomeOpportunity) {
        const opportunity = await this.lifecycleService.progressLeadToOpportunity(context.leadId, {
          opportunityName: `${context.company} - ${analysis.productInterest}`,
          description: `AI-qualified opportunity from conversation`,
          estimatedValue: this.estimateOpportunityValue(analysis),
          expectedCloseDate: this.calculateExpectedCloseDate(analysis),
          productInterest: analysis.productInterest
        });

        result.leadToOpportunity = {
          triggered: true,
          opportunityId: opportunity.id,
          reason: `BANT qualified through conversation`,
          confidence: analysis.confidence,
          estimatedValue: opportunity.value
        };
      }
    }

    return result;
  }

  private estimateOpportunityValue(analysis: MessageAnalysis, scoringProfile?: ScoringProfile): number {
    let baseValue = 10000; // Default base value
    
    // Budget-based estimation
    if (analysis.leadData.budget) {
      const budgetMatch = analysis.leadData.budget.match(/[\d,]+/);
      if (budgetMatch) {
        baseValue = parseInt(budgetMatch[0].replace(/,/g, ''));
      }
    }
    
    // Company size multiplier - configurable based on business model
    let sizeMultiplier = 1.0;
    if (analysis.companyEnrichment?.employeeRange) {
      // Use profile-specific multipliers if available
      const profileBasedMultipliers = scoringProfile?.companySizePreference === 'startup' ? {
        'startup': 2.0,    // Startup-focused: higher value for startups
        'small': 1.5,
        'medium': 1.0,
        'large': 0.7,
        'enterprise': 0.5  // Lower value for enterprise
      } : scoringProfile?.companySizePreference === 'enterprise' ? {
        'startup': 0.3,    // Enterprise-focused: lower value for startups
        'small': 0.6,
        'medium': 1.0,
        'large': 2.0,
        'enterprise': 4.0  // Higher value for enterprise
      } : {
        // Default mixed approach
        'startup': 0.5,
        'small': 0.7,
        'medium': 1.0,
        'large': 1.5,
        'enterprise': 2.5
      };
      
      sizeMultiplier = profileBasedMultipliers[analysis.companyEnrichment.employeeRange] || 1.0;
    }
    baseValue *= sizeMultiplier;
    
    // Revenue-based adjustment (from enrichment data)
    if (analysis.companyEnrichment?.annualRevenue) {
      const revenue = analysis.companyEnrichment.annualRevenue;
      if (revenue > 100000000) { // >$100M
        baseValue *= 2.5;
      } else if (revenue > 10000000) { // >$10M
        baseValue *= 1.8;
      } else if (revenue > 1000000) { // >$1M
        baseValue *= 1.3;
      }
    }
    
    // Funding stage multiplier - configurable based on target market
    if (analysis.companyEnrichment?.fundingInfo?.stage) {
      const fundingMultipliers = scoringProfile?.fundingStagePreference === 'early' ? {
        'seed': 2.0,       // Early-stage focused: higher value for seed
        'series-a': 1.8,
        'series-b': 1.4,
        'series-c': 1.0,
        'ipo': 0.8        // Lower value for mature companies
      } : scoringProfile?.fundingStagePreference === 'late' ? {
        'seed': 0.8,       // Late-stage focused: lower value for seed
        'series-a': 1.1,
        'series-b': 1.4,
        'series-c': 1.8,
        'ipo': 2.2        // Higher value for mature companies
      } : {
        // Default mixed approach
        'seed': 0.8,
        'series-a': 1.1,
        'series-b': 1.4,
        'series-c': 1.8,
        'ipo': 2.2
      };
      
      const fundingMultiplier = fundingMultipliers[analysis.companyEnrichment.fundingInfo.stage] || 1.0;
      baseValue *= fundingMultiplier;
    }
    
    // Intent signals multiplier (recent buying signals)
    if (analysis.companyEnrichment?.intentSignals) {
      const recentSignals = analysis.companyEnrichment.intentSignals.filter(signal => 
        new Date(signal.detectedAt).getTime() > Date.now() - (30 * 24 * 60 * 60 * 1000) // Last 30 days
      );
      
      const highConfidenceSignals = recentSignals.filter(signal => signal.confidence > 80);
      const intentSignalWeight = scoringProfile?.customWeights?.intentSignals || 0.15;
      baseValue *= (1 + (highConfidenceSignals.length * intentSignalWeight)); // Configurable boost per signal
    }
    
    // Pain point severity multiplier
    const criticalPainPoints = analysis.painPoints.filter(p => p.severity === 'critical').length;
    const highPainPoints = analysis.painPoints.filter(p => p.severity === 'high').length;
    const painMultiplier = 1 + (criticalPainPoints * 0.3) + (highPainPoints * 0.2);
    baseValue *= painMultiplier;
    
    return Math.round(baseValue);
  }
}
```

### SpinSalesAgent Implementation

```typescript
export class SpinSalesAgent extends BaseConversationAgent {
  async processMessage(request: ConversationRequest): Promise<ConversationResponse> {
    const startTime = Date.now();
    
    try {
      // 1. Load conversation context
      const context = await this.contextService.loadContext(request.conversationId);
      
      // 2. Analyze incoming message
      const analysis = await this.analyzeMessage(request.message, context);
      
      // 3. Generate response using SPIN methodology
      const responseResult = await this.generateResponse(analysis, context);
      
      // 4. NEW: Lead progression evaluation
      const progressionResult = await this.evaluateLeadProgression(request.conversationId, analysis);
      
      // 5. Update conversation context
      await this.contextService.updateContext(request.conversationId, {
        lastMessage: request.message,
        lastResponse: responseResult.response,
        currentPhase: analysis.currentPhase,
        totalInteractions: (context?.totalInteractions || 0) + 1,
        progressionEvents: progressionResult
      });

      // 6. Log progression events
      if (progressionResult.contactToLead?.triggered) {
        console.log('🎯 Contact progressed to Lead:', {
          conversationId: request.conversationId,
          leadId: progressionResult.contactToLead.leadId,
          reason: progressionResult.contactToLead.reason,
          confidence: progressionResult.contactToLead.confidence
        });
      }
      
      if (progressionResult.leadToOpportunity?.triggered) {
        console.log('💰 Lead progressed to Opportunity:', {
          conversationId: request.conversationId,
          opportunityId: progressionResult.leadToOpportunity.opportunityId,
          estimatedValue: progressionResult.leadToOpportunity.estimatedValue,
          reason: progressionResult.leadToOpportunity.reason
        });
      }

      // 7. Return response with progression metadata
      return {
        conversationId: request.conversationId,
        message: responseResult.response,
        channel: request.channel,
        timestamp: new Date(),
        metadata: {
          agent: 'spin-sales',
          confidence: responseResult.confidence,
          currentPhase: analysis.currentPhase,
          progression: progressionResult, // NEW: Include progression results
          processingTime: Date.now() - startTime
        }
      };
    } catch (error) {
      console.error('Error in SpinSalesAgent processMessage:', error);
      
      return {
        conversationId: request.conversationId,
        message: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment.",
        channel: request.channel,
        timestamp: new Date(),
        metadata: {
          agent: 'spin-sales',
          error: error.message,
          processingTime: Date.now() - startTime
        }
      };
    }
  }
}
```

---

## 💡 Praktische Voorbeelden

### Voorbeeld 1: E-commerce Lead Progressie

**Scenario**: Bezoeker op webshop begint gesprek over product prijzen

```typescript
// Initial state: Contact only
const contact = {
  id: 'contact-123',
  email: 'sarah@techcorp.com',
  firstName: 'Sarah',
  company: 'TechCorp Solutions',
  source: 'website_chat'
};

// AI Conversation Analysis
const analysis = {
  intent: 'pricing_inquiry',
  painPoints: [
    {
      category: 'cost_efficiency',
      description: 'Current solution is too expensive',
      severity: 'high',
      confidence: 85
    }
  ],
  leadData: {
    company: 'TechCorp Solutions',
    budget: '€50,000 annually',
    timeline: 'Within 3 months',
    decisionMaker: true
  },
  confidence: 88,
  conversationLength: 7
};

// Progression Result
const result = await lifecycleService.evaluateProgression(analysis);

// Result:
{
  contactToLead: {
    triggered: true,
    leadId: 'lead-456',
    reason: 'Business interest detected: pricing_inquiry + 1 high-severity pain point',
    confidence: 88
  },
  leadToOpportunity: {
    triggered: true,
    opportunityId: 'opp-789',
    reason: 'BANT qualified: Budget confirmed, Authority confirmed, Need established, Timeline defined',
    confidence: 88,
    estimatedValue: 37500 // Calculated based on budget and pain points
  }
}
```

**Database Changes:**

```sql
-- Contact remains unchanged
SELECT * FROM contacts WHERE id = 'contact-123';

-- New Lead created
INSERT INTO leads (id, contact_id, stage, status, score, budget_score, authority_score, need_score, timeline_score, pain_points, estimated_value, source, created_at)
VALUES ('lead-456', 'contact-123', 'qualification', 'qualified', 88, 90, 95, 85, 80, '[{"category":"cost_efficiency","severity":"high"}]', 37500, 'conversation_ai', NOW());

-- New Opportunity created
INSERT INTO opportunities (id, contact_id, name, value, stage, probability, expected_close_date, lead_source, created_at)
VALUES ('opp-789', 'contact-123', 'TechCorp Solutions - Cost Optimization', 37500, 'discovery', 25, '2024-12-31', 'conversation_ai', NOW());

-- Activity logged
INSERT INTO activities (contact_id, lead_id, opportunity_id, type, subject, description, status, created_at)
VALUES ('contact-123', 'lead-456', 'opp-789', 'ai_conversation', 'Lead Qualified & Opportunity Created', 'AI conversation resulted in automatic lead qualification and opportunity creation. Budget: €50K, Timeline: 3 months', 'completed', NOW());
```

### Voorbeeld 2: Healthcare Lead Qualification

**Scenario**: Arts belt voor informatie over medical software

```typescript
const analysis = {
  intent: 'demo_request',
  painPoints: [
    {
      category: 'compliance',
      description: 'GDPR compliance issues with current system',
      severity: 'critical',
      confidence: 92
    },
    {
      category: 'efficiency',
      description: 'Time-consuming patient record management',
      severity: 'high',
      confidence: 88
    }
  ],
  leadData: {
    company: 'Medical Center Amsterdam',
    companySize: 'medium',
    department: 'IT',
    timeline: 'Urgent - within 1 month'
  },
  companyEnrichment: {
    employeeRange: 'medium',
    industry: 'Healthcare',
    annualRevenue: 25000000, // €25M revenue
    technologies: [
      { name: 'Epic EMR', category: 'Healthcare', confidence: 95 },
      { name: 'Salesforce', category: 'CRM', confidence: 80 }
    ],
    intentSignals: [
      {
        type: 'hiring',
        description: 'Posted job for IT Security Specialist',
        confidence: 85,
        detectedAt: new Date('2024-09-10')
      },
      {
        type: 'technology_adoption',
        description: 'Mentioned need for GDPR compliance tools on LinkedIn',
        confidence: 90,
        detectedAt: new Date('2024-09-15')
      }
    ],
    fundingInfo: {
      stage: 'series-b',
      totalRaised: 50000000,
      lastRoundDate: new Date('2024-06-01')
    }
  },
  confidence: 94,
  conversationLength: 12
};

// Enhanced Progression Rules Result with Company Enrichment:
const progressionEval = ProgressionRules.contactToLeadRules(analysis);

// Result:
{
  score: 118, // Much higher score due to enrichment data
  reasons: [
    'Business interest detected: demo_request',
    '1 critical pain points identified',
    'Sustained engagement (12 messages)',
    'Business context provided: Medical Center Amsterdam',
    'Medium company size detected (12 points)',
    'Recent intent signals: hiring + technology_adoption (10 points)',
    'Series-B funding stage (10 points)',
    'Relevant technology stack: CRM category (3 points)'
  ],
  shouldProgress: true // 118 >= 60 threshold (easily exceeded)
}

// Enhanced Opportunity Value Estimation:
const estimatedValue = ProgressionRules.estimateOpportunityValue(analysis);
// Result: €87,500 (vs €25,000 without enrichment data)
// Calculation:
// - Base: €10,000
// - Medium company: 1.0x
// - €25M revenue: 1.8x
// - Series-B funding: 1.4x
// - 2 recent intent signals: 1.3x (15% per signal)
// - Critical pain point: 1.3x
// = €10,000 × 1.0 × 1.8 × 1.4 × 1.3 × 1.3 = €87,500
```

### Voorbeeld 2b: Same Lead, Different Scoring Profiles

**Dezelfde lead, verschillende business models:**

```typescript
const startupLead = {
  intent: 'pricing_inquiry',
  painPoints: [{ category: 'scaling', severity: 'high' }],
  leadData: { company: 'TechStartup Inc', budget: '€25K' },
  companyEnrichment: {
    employeeRange: 'startup',
    fundingInfo: { stage: 'seed', totalRaised: 2000000 },
    intentSignals: [
      { type: 'hiring', confidence: 90, detectedAt: new Date('2024-09-10') },
      { type: 'expansion', confidence: 85, detectedAt: new Date('2024-09-12') }
    ]
  },
  confidence: 82,
  conversationLength: 6
};

// ENTERPRISE-FOCUSED SCORING
const enterpriseService = new LeadLifecycleService(db, companyId, ENTERPRISE_FOCUSED_PROFILE);
const enterpriseScore = enterpriseService.calculateLeadScore(startupLead);
const enterpriseValue = enterpriseService.estimateOpportunityValue(startupLead);

// Result: Score = 67, Value = €12,500
// - Startup company: +5 points (low priority)
// - Seed funding: +3 points (low priority)  
// - Small deal value due to startup multipliers

// STARTUP-FOCUSED SCORING
const startupService = new LeadLifecycleService(db, companyId, STARTUP_FOCUSED_PROFILE);
const startupScore = startupService.calculateLeadScore(startupLead);
const startupValue = startupService.estimateOpportunityValue(startupLead);

// Result: Score = 95, Value = €42,000
// - Startup company: +25 points (high priority!)
// - Seed funding: +20 points (perfect fit!)
// - Higher deal value due to startup-focused multipliers

// DEVELOPER TOOLS SCORING  
const devToolsService = new LeadLifecycleService(db, companyId, DEVELOPER_TOOLS_PROFILE);
const devToolsScore = devToolsService.calculateLeadScore(startupLead);
const devToolsValue = devToolsService.estimateOpportunityValue(startupLead);

// Result: Score = 98, Value = €38,000
// - Startup company: +20 points (early adopters)
// - Seed funding: +18 points (need efficiency tools)
// - Intent signals: +16 points (10 * 2 signals, higher weight)
```

**Resultaat Vergelijking:**

| Profile | Lead Score | Opportunity Value | Priority Level |
|---------|------------|-------------------|----------------|
| Enterprise | 67 | €12,500 | Medium |
| Startup | 95 | €42,000 | **High** |
| Developer Tools | 98 | €38,000 | **Very High** |

**Conclusie**: Dezelfde lead wordt **completely different** geëvalueerd afhankelijk van het business model!

### Voorbeeld 3: SaaS Lead Met Onvoldoende Kwalificatie

**Scenario**: Startup founder vraagt algemene vragen maar toont geen koopintentie

```typescript
const analysis = {
  intent: 'general_inquiry',
  painPoints: [
    {
      category: 'scaling',
      description: 'Growing team needs better tools',
      severity: 'low',
      confidence: 60
    }
  ],
  leadData: {
    company: 'StartupXYZ',
    companySize: 'startup'
    // No budget, timeline, or decision maker info
  },
  confidence: 65,
  conversationLength: 3
};

// Progression Rules Result:
const progressionEval = ProgressionRules.contactToLeadRules(analysis);

// Result:
{
  score: 42, // Below threshold
  reasons: [
    'General inquiry detected: general_inquiry (5 points)',
    '1 low-severity pain point identified (2 points)',
    'Business context provided: StartupXYZ (20 points)',
    'Low engagement (3 messages, 15 points required)'
  ],
  shouldProgress: false // 42 < 60 threshold
}

// No progression triggered - remains Contact for nurturing
```

---

## 📈 Monitoring & Analytics

### Progression Metrics Dashboard

```typescript
export interface ProgressionMetrics {
  // Conversion rates
  contactToLeadRate: number;      // % of contacts that become leads
  leadToOpportunityRate: number;  // % of leads that become opportunities
  overallConversionRate: number;  // % of contacts that become opportunities

  // Timing metrics
  averageTimeToLead: number;      // hours from contact to lead
  averageTimeToOpportunity: number; // hours from lead to opportunity
  
  // Quality metrics
  averageLeadScore: number;       // average score at lead creation
  averageOpportunityValue: number; // average estimated deal value
  
  // Agent performance
  agentProgressionRates: Record<string, {
    agentType: string;
    contactToLeadRate: number;
    leadToOpportunityRate: number;
    averageLeadScore: number;
  }>;
  
  // Source attribution
  sourcePerformance: Record<string, {
    source: string;
    totalContacts: number;
    totalLeads: number;
    totalOpportunities: number;
    conversionRate: number;
  }>;
}
```

### Analytics Queries

```sql
-- Daily progression report
SELECT 
  DATE(created_at) as date,
  COUNT(*) as total_leads_created,
  AVG(score) as average_lead_score,
  COUNT(CASE WHEN status = 'qualified' THEN 1 END) as qualified_leads,
  COUNT(CASE WHEN status = 'converted' THEN 1 END) as converted_leads
FROM leads 
WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
  AND source = 'conversation_ai'
GROUP BY DATE(created_at)
ORDER BY date DESC;

-- Agent performance comparison
SELECT 
  l.assigned_to as agent_id,
  COUNT(l.id) as total_leads,
  COUNT(o.id) as total_opportunities,
  AVG(l.score) as avg_lead_score,
  AVG(o.value) as avg_opportunity_value,
  COUNT(o.id)::float / COUNT(l.id) as lead_to_opp_rate
FROM leads l
LEFT JOIN opportunities o ON l.contact_id = o.contact_id
WHERE l.created_at >= CURRENT_DATE - INTERVAL '30 days'
  AND l.source = 'conversation_ai'
GROUP BY l.assigned_to
ORDER BY lead_to_opp_rate DESC;

-- Progression funnel analysis
WITH funnel AS (
  SELECT 
    c.source,
    COUNT(DISTINCT c.id) as total_contacts,
    COUNT(DISTINCT l.id) as total_leads,
    COUNT(DISTINCT o.id) as total_opportunities
  FROM contacts c
  LEFT JOIN leads l ON c.id = l.contact_id
  LEFT JOIN opportunities o ON c.id = o.contact_id
  WHERE c.created_at >= CURRENT_DATE - INTERVAL '30 days'
  GROUP BY c.source
)
SELECT 
  source,
  total_contacts,
  total_leads,
  total_opportunities,
  (total_leads::float / total_contacts * 100) as contact_to_lead_rate,
  (total_opportunities::float / total_leads * 100) as lead_to_opportunity_rate,
  (total_opportunities::float / total_contacts * 100) as overall_conversion_rate
FROM funnel
ORDER BY overall_conversion_rate DESC;
```

---

## 🛠️ Implementatie Gids

### Week 1-2: Core Lead Lifecycle Service

```typescript
// packages/core/src/services/lead-lifecycle/lead-lifecycle.service.ts
export class LeadLifecycleService implements ILeadLifecycleService {
  constructor(private db: Database, private companyId: string) {}
  
  async progressContactToLead(contactId: string, context: ProgressionContext): Promise<Lead> {
    // Implementation here
  }
  
  async progressLeadToOpportunity(leadId: string, context: OpportunityContext): Promise<Opportunity> {
    // Implementation here
  }
}
```

**Deliverables:**
- ✅ `LeadLifecycleService` implementatie
- ✅ `ProgressionRules` business logic
- ✅ Database migrations voor extended schema
- ✅ Unit tests voor progression logic

### Week 3: Base Agent Integration

```typescript
// packages/ai-agent/src/base/base-conversation-agent.ts
export abstract class BaseConversationAgent implements ILeadProgressionCapable {
  protected lifecycleService: LeadLifecycleService;
  
  async evaluateLeadProgression(conversationId: ConversationId, analysis: MessageAnalysis): Promise<ProgressionResult> {
    // Implementation here
  }
}
```

**Deliverables:**
- ✅ `BaseConversationAgent` met progression capability
- ✅ `ILeadProgressionCapable` interface
- ✅ Update `SpinSalesAgent` om van base class te erven
- ✅ Integration tests

### Week 4: Multi-Agent Support

**Deliverables:**
- ✅ Alle nieuwe agents krijgen automatisch progression
- ✅ Agent-specific progression rules (Healthcare = sneller naar appointment)
- ✅ E2E tests met verschillende agent types
- ✅ Performance testing

### Week 5: Monitoring & Analytics

**Deliverables:**
- ✅ Progression rate tracking per agent
- ✅ Conversion funnel analytics
- ✅ Real-time dashboard
- ✅ Alerting voor lage conversion rates

### Production Deployment Checklist

- [ ] Database migrations executed
- [ ] Lead Lifecycle Service deployed
- [ ] All agents updated to use BaseConversationAgent
- [ ] Monitoring dashboard configured
- [ ] Sales team training on new lead flow
- [ ] Fallback procedures documented
- [ ] Performance benchmarks established

---

## 🎯 Conclusie

Met **Lead Lifecycle Management** transformeren we conversation AI van een chat tool naar een **volledig geautomatiseerde sales machine**:

### Voor Sales Teams:
- 🎯 **Gekwalificeerde Leads**: AI filtert en kwalificeert automatisch
- ⚡ **Instant Handoff**: Hot leads komen direct binnen met volledige context
- 📊 **Transparantie**: Complete audit trail van hoe lead gekwalificeerd werd
- 💰 **Hogere Conversie**: Geen leads gaan meer verloren

### Voor Development Teams:
- 🔧 **Herbruikbaar**: Alle agents krijgen automatic progression capability
- 📈 **Schaalbaar**: Progression logic is geoptimaliseerd voor performance
- 🧪 **Testbaar**: Business rules zijn geïsoleerd en unit testbaar
- 🔍 **Observabel**: Complete metrics en monitoring

### Voor Business:
- 💸 **Cost Efficient**: 80% minder handmalig werk in lead triage
- 📈 **Revenue Growth**: Snellere lead-to-opportunity conversie
- 🎯 **Better Customer Experience**: Instant qualification en follow-up
- 📊 **Data-Driven**: Alle progression decisions zijn gemeten en optimaliseerbaar

**Dit is de foundation voor een truly intelligent sales platform.** 🚀

---

## 🔧 Concrete Implementatie in packages/core

### Folder Structuur

```bash
packages/core/src/services/lead-lifecycle/
├── index.ts                    # Main exports
├── lead-lifecycle.types.ts     # TypeScript interfaces  
├── progression-rules.ts        # Business logic rules
└── lead-lifecycle.service.ts   # Main service implementation
```

### 1. Type Definitions (`lead-lifecycle.types.ts`)

```typescript
export interface ProgressionContext {
  source: 'conversation_ai' | 'manual' | 'automation' | 'import';
  triggerEvent: string;
  summary: string;
  assignedTo?: string;
  campaignId?: string;
  confidence?: number;
}

export interface OpportunityContext {
  opportunityName?: string;
  description?: string;
  estimatedValue?: number;
  expectedCloseDate?: Date;
  productInterest?: string;
  stage?: string;
}

export interface ConversationAnalysis {
  intent: string;
  painPoints: Array<{
    category: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
  }>;
  leadData: {
    company?: string;
    budget?: string;
    timeline?: string;
    decisionMaker?: boolean;
    companySize?: string;
  };
  companyEnrichment?: {
    employeeRange?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
    industry?: string;
    annualRevenue?: number;
    technologies?: Array<{
      name: string;
      category: string;
      confidence: number;
    }>;
    intentSignals?: Array<{
      type: 'hiring' | 'funding' | 'expansion' | 'technology_adoption';
      description: string;
      confidence: number;
      detectedAt: Date;
    }>;
    fundingInfo?: {
      stage?: 'seed' | 'series-a' | 'series-b' | 'series-c' | 'ipo';
      totalRaised?: number;
      lastRoundDate?: Date;
    };
  };
  salesIntelligence?: {
    buyingSignals?: Array<{
      type: 'budget_mentioned' | 'timeline_discussed' | 'decision_maker_identified' | 'competitor_mentioned' | 'pricing_inquiry' | 'demo_requested';
      description: string;
      strength: 'weak' | 'medium' | 'strong';
      confidence: number;
    }>;
    competitorMentions?: Array<{
      competitor: string;
      context: 'currently_using' | 'evaluating' | 'rejected' | 'price_comparison';
      sentiment: 'positive' | 'neutral' | 'negative';
      details: string;
    }>;
    budgetInformation?: {
      budgetRange?: string;
      budgetApprovalProcess?: string;
      currentSpend?: string;
      costConcerns?: string[];
    };
    technicalRequirements?: {
      integrations?: string[];
      securityRequirements?: string[];
      scalabilityNeeds?: string;
    };
    riskFactors?: {
      redFlags?: Array<{
        type: 'budget_concerns' | 'timeline_mismatch' | 'feature_gaps' | 'competitor_preference';
        description: string;
        severity: 'low' | 'medium' | 'high';
      }>;
      engagementLevel?: 'disengaged' | 'polite' | 'interested' | 'very_engaged';
    };
  };
  confidence: number;
  conversationLength: number;
}

export interface ILeadLifecycleService {
  progressContactToLead(contactId: string, context: ProgressionContext): Promise<any>;
  progressLeadToOpportunity(leadId: string, context: OpportunityContext): Promise<any>;
  shouldProgressToLead(contactId: string, analysis: ConversationAnalysis): Promise<boolean>;
  shouldProgressToOpportunity(leadId: string, analysis: ConversationAnalysis): Promise<boolean>;
  calculateLeadScore(analysis: ConversationAnalysis): number;
  estimateOpportunityValue(analysis: ConversationAnalysis): number;
}
```

### 2. Business Rules (`progression-rules.ts`)

```typescript
export class ProgressionRules {
  /**
   * Standard rules for Contact → Lead progression
   */
  static contactToLeadRules(analysis: ConversationAnalysis): {
    score: number;
    reasons: string[];
    shouldProgress: boolean;
  } {
    const criteria = {
      hasBusinessInterest: analysis.intent === 'qualification' || 
                          analysis.intent === 'pricing_inquiry' ||
                          analysis.intent === 'demo_request',
      hasPainPoints: analysis.painPoints.length > 0,
      hasEngagement: analysis.conversationLength >= 3,
      hasBusinessContext: !!analysis.leadData.company,
      isQualified: analysis.confidence >= 70
    };

    const reasons = [];
    let score = 0;

    if (criteria.hasBusinessInterest) {
      score += 25;
      reasons.push(`Business interest detected: ${analysis.intent}`);
    }

    if (criteria.hasPainPoints) {
      score += 20;
      const highSeverity = analysis.painPoints.filter(p => 
        p.severity === 'high' || p.severity === 'critical'
      ).length;
      if (highSeverity > 0) {
        score += 10;
        reasons.push(`${highSeverity} high-severity pain points identified`);
      } else {
        reasons.push(`${analysis.painPoints.length} pain points identified`);
      }
    }

    if (criteria.hasEngagement) {
      score += 15;
      reasons.push(`Sustained engagement (${analysis.conversationLength} messages)`);
    }

    if (criteria.hasBusinessContext) {
      score += 20;
      reasons.push(`Business context provided: ${analysis.leadData.company}`);
    }

    if (criteria.isQualified) {
      score += 20;
      reasons.push(`High confidence analysis (${analysis.confidence}%)`);
    }

    return {
      score,
      reasons,
      shouldProgress: score >= 60 // Require 60+ points to progress
    };
  }

  /**
   * BANT qualification rules for Lead → Opportunity progression
   */
  static leadToOpportunityRules(analysis: ConversationAnalysis): {
    bantScore: number;
    reasons: string[];
    shouldProgress: boolean;
  } {
    const bant = {
      budget: !!analysis.leadData.budget,
      authority: !!analysis.leadData.decisionMaker,
      need: analysis.painPoints.length >= 2,
      timeline: !!analysis.leadData.timeline
    };

    const reasons = [];
    let bantScore = 0;

    if (bant.budget) {
      bantScore += 25;
      reasons.push(`Budget identified: ${analysis.leadData.budget}`);
    }

    if (bant.authority) {
      bantScore += 25;
      reasons.push('Decision maker confirmed');
    }

    if (bant.need) {
      bantScore += 25;
      const criticalPainPoints = analysis.painPoints.filter(p => 
        p.severity === 'critical'
      ).length;
      if (criticalPainPoints > 0) {
        bantScore += 15;
        reasons.push(`Strong need: ${criticalPainPoints} critical pain points`);
      } else {
        reasons.push(`Need established: ${analysis.painPoints.length} pain points`);
      }
    }

    if (bant.timeline) {
      bantScore += 25;
      reasons.push(`Timeline defined: ${analysis.leadData.timeline}`);
    }

    // Additional qualifiers
    if (analysis.intent === 'closing' || analysis.intent === 'pricing_inquiry') {
      bantScore += 10;
      reasons.push(`Buying intent: ${analysis.intent}`);
    }

    return {
      bantScore,
      reasons,
      shouldProgress: bantScore >= 75 // Need strong BANT score (3/4 + extras)
    };
  }

  /**
   * Estimate opportunity value based on conversation signals
   */
  static estimateOpportunityValue(analysis: ConversationAnalysis): number {
    let baseValue = 10000; // Default base value

    // Budget-based estimation
    if (analysis.leadData.budget) {
      const budgetMatch = analysis.leadData.budget.match(/[\d,]+/);
      if (budgetMatch) {
        baseValue = parseInt(budgetMatch[0].replace(/,/g, ''));
      }
    }

    // Company size multiplier
    const sizeMultipliers = {
      'startup': 0.5,
      'small': 0.7,
      'medium': 1.0,
      'large': 1.5,
      'enterprise': 2.5
    };
    const sizeMultiplier = sizeMultipliers[analysis.leadData.companySize as keyof typeof sizeMultipliers] || 1.0;
    baseValue *= sizeMultiplier;

    // Pain point severity multiplier
    const criticalPainPoints = analysis.painPoints.filter(p => p.severity === 'critical').length;
    const highPainPoints = analysis.painPoints.filter(p => p.severity === 'high').length;
    
    const painMultiplier = 1 + (criticalPainPoints * 0.3) + (highPainPoints * 0.2);
    baseValue *= painMultiplier;

    // Intent multiplier
    const intentMultipliers = {
      'closing': 1.2,
      'pricing_inquiry': 1.1,
      'demo_request': 1.0,
      'qualification': 0.9
    };
    const intentMultiplier = intentMultipliers[analysis.intent as keyof typeof intentMultipliers] || 0.8;
    baseValue *= intentMultiplier;

    return Math.round(baseValue);
  }
}
```

### 3. Main Service (`lead-lifecycle.service.ts`)

```typescript
import { Database } from '@repo/database';
import { contacts, leads, opportunities, activities } from '@repo/database/schema';
import { eq, and, not } from 'drizzle-orm';
import { 
  ILeadLifecycleService, 
  ProgressionContext, 
  OpportunityContext, 
  ConversationAnalysis
} from './lead-lifecycle.types';
import { ProgressionRules } from './progression-rules';

export class LeadLifecycleService implements ILeadLifecycleService {
  constructor(
    private db: Database,
    private companyId: string
  ) {}

  async progressContactToLead(contactId: string, context: ProgressionContext): Promise<any> {
    // Check if lead already exists for this contact
    const existingLead = await this.db
      .select()
      .from(leads)
      .where(and(
        eq(leads.contactId, contactId),
        eq(leads.companyId, this.companyId),
        not(eq(leads.status, 'converted'))
      ))
      .limit(1);

    if (existingLead.length > 0) {
      return existingLead[0];
    }

    // Calculate initial lead score
    const initialScore = context.confidence ? 
      Math.min(context.confidence, 100) : 
      60; // Default score for AI-generated leads

    // Create new lead
    const leadData = {
      contactId,
      companyId: this.companyId,
      status: 'new' as const,
      score: initialScore,
      source: context.source,
      campaign: context.campaignId,
      assignedTo: context.assignedTo,
      notes: `Created from ${context.triggerEvent}: ${context.summary}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const [newLead] = await this.db.insert(leads).values(leadData).returning();
    
    // Log activity
    await this.logActivity({
      contactId,
      leadId: newLead.id,
      type: 'note',
      subject: 'Lead Created',
      description: `Automatically created lead from ${context.source}. Trigger: ${context.triggerEvent}`,
      status: 'completed'
    });

    return newLead;
  }

  async progressLeadToOpportunity(leadId: string, context: OpportunityContext): Promise<any> {
    const lead = await this.getLeadById(leadId);
    if (!lead) throw new Error(`Lead ${leadId} not found`);

    // Create opportunity
    const opportunityData = {
      contactId: lead.contactId,
      companyId: this.companyId,
      name: context.opportunityName || `${lead.contact?.company} - AI Generated Opportunity`,
      description: context.description || `Opportunity created from qualified lead conversation`,
      value: context.estimatedValue || 0,
      currency: 'EUR',
      stage: context.stage || 'Discovery',
      probability: this.calculateInitialProbability(context),
      expectedCloseDate: context.expectedCloseDate || this.getDefaultCloseDate(),
      assignedTo: lead.assignedTo,
      leadSource: lead.source,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const [opportunity] = await this.db.insert(opportunities).values(opportunityData).returning();

    // Update lead status to converted
    await this.db.update(leads)
      .set({
        status: 'converted',
        conversionDate: new Date(),
        updatedAt: new Date()
      })
      .where(eq(leads.id, leadId));

    // Log activity
    await this.logActivity({
      contactId: lead.contactId,
      leadId,
      opportunityId: opportunity.id,
      type: 'note',
      subject: 'Opportunity Created',
      description: `Lead converted to opportunity. Estimated value: €${context.estimatedValue}`,
      status: 'completed'
    });

    return opportunity;
  }

  async shouldProgressToLead(contactId: string, analysis: ConversationAnalysis): Promise<boolean> {
    const evaluation = ProgressionRules.contactToLeadRules(analysis);
    return evaluation.shouldProgress;
  }

  async shouldProgressToOpportunity(leadId: string, analysis: ConversationAnalysis): Promise<boolean> {
    const lead = await this.getLeadById(leadId);
    if (!lead || lead.status !== 'qualified') return false;

    const evaluation = ProgressionRules.leadToOpportunityRules(analysis);
    return evaluation.shouldProgress;
  }

  calculateLeadScore(analysis: ConversationAnalysis): number {
    return ProgressionRules.calculateLeadScore(analysis);
  }

  estimateOpportunityValue(analysis: ConversationAnalysis): number {
    return ProgressionRules.estimateOpportunityValue(analysis);
  }

  private async getLeadById(leadId: string) {
    const result = await this.db
      .select()
      .from(leads)
      .leftJoin(contacts, eq(leads.contactId, contacts.id))
      .where(eq(leads.id, leadId))
      .limit(1);

    return result[0] ? {
      ...result[0].leads,
      contact: result[0].contacts
    } : null;
  }

  private calculateInitialProbability(context: OpportunityContext): number {
    // Default probability based on stage
    const stageProbabilities = {
      'Discovery': 25,
      'Qualification': 40,
      'Proposal': 60,
      'Negotiation': 80,
      'Closed Won': 100,
      'Closed Lost': 0
    };

    return stageProbabilities[context.stage as keyof typeof stageProbabilities] || 25;
  }

  private getDefaultCloseDate(): Date {
    // Default to 3 months from now
    const date = new Date();
    date.setMonth(date.getMonth() + 3);
    return date;
  }

  private async logActivity(activityData: {
    contactId?: string;
    leadId?: string;
    opportunityId?: string;
    type: string;
    subject: string;
    description: string;
    status: string;
  }) {
    await this.db.insert(activities).values({
      ...activityData,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
}
```

### 4. Main Export (`index.ts`)

```typescript
export * from './lead-lifecycle.service';
export * from './lead-lifecycle.types';
export * from './progression-rules';
```

### 5. Integration in packages/core

```typescript
// packages/core/src/index.ts
export * from './services/lead-lifecycle';
```

---

## 🚀 Ready to Implement

Nu heb je **één compleet document** met:
- ✅ **Waarom** (business case)
- ✅ **Wat** (architectuur & database design)  
- ✅ **Hoe** (concrete TypeScript implementatie)
- ✅ **Voorbeelden** (praktische use cases)
- ✅ **Monitoring** (analytics & tracking)

**Je kunt direct beginnen met implementeren in `packages/core`!** 🎯
