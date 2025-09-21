# Data Model: CRM Lead Lifecycle Management System

**Date**: 2025-09-21
**Purpose**: Define entity structure, relationships, and validation rules
**Based on**: Comprehensive schema from `/idee/lead-lifecycle/02-database-schema.md`

## Architecture Overview

This system uses **separated tables** (Contact → Lead → Opportunity) rather than a single lifecycle table because:

1. **Flexibility**: One person can have multiple leads/opportunities
2. **Performance**: Optimized queries per use case
3. **Data Integrity**: Different validation rules per phase
4. **Audit Trail**: Complete progression history

## Core Entities

### 1. Contact
**Purpose**: Basic contact information with enrichment data - static info that doesn't change through sales journey

```typescript
interface Contact {
  id: string;                          // UUID primary key
  tenant_id: string;                   // Multi-tenant isolation
  email: string;                       // Unique per tenant
  first_name?: string;
  last_name?: string;

  // Company information
  company?: string;
  company_website?: string;
  company_domain?: string;
  company_industry?: string;
  company_size?: CompanySize;
  company_revenue?: string;
  company_location?: {
    city?: string;
    state?: string;
    country?: string;
    timezone?: string;
  };

  // Professional information
  title?: string;
  department?: string;
  seniority?: Seniority;
  phone?: string;

  // Enrichment metadata
  enrichment_data?: {
    data_source?: string[];
    confidence?: number;
    verified?: boolean;
    email_deliverability?: EmailDeliverability;
  };

  // Source & attribution
  source?: string;
  source_details?: {
    campaign?: string;
    utm_source?: string;
    utm_medium?: string;
    landing_page?: string;
  };

  // Classification & scoring
  tags?: string[];
  lead_score?: number;
  fit_score?: number;
  intent_score?: number;

  // CRM sync
  crm_id?: string;
  crm_type?: string;

  // Metadata
  created_at: Date;
  updated_at: Date;

  // Relationships
  leads: Lead[];
  opportunities: Opportunity[];
  activities: Activity[];
  company_enrichment?: CompanyEnrichment;
}

enum CompanySize {
  STARTUP = 'startup',           // 1-10 employees
  SMALL = 'small',               // 11-50 employees
  MEDIUM = 'medium',             // 51-200 employees
  LARGE = 'large',               // 201-1000 employees
  ENTERPRISE = 'enterprise'      // 1000+ employees
}

enum Seniority {
  JUNIOR = 'junior',
  MID = 'mid',
  SENIOR = 'senior',
  EXECUTIVE = 'executive',
  C_LEVEL = 'c_level'
}

enum EmailDeliverability {
  DELIVERABLE = 'deliverable',
  UNDELIVERABLE = 'undeliverable',
  RISKY = 'risky',
  UNKNOWN = 'unknown'
}
```

### 2. Lead
**Purpose**: Sales qualification process and AI conversation insights

