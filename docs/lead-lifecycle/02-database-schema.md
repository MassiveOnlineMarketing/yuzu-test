# Database Schema Design

**Complete database architectuur voor Lead Lifecycle Management**

---

## 🎯 Waarom Gescheiden Tabellen?

In plaats van alle fasen in één tabel, gebruiken we **gescheiden tabellen** omdat:

1. **Flexibiliteit**: Één persoon kan meerdere leads/opportunities hebben
2. **Performance**: Geoptimaliseerde queries per use case
3. **Data Integriteit**: Verschillende validatie regels per fase
4. **Audit Trail**: Complete geschiedenis van progressie

---

## 📊 Database Relaties

```mermaid
erDiagram
    Contact ||--o{ Lead : "can have multiple"
    Contact ||--o{ Opportunity : "can have multiple"
    Lead ||--o| Opportunity : "can become"
    Lead ||--o{ Activity : "tracks"
    Opportunity ||--o{ Activity : "tracks"
    Contact ||--o{ Activity : "tracks"
    Contact ||--o| CompanyEnrichment : "enriched with"

    Contact {
        string id PK
        string email UK
        string firstName
        string lastName
        string company
        string title
        string crmId
        string crmType
        datetime createdAt
        datetime updatedAt
    }

    Lead {
        string id PK
        string contactId FK
        string stage
        string status
        number score
        number budgetScore
        number authorityScore
        number needScore
        number timelineScore
        json painPoints
        json buyingSignals
        datetime createdAt
        datetime updatedAt
    }

    Opportunity {
        string id PK
        string contactId FK
        string leadId FK
        string name
        number value
        string stage
        number probability
        date expectedCloseDate
        datetime createdAt
        datetime updatedAt
    }

    Activity {
        string id PK
        string contactId FK
        string leadId FK
        string opportunityId FK
        string type
        string category
        string subject
        string status
        datetime createdAt
        datetime updatedAt
    }
```

---

## 1️⃣ Contacts Tabel - Basis Informatie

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

---

## 2️⃣ Leads Tabel - Sales Qualification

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

---

## 3️⃣ Opportunities Tabel - Deal Management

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

---

## 4️⃣ Activities Tabel - Audit Trail

### Hybride Benadering: Master + Detail Tabellen

**Probleem**: Moeten we Activities opsplitsen in meerdere tabellen per activity type?

**Oplossing**: **Hybride benadering** - behoud Activities als master tabel + gespecialiseerde detail tabellen.

**Voordelen:**
- ✅ **Timeline overzicht**: Alle activities samen in chronologische volgorde
- ✅ **Eenvoudige queries**: `SELECT * FROM activities WHERE leadId = ?`
- ✅ **Gespecialiseerde data**: Complex metadata in eigen tabellen
- ✅ **Performance**: Best of both worlds

### Activities Tabel (Master)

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

### Content Activities Detail Tabel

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

### Communication Activities Detail Tabel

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

### Sales Activities Detail Tabel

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

---

## 5️⃣ Company Enrichment Tabel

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

## 📊 Activity Types & Status Definitions

### Activity Types

```typescript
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
  | 'onboarding_started';    // Customer onboarding activities
```

### Activity Status

```typescript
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

### Activity Engagement Scoring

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

---

## 📊 Query Examples

### Timeline View (Simple)

```sql
-- Get all activities for a lead in chronological order
SELECT * FROM activities
WHERE leadId = 'lead_123'
ORDER BY createdAt DESC;
```

### Detailed Content Analysis (Join when needed)

```sql
-- Get content engagement details
SELECT a.*, cad.contentType, cad.engagementData
FROM activities a
LEFT JOIN content_activity_details cad ON a.id = cad.activityId
WHERE a.leadId = 'lead_123'
  AND a.category = 'content'
ORDER BY a.createdAt DESC;
```

### Sales Pipeline Analysis

```sql
-- Get sales progression with financial details
SELECT a.*, sad.proposalValue, sad.approvalStatus
FROM activities a
LEFT JOIN sales_activity_details sad ON a.id = sad.activityId
WHERE a.leadId = 'lead_123'
  AND a.category = 'sales_process'
ORDER BY a.createdAt DESC;
```

### Lead Performance Dashboard

```sql
-- Get lead qualification metrics
SELECT
  l.stage,
  l.status,
  COUNT(*) as lead_count,
  AVG(l.score) as avg_score,
  AVG(l.budgetScore) as avg_budget_score,
  AVG(l.authorityScore) as avg_authority_score,
  AVG(l.needScore) as avg_need_score,
  AVG(l.timelineScore) as avg_timeline_score
FROM leads l
WHERE l.createdAt >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY l.stage, l.status
ORDER BY l.stage, l.status;
```

---

## 🎯 Benefits of This Schema

1. **✅ Separation of Concerns**: Elk tabel heeft een duidelijke verantwoordelijkheid
2. **✅ Scalability**: Kan miljoenen contacts/leads/opportunities aan
3. **✅ Flexibility**: Nieuwe activity types zonder schema changes
4. **✅ Query Performance**: Geoptimaliseerde indexes per use case
5. **✅ Data Integrity**: Foreign key constraints en validation
6. **✅ Audit Trail**: Complete history van alle progressie events
7. **✅ Enrichment Ready**: Rijk company data voor advanced scoring

---

## 📚 Next Steps

1. **Progression Rules** - Study [Progression Rules](03-progression-rules.md)
2. **Scoring Profiles** - Check [Scoring Profiles](04-scoring-profiles.md)
3. **Implementation** - Review [Implementation Guide](09-implementation-guide.md)

---

**Continue to:** [Progression Rules →](03-progression-rules.md)