```typescript
interface Lead {
  id: string;                          // UUID primary key
  tenant_id: string;                   // Multi-tenant isolation
  contact_id: string;                  // Foreign key to Contact

  // Lead lifecycle stages and status
  stage: LeadStage;
  status: LeadStatus;

  // BANT qualification scores
  score?: number;                      // Overall lead score 0-100
  budget_score?: number;               // Budget qualification 0-100
  authority_score?: number;            // Authority/decision maker 0-100
  need_score?: number;                 // Need/pain point assessment 0-100
  timeline_score?: number;             // Timeline urgency 0-100

  // Source & campaign attribution
  source?: string;
  campaign?: string;
  channel?: CommunicationChannel;

  // AI conversation context
  current_phase?: ConversationPhase;
  ai_personality?: AIPersonality;
  conversation_goals?: string[];

  // AI-discovered insights
  pain_points?: PainPoint[];
  objections?: Objection[];

  // Sales intelligence insights
  buying_signals?: BuyingSignal[];
  competitor_mentions?: CompetitorMention[];

  // BANT details
  budget_information?: {
    budget_range?: string;
    budget_approval_process?: string;
    current_spend?: string;
    budget_cycle?: string;
    cost_concerns?: string[];
  };

  decision_making_process?: {
    decision_makers?: DecisionMaker[];
    evaluation_criteria?: string[];
    timeline_pressure?: string;
    evaluation_process?: string;
  };

  technical_requirements?: {
    integrations?: string[];
    tech_stack?: string[];
    security_requirements?: string[];
    scalability_needs?: string;
    customizations?: string[];
  };

  conversation_context?: {
    preferred_communication_style?: CommunicationStyle;
    key_topics_discussed?: string[];
    questions_asked?: string[];
    information_provided?: string[];
    follow_up_commitments?: FollowUpCommitment[];
  };

  relationship_building?: {
    personal_interests?: string[];
    connection_points?: string[];
    communication_preferences?: {
      best_time_to_call?: string;
      preferred_channel?: CommunicationChannel;
      response_pattern?: string;
    };
  };

  risk_factors?: {
    red_flags?: RiskFactor[];
    objection_patterns?: string[];
    engagement_level?: EngagementLevel;
  };

  // Engagement metrics
  total_interactions?: number;
  last_interaction_channel?: string;
  average_response_time?: number;      // minutes
  engagement_level?: EngagementLevel;

  // Sales process tracking
  qualification_date?: Date;
  conversion_date?: Date;
  estimated_value?: number;
  expected_close_date?: Date;

  // Assignment & ownership
  assigned_to?: string;
  assigned_at?: Date;

  // Notes & custom data
  notes?: string;
  custom_fields?: Record<string, unknown>;

  // CRM sync
  crm_id?: string;
  crm_type?: string;

  // Metadata
  created_at: Date;
  updated_at: Date;

  // Relationships
  contact: Contact;
  opportunities: Opportunity[];
  activities: Activity[];
}

enum LeadStage {
  DISCOVERY = 'discovery',
  ENRICHMENT = 'enrichment',
  QUALIFICATION = 'qualification',
  OPPORTUNITY = 'opportunity',
  PROPOSAL = 'proposal',
  CLOSED_WON = 'closed_won',
  CLOSED_LOST = 'closed_lost',
  NURTURE = 'nurture',
  ARCHIVED = 'archived'
}

enum LeadStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  RESPONDING = 'responding',
  QUALIFIED = 'qualified',
  UNQUALIFIED = 'unqualified',
  HOT = 'hot',
  WARM = 'warm',
  COLD = 'cold',
  DO_NOT_CONTACT = 'do_not_contact',
  CONVERTED = 'converted'
}

enum CommunicationChannel {
  EMAIL = 'email',
  WHATSAPP = 'whatsapp',
  LINKEDIN = 'linkedin',
  WEBSITE = 'website',
  PHONE = 'phone'
}

enum ConversationPhase {
  SITUATION = 'situation',
  PROBLEM = 'problem',
  IMPLICATION = 'implication',
  NEED_PAYOFF = 'need_payoff',
  CLOSING = 'closing'
}

enum AIPersonality {
  PROFESSIONAL = 'professional',
  FRIENDLY = 'friendly',
  CONSULTATIVE = 'consultative',
  ASSERTIVE = 'assertive'
}

enum CommunicationStyle {
  FORMAL = 'formal',
  CASUAL = 'casual',
  TECHNICAL = 'technical',
  HIGH_LEVEL = 'high_level'
}

enum EngagementLevel {
  DISENGAGED = 'disengaged',
  POLITE = 'polite',
  INTERESTED = 'interested',
  VERY_ENGAGED = 'very_engaged'
}
```

### 3. Supporting Lead Types

```typescript
interface PainPoint {
  category: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  discovered_at: Date;
  confidence: number;
}

interface Objection {
  type: string;
  description: string;
  status: 'active' | 'addressed' | 'resolved';
  response?: string;
  discovered_at: Date;
}

interface BuyingSignal {
  type: 'budget_mentioned' | 'timeline_discussed' | 'decision_maker_identified' |
        'competitor_mentioned' | 'pricing_inquiry' | 'demo_requested' |
        'technical_requirements' | 'integration_questions';
  description: string;
  strength: 'weak' | 'medium' | 'strong';
  discovered_at: Date;
  confidence: number;
}

interface CompetitorMention {
  competitor: string;
  context: 'currently_using' | 'evaluating' | 'rejected' | 'price_comparison' | 'feature_comparison';
  sentiment: 'positive' | 'neutral' | 'negative';
  details: string;
  discovered_at: Date;
}

interface DecisionMaker {
  name?: string;
  role: string;
  influence: 'low' | 'medium' | 'high' | 'final_decision';
  concerns?: string[];
}

interface FollowUpCommitment {
  commitment: string;
  due_date?: Date;
  status: 'pending' | 'completed' | 'overdue';
}

interface RiskFactor {
  type: 'budget_concerns' | 'timeline_mismatch' | 'feature_gaps' |
        'competitor_preference' | 'no_authority' | 'unclear_need';
  description: string;
  severity: 'low' | 'medium' | 'high';
  discovered_at: Date;
}
```

### 4. Opportunity
**Purpose**: Active deal management and revenue pipeline

```typescript
interface Opportunity {
  id: string;                          // UUID primary key
  tenant_id: string;                   // Multi-tenant isolation
  contact_id: string;                  // FK to Contact
  lead_id: string;                     // FK to Lead - IMPORTANT: Keep link to all lead intelligence!

  // Basic deal information
  name: string;
  description?: string;
  value: number;
  currency: string;
  stage: OpportunityStage;
  probability: number;                 // 0-100

  // Timing & forecasting
  expected_close_date: Date;
  actual_close_date?: Date;
  sales_cycle_length?: number;         // Days from lead to close
  forecast_category: ForecastCategory;

  // Deal specifics - extends beyond lead qualification
  deal_details: {
    product_interest: string[];
    deployment_size: string;
    implementation_timeline: string;
    contract_length: number;            // Months
    payment_terms: string;
    renewal_potential: number;          // Annual recurring revenue potential
  };

  // Negotiation & pricing intelligence
  pricing_information: {
    proposed_value: number;
    discount_requested?: number;        // Percentage
    discount_approved?: number;         // Actual discount given
    competitive_price?: number;         // Competitor pricing mentioned
    price_objections?: PriceObjection[];
    budget_constraints?: string[];
  };

  // Decision process tracking (more detailed than lead level)
  decision_process: {
    stakeholders: OpportunityStakeholder[];
    decision_criteria: DecisionCriterion[];
    approval_process: {
      steps: ApprovalStep[];
      final_approver?: string;
      approval_threshold?: number;      // Dollar amount requiring approval
    };
  };

  // Competitive intelligence (deal-specific)
  competitive_info: {
    active_competitors: Competitor[];
    competitive_advantages?: string[];
    competitive_risks?: string[];
    incumbent_solution?: {
      vendor: string;
      satisfaction: 'high' | 'medium' | 'low';
      contract_end?: Date;
      switching_costs?: string;
    };
  };

  // Sales activities & milestones
  sales_milestones: {
    proposal_sent?: Date;
    presentation_given?: Date;
    pilot_started?: Date;
    contract_sent?: Date;
    verbal_commit?: Date;
    technical_win?: Date;
    business_case_approved?: Date;
  };

  // Risk assessment & forecasting
  risk_assessment: {
    risk_factors: OpportunityRiskFactor[];
    confidence_level: number;           // 1-10 confidence in close
    deal_health_score: number;          // 1-100 overall deal health
  };

  // Next steps & action items
  next_steps: NextStep[];

  // Legal & contract information
  legal_info?: {
    contract_type: 'standard' | 'custom' | 'enterprise';
    legal_review_required: boolean;
    security_review_required: boolean;
    privacy_review_required: boolean;
    custom_terms_requested?: string[];
    legal_contacts?: string[];
  };

  // Implementation planning
  implementation_plan?: {
    implementation_team?: string[];
    kickoff_date?: Date;
    go_live_date?: Date;
    training_required?: boolean;
    integration_complexity: 'simple' | 'moderate' | 'complex';
    success_metrics?: string[];
  };

  // Post-close information (for closed deals)
  close_information?: {
    win_reason?: string;
    loss_reason?: string;
    competitor_won?: string;
    actual_implementation_date?: Date;
    customer_satisfaction_score?: number;
    expansion_opportunities?: string[];
    lessons_learned?: string[];
  };

  // Assignment & ownership
  assigned_to: string;                 // Primary sales rep
  sales_team?: SalesTeamMember[];
  owner_id: string;                    // Deal owner

  // CRM sync
  crm_id?: string;
  crm_type?: string;

  // Metadata
  created_at: Date;
  updated_at: Date;
  last_activity_date?: Date;

  // Relationships
  lead: Lead;
  contact: Contact;
  activities: Activity[];
}

enum OpportunityStage {
  DISCOVERY = 'discovery',
  PROPOSAL = 'proposal',
  NEGOTIATION = 'negotiation',
  CONTRACT_REVIEW = 'contract_review',
  CLOSED_WON = 'closed_won',
  CLOSED_LOST = 'closed_lost'
}

enum ForecastCategory {
  COMMIT = 'commit',
  BEST_CASE = 'best_case',
  PIPELINE = 'pipeline',
  OMITTED = 'omitted'
}
```

### 5. Supporting Opportunity Types

```typescript
interface PriceObjection {
  objection: string;
  response?: string;
  status: 'active' | 'resolved';
  raised_at: Date;
}

interface OpportunityStakeholder {
  name?: string;
  role: string;
  department?: string;
  influence: 'blocker' | 'influencer' | 'decision_maker' | 'champion' | 'economic_buyer';
  sentiment: 'advocate' | 'neutral' | 'skeptical' | 'opponent';
  last_contact?: Date;
  concerns?: string[];
  notes?: string;
}

interface DecisionCriterion {
  criterion: string;
  importance: 'low' | 'medium' | 'high' | 'critical';
  our_score: number;                   // 1-10 how well we meet this
  competitor_score?: number;           // How well competitor meets this
  notes?: string;
}

interface ApprovalStep {
  step: string;
  required: boolean;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  due_date?: Date;
  owner?: string;
  notes?: string;
}

interface Competitor {
  competitor: string;
  status: 'active' | 'eliminated' | 'unknown';
  strengths?: string[];
  weaknesses?: string[];
  pricing_intel?: string;
  last_update: Date;
}

interface OpportunityRiskFactor {
  type: 'budget' | 'timeline' | 'competition' | 'technical' | 'political' | 'economic';
  description: string;
  probability: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high';
  mitigation?: string;
  status: 'active' | 'mitigated' | 'accepted';
}

interface NextStep {
  action: string;
  owner: string;
  due_date: Date;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

interface SalesTeamMember {
  member: string;
  role: 'rep' | 'se' | 'manager' | 'specialist';
}
```

### 6. Activity System (Hybrid Approach)

**Master Activities Table** - Timeline overview of all activities:

```typescript
interface Activity {
  id: string;                          // UUID primary key
  tenant_id: string;                   // Multi-tenant isolation
  contact_id?: string;                 // Polymorphic entity association
  lead_id?: string;
  opportunity_id?: string;

  // Core activity info (for all types)
  type: ActivityType;
  category: ActivityCategory;
  subject: string;
  description: string;
  status: ActivityStatus;
  outcome: string;

  // Universal timing
  scheduled_at?: Date;
  completed_at?: Date;
  duration?: number;

  // Assignment
  assigned_to?: string;
  agent_id?: string;

  // Metadata
  created_at: Date;
  updated_at: Date;

  // Relationships
  contact?: Contact;
  lead?: Lead;
  opportunity?: Opportunity;
  content_details?: ContentActivityDetail;
  communication_details?: CommunicationActivityDetail;
  sales_details?: SalesActivityDetail;
}

enum ActivityCategory {
  COMMUNICATION = 'communication',
  ADMINISTRATIVE = 'administrative',
  CONTENT = 'content',
  SALES_PROCESS = 'sales_process'
}
```

**Detail Tables** for specialized activity data:

```typescript
interface ContentActivityDetail {
  id: string;
  activity_id: string;                 // FK to activities

  // Content-specific metadata
  content_type: ContentType;
  content_id: string;
  content_title: string;
  download_url?: string;

  // Engagement tracking
  engagement_data: {
    time_spent?: number;               // minutes
    completion_rate?: number;          // 0-100 for courses/webinars
    clicked_links?: string[];
    shared_content?: boolean;
    pages_viewed?: number;
    video_watch_time?: number;
    quiz_score?: number;
  };

  // Content analytics
  content_metrics?: {
    download_count?: number;
    share_count?: number;
    average_engagement_time?: number;
    conversion_rate?: number;
  };

  created_at: Date;
  updated_at: Date;
}

interface CommunicationActivityDetail {
  id: string;
  activity_id: string;                 // FK to activities

  // Communication-specific data
  communication_type: CommunicationType;

  // For calls/meetings
  participants?: string[];
  meeting_location?: string;
  recording_url?: string;
  meeting_notes?: string;

  // For emails
  email_subject?: string;
  email_body?: string;
  email_direction: 'inbound' | 'outbound';
  email_thread?: string;
  attachments?: string[];

  // For AI conversations
  conversation_id?: string;
  message_count?: number;
  ai_personality?: string;
  conversation_goals?: string[];

  // Communication outcomes
  response_received?: boolean;
  next_action_required?: string;
  sentiment_analysis?: {
    sentiment: 'positive' | 'neutral' | 'negative';
    confidence: number;
    key_topics: string[];
  };

  created_at: Date;
  updated_at: Date;
}

interface SalesActivityDetail {
  id: string;
  activity_id: string;                 // FK to activities

  // Sales-specific data
  sales_type: SalesType;

  // Financial information
  proposal_value?: number;
  currency?: string;
  discount_applied?: number;
  payment_terms?: string;

  // Document tracking
  document_url?: string;
  document_version?: string;
  signatures_required?: string[];
  signatures_received?: string[];

  // Process tracking
  approval_status?: ApprovalStatus;
  approval_workflow?: ApprovalWorkflow[];

  // Contract specifics
  contract_terms?: {
    duration: number;                  // months
    renewal_terms?: string;
    termination_clause?: string;
    payment_schedule?: string;
  };

  created_at: Date;
  updated_at: Date;
}
```

### 7. Company Enrichment

```typescript
interface CompanyEnrichment {
  id: string;
  domain: string;                      // Unique identifier for company matching

  // Basic company information
  name?: string;
  description?: string;
  industry?: string;
  sub_industry?: string;

  // Firmographics - crucial for lead scoring
  employee_count?: number;
  employee_range?: CompanySize;
  annual_revenue?: number;
  revenue_range?: string;
  founded_year?: number;

  // Location information
  headquarters?: {
    city: string;
    state?: string;
    country: string;
    address?: string;
  };

  // Technology stack - for tech product sales
  technologies?: Technology[];

  // Social presence
  social_profiles?: {
    linkedin?: string;
    twitter?: string;
    facebook?: string;
    crunchbase?: string;
  };

  // Business intelligence - buying signals
  funding_info?: {
    total_raised?: number;
    last_round_amount?: number;
    last_round_date?: Date;
    investor_count?: number;
    stage?: FundingStage;
  };

  // Intent signals - automated buying signals
  intent_signals?: IntentSignal[];

  // Enrichment metadata
  enrichment_sources?: string[];       // ['clearbit', 'apollo', 'zoominfo']
  confidence?: number;                 // Overall data confidence 0-100
  last_enriched?: Date;

  // Metadata
  created_at: Date;
  updated_at: Date;

  // Relationships
  contacts: Contact[];
}

enum FundingStage {
  BOOTSTRAPPED = 'bootstrapped',
  SEED = 'seed',
  SERIES_A = 'series_a',
  SERIES_B = 'series_b',
  SERIES_C = 'series_c',
  SERIES_D_PLUS = 'series_d_plus',
  IPO = 'ipo',
  ACQUIRED = 'acquired'
}

interface Technology {
  name: string;
  category: string;                    // 'CRM', 'Analytics', 'Marketing', etc.
  confidence: number;
}

interface IntentSignal {
  type: 'hiring' | 'funding' | 'expansion' | 'technology_adoption' | 'competitor_mentions';
  description: string;
  confidence: number;                  // 0-100
  detected_at: Date;
  source: string;                      // 'news', 'job_postings', 'social_media', etc.
}
```

### 8. Activity Type Definitions

```typescript
type ActivityType =
  // Communication activities
  | 'call'                            // Phone calls with prospects/customers
  | 'email'                           // Email communications (sent/received)
  | 'meeting'                         // In-person or video meetings
  | 'ai_conversation'                 // Automated AI chat interactions

  // Administrative activities
  | 'task'                            // Follow-up tasks, reminders
  | 'note'                            // Manual notes, observations

  // Content & engagement activities
  | 'content_recommendation'          // AI recommended content to prospect
  | 'lead_magnet'                     // Lead magnet downloads (ebooks, guides)
  | 'course_enrollment'               // Online course registrations
  | 'webinar_registration'            // Webinar sign-ups
  | 'download'                        // General content downloads
  | 'product_demo'                    // Product demonstrations
  | 'case_study'                      // Case study views/downloads
  | 'newsletter_signup'               // Newsletter subscriptions
  | 'trial_signup'                    // Free trial registrations
  | 'consultation_request'            // Consultation bookings

  // Sales process activities
  | 'proposal_sent'                   // Proposals/quotes sent
  | 'contract_sent'                   // Contracts sent for signature
  | 'payment_received'                // Payment confirmations
  | 'onboarding_started';             // Customer onboarding activities

type ActivityStatus =
  // Universal statuses
  | 'scheduled' | 'completed' | 'cancelled' | 'failed' | 'no_show'

  // Content-specific statuses
  | 'downloaded' | 'viewed' | 'started' | 'in_progress' | 'enrolled'
  | 'registered' | 'attended' | 'completed_course'

  // Communication-specific statuses
  | 'sent' | 'delivered' | 'opened' | 'replied' | 'bounced'

  // Sales process statuses
  | 'signed' | 'paid' | 'approved' | 'rejected' | 'expired' | 'under_review';

enum ContentType {
  LEAD_MAGNET = 'lead_magnet',
  COURSE = 'course',
  WEBINAR = 'webinar',
  EBOOK = 'ebook',
  CHECKLIST = 'checklist',
  TEMPLATE = 'template',
  PRODUCT_DEMO = 'product_demo',
  CASE_STUDY = 'case_study'
}

enum CommunicationType {
  CALL = 'call',
  EMAIL = 'email',
  MEETING = 'meeting',
  AI_CONVERSATION = 'ai_conversation'
}

enum SalesType {
  PROPOSAL_SENT = 'proposal_sent',
  CONTRACT_SENT = 'contract_sent',
  PAYMENT_RECEIVED = 'payment_received',
  ONBOARDING_STARTED = 'onboarding_started'
}

enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  EXPIRED = 'expired'
}

interface ApprovalWorkflow {
  approver: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp?: Date;
  comments?: string;
}
```

## Entity Relationships

### Primary Relationships
```
Contact (1) → (0..n) Lead → (0..n) Opportunity
Contact (1) → (0..1) CompanyEnrichment (via domain matching)
```

### Activity Relationships (Polymorphic)
```
Contact (1) → (0..n) Activity
Lead (1) → (0..n) Activity
Opportunity (1) → (0..n) Activity

Activity (1) → (0..1) ContentActivityDetail
Activity (1) → (0..1) CommunicationActivityDetail
Activity (1) → (0..1) SalesActivityDetail
```

## Database Constraints

### Primary Keys
- All entities use UUID primary keys for global uniqueness
- Composite unique constraints where needed (e.g., email per tenant)

### Foreign Keys
- All relationships enforced with foreign key constraints
- Cascade delete for Activities when parent entity deleted
- Cascade delete for Activity detail tables when Activity deleted
- Restrict delete for Contacts/Leads with dependencies

### Indexes
```sql
-- Performance indexes
CREATE INDEX idx_contacts_tenant_email ON contacts(tenant_id, email);
CREATE INDEX idx_contacts_company_domain ON contacts(company_domain);
CREATE INDEX idx_leads_tenant_status ON leads(tenant_id, status);
CREATE INDEX idx_leads_score ON leads(tenant_id, score DESC);
CREATE INDEX idx_leads_stage_status ON leads(stage, status);
CREATE INDEX idx_opportunities_tenant_stage ON opportunities(tenant_id, stage);
CREATE INDEX idx_opportunities_value ON opportunities(value DESC);
CREATE INDEX idx_activities_entity ON activities(tenant_id, contact_id, lead_id, opportunity_id);
CREATE INDEX idx_activities_type_created ON activities(type, created_at DESC);
CREATE INDEX idx_company_enrichment_domain ON company_enrichment(domain);

-- Unique constraints
CREATE UNIQUE INDEX idx_contacts_tenant_email_unique ON contacts(tenant_id, email);
CREATE UNIQUE INDEX idx_company_enrichment_domain_unique ON company_enrichment(domain);
```

## Activity Engagement Scoring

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

## Data Validation Summary

### Required Fields
- **All entities**: id, tenant_id, created_at
- **Contact**: email
- **Lead**: contact_id, stage, status
- **Opportunity**: contact_id, lead_id, name, value, stage
- **Activity**: type, category, subject, status

### Business Rules
- Email uniqueness enforced per tenant
- Activities are immutable once created (audit trail)
- Tenant isolation enforced on all queries
- Lead scores calculated from activity engagement + BANT components
- Company enrichment matched by domain
- Activity detail tables optional based on activity type

### State Transitions
- **Contact**: No lifecycle states (static information)
- **Lead**: NEW → CONTACTED → RESPONDING → QUALIFIED → HOT → CONVERTED
- **Opportunity**: DISCOVERY → PROPOSAL → NEGOTIATION → CONTRACT_REVIEW → CLOSED_WON/CLOSED_LOST

---

This comprehensive data model supports the full lead lifecycle with rich conversation insights, detailed opportunity management, and complete audit trails while maintaining performance through optimized indexing and hybrid activity storage.