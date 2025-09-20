# Data Model: CRM Foundation System

**Phase 1 Design Output** | **Date**: 2025-09-20

## Entity Definitions

### Contact
**Purpose**: Represents a potential customer with basic identifying information and discovery source
**Lifecycle**: Entry point for all prospects, progresses to Lead when qualified

```typescript
interface Contact {
  id: ContactId;

  // Basic Information
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  title: string;
  company: string;

  // Discovery Information
  discoverySource: DiscoverySource;
  discoveryDate: Date;
  discoveryContext?: Record<string, any>;

  // Progression Status
  status: ContactStatus; // new | qualifying | qualified | disqualified
  currentScore: number; // 0-100
  lastScoredAt: Date;

  // System Fields
  tenantId: string; // Multi-tenancy
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
}

enum DiscoverySource {
  WEBSITE = 'website',
  EMAIL_CAMPAIGN = 'email_campaign',
  SOCIAL_MEDIA = 'social_media',
  REFERRAL = 'referral',
  COLD_OUTREACH = 'cold_outreach',
  EVENT = 'event',
  IMPORT = 'import'
}

enum ContactStatus {
  NEW = 'new',
  QUALIFYING = 'qualifying',
  QUALIFIED = 'qualified',
  DISQUALIFIED = 'disqualified'
}
```

**Validation Rules**:
- firstName and lastName are required
- email must be valid format if provided
- company name is required
- currentScore must be between 0-100
- discoverySource must be valid enum value

**Relationships**:
- One-to-many with Activities
- One-to-one with CompanyEnrichment
- Progresses to Lead when currentScore >= 60

### Lead
**Purpose**: Represents a qualified contact with BANT scoring data and progression history
**Lifecycle**: Created from qualified Contact, progresses to Opportunity when fully qualified

```typescript
interface Lead {
  id: LeadId;
  contactId: ContactId; // Reference to original contact

  // BANT Qualification
  bant: {
    budget: BANTScore;
    authority: BANTScore;
    need: BANTScore;
    timeline: BANTScore;
    totalScore: number; // Sum of BANT scores
    lastUpdated: Date;
  };

  // Lead Information
  status: LeadStatus;
  priority: Priority;
  assignedTo?: string; // Sales representative
  qualificationNotes?: string;

  // Scoring Context
  scoringProfileId: string;
  currentScore: number; // 0-100
  scoreHistory: ScoreSnapshot[];

  // Progression
  progressionHistory: ProgressionEvent[];
  lastProgressionAt: Date;

  // System Fields
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  convertedFromContactAt: Date;
}

interface BANTScore {
  score: number; // 0-25 for Budget, Authority, Timeline; 0-40 for Need
  confidence: number; // 0-100
  evidence?: string;
  lastUpdated: Date;
  source: 'conversation' | 'enrichment' | 'manual' | 'email';
}

enum LeadStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  QUALIFIED = 'qualified',
  NURTURING = 'nurturing',
  UNQUALIFIED = 'unqualified'
}

enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

interface ScoreSnapshot {
  score: number;
  timestamp: Date;
  reason: string;
  source: string;
  factors: Record<string, number>;
}
```

**Validation Rules**:
- contactId must reference valid Contact
- BANT individual scores: Budget(0-25), Authority(0-25), Need(0-40), Timeline(0-25)
- totalScore must equal sum of BANT scores
- currentScore must be between 0-100
- scoringProfileId must reference valid ScoringProfile

**Relationships**:
- Many-to-one with Contact
- One-to-many with Activities
- Many-to-one with ScoringProfile
- Progresses to Opportunity when BANT totalScore >= 75

### Opportunity
**Purpose**: Represents a sales-qualified lead with deal tracking and revenue potential
**Lifecycle**: Created from qualified Lead, tracked through sales pipeline

```typescript
interface Opportunity {
  id: OpportunityId;
  leadId: LeadId; // Reference to qualifying lead

  // Deal Information
  name: string;
  description?: string;
  estimatedValue: number;
  currency: string;
  probability: number; // 0-100

  // Timeline
  expectedCloseDate: Date;
  actualCloseDate?: Date;
  salesCycle: {
    startDate: Date;
    currentStage: SalesStage;
    stageHistory: StageTransition[];
  };

  // Product/Service Interest
  productInterest: ProductInterest[];
  competitorAnalysis?: CompetitorInfo[];

  // Assignment
  assignedTo: string; // Primary sales representative
  team?: string[]; // Supporting team members

  // Tracking
  activities: ActivitySummary;
  lastContactDate?: Date;
  nextFollowUpDate?: Date;

  // System Fields
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  convertedFromLeadAt: Date;
  closedAt?: Date;
  closedReason?: string;
}

enum SalesStage {
  DISCOVERY = 'discovery',
  QUALIFICATION = 'qualification',
  PROPOSAL = 'proposal',
  NEGOTIATION = 'negotiation',
  CLOSED_WON = 'closed_won',
  CLOSED_LOST = 'closed_lost'
}

interface StageTransition {
  fromStage: SalesStage;
  toStage: SalesStage;
  transitionDate: Date;
  reason?: string;
  duration: number; // Days in previous stage
}

interface ProductInterest {
  productId: string;
  productName: string;
  interest_level: 'low' | 'medium' | 'high';
  notes?: string;
}

interface CompetitorInfo {
  competitorName: string;
  status: 'evaluating' | 'rejected' | 'preferred';
  notes?: string;
}

interface ActivitySummary {
  totalActivities: number;
  lastActivityDate: Date;
  emailCount: number;
  callCount: number;
  meetingCount: number;
}
```

**Validation Rules**:
- leadId must reference valid Lead
- estimatedValue must be positive number
- probability must be between 0-100
- expectedCloseDate must be future date
- assignedTo is required

**Relationships**:
- Many-to-one with Lead
- One-to-many with Activities
- Many-to-many with Products (via ProductInterest)

### Activity
**Purpose**: Represents all interactions and events for audit trail and engagement tracking
**Lifecycle**: Created for every system event, contact interaction, and progression

```typescript
interface Activity {
  id: ActivityId;

  // Entity References
  entityType: EntityType;
  entityId: string; // ContactId, LeadId, or OpportunityId

  // Activity Details
  type: ActivityType;
  subtype?: string;
  title: string;
  description?: string;

  // Participants
  participants: Participant[];
  initiator: string; // User, system, or external service

  // Timing
  scheduledAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  duration?: number; // Minutes

  // Outcome
  outcome?: ActivityOutcome;
  notes?: string;
  nextSteps?: string;

  // Channel/Medium
  channel?: Channel;
  direction?: 'inbound' | 'outbound';

  // Impact
  scoreImpact?: number;
  progressionTriggered?: boolean;

  // Metadata
  metadata: Record<string, any>;
  tags?: string[];

  // System Fields
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

enum EntityType {
  CONTACT = 'contact',
  LEAD = 'lead',
  OPPORTUNITY = 'opportunity'
}

enum ActivityType {
  EMAIL = 'email',
  CALL = 'call',
  MEETING = 'meeting',
  NOTE = 'note',
  TASK = 'task',
  SCORE_UPDATE = 'score_update',
  PROGRESSION = 'progression',
  ENRICHMENT = 'enrichment',
  CAMPAIGN = 'campaign'
}

enum ActivityOutcome {
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  RESCHEDULED = 'rescheduled',
  NO_RESPONSE = 'no_response',
  POSITIVE = 'positive',
  NEGATIVE = 'negative',
  NEUTRAL = 'neutral'
}

enum Channel {
  EMAIL = 'email',
  PHONE = 'phone',
  LINKEDIN = 'linkedin',
  WHATSAPP = 'whatsapp',
  WEBSITE = 'website',
  IN_PERSON = 'in_person'
}

interface Participant {
  id: string;
  name: string;
  email?: string;
  role: string;
  type: 'user' | 'contact' | 'external';
}
```

**Validation Rules**:
- entityType and entityId must reference valid entity
- type is required
- At least one participant required
- completedAt must be after startedAt if both provided

**Relationships**:
- Many-to-one with Contact, Lead, or Opportunity
- References Users (participants)

### ScoringProfile
**Purpose**: Configurable business model-specific scoring criteria and weights
**Lifecycle**: Created per business model, applied to leads for scoring calculations

```typescript
interface ScoringProfile {
  id: ScoringProfileId;

  // Profile Information
  name: string;
  description?: string;
  businessModel: BusinessModel;
  isActive: boolean;
  isDefault: boolean;

  // Scoring Weights
  weights: {
    companySize: CompanySizeWeights;
    industry: Record<string, number>;
    fundingStage: Record<string, number>;
    geography: Record<string, number>;
    technology: Record<string, number>;
    behavioral: BehavioralWeights;
  };

  // BANT Thresholds
  bantThresholds: {
    budget: {
      minimum: number;
      weights: Record<string, number>;
    };
    authority: {
      minimum: number;
      weights: Record<string, number>;
    };
    need: {
      minimum: number;
      weights: Record<string, number>;
    };
    timeline: {
      minimum: number;
      weights: Record<string, number>;
    };
  };

  // Progression Rules
  progressionRules: {
    contactToLead: {
      threshold: number; // Default 60
      requiredFields: string[];
      excludeRules: Rule[];
    };
    leadToOpportunity: {
      threshold: number; // Default 75
      requiredBantMinimums: Record<string, number>;
      requiredFields: string[];
    };
  };

  // System Fields
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
}

enum BusinessModel {
  ENTERPRISE = 'enterprise',
  STARTUP = 'startup',
  HEALTHCARE = 'healthcare',
  DEVELOPER_TOOLS = 'developer_tools',
  CUSTOM = 'custom'
}

interface CompanySizeWeights {
  startup: number;      // 1-10 employees
  small: number;        // 11-50 employees
  medium: number;       // 51-200 employees
  large: number;        // 201-1000 employees
  enterprise: number;   // 1000+ employees
}

interface BehavioralWeights {
  emailEngagement: number;
  websiteActivity: number;
  contentDownloads: number;
  socialEngagement: number;
  responseSpeed: number;
}

interface Rule {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: any;
  reason: string;
}
```

**Validation Rules**:
- name is required and unique per tenant
- Only one profile can be default per tenant
- All weight values must be between 0-100
- Progression thresholds must be between 0-100
- BANT thresholds must match constitutional requirements

**Relationships**:
- One-to-many with Leads
- Belongs to Tenant

### CompanyEnrichment
**Purpose**: Enhanced company data for improved lead scoring and qualification
**Lifecycle**: Created/updated during contact enrichment process

```typescript
interface CompanyEnrichment {
  id: CompanyEnrichmentId;
  contactId: ContactId;

  // Company Details
  companyName: string;
  domain: string;
  industry: string;
  subIndustry?: string;

  // Size & Scale
  employeeCount: number;
  employeeRange: EmployeeRange;
  revenue?: number;
  revenueRange?: RevenueRange;

  // Funding & Growth
  fundingStage?: FundingStage;
  totalFunding?: number;
  lastFundingDate?: Date;
  investors?: string[];

  // Location
  headquarters: Location;
  locations?: Location[];

  // Technology
  technologies: Technology[];
  techStack?: string[];

  // Business Intelligence
  businessModel?: string;
  targetMarket?: string[];
  competitors?: string[];

  // Enrichment Metadata
  sources: EnrichmentSource[];
  confidence: number; // 0-100
  lastEnrichedAt: Date;
  expiresAt?: Date;

  // System Fields
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

enum EmployeeRange {
  STARTUP = 'startup',      // 1-10
  SMALL = 'small',          // 11-50
  MEDIUM = 'medium',        // 51-200
  LARGE = 'large',          // 201-1000
  ENTERPRISE = 'enterprise' // 1000+
}

enum RevenueRange {
  UNDER_1M = 'under_1m',
  RANGE_1M_10M = '1m_10m',
  RANGE_10M_100M = '10m_100m',
  RANGE_100M_1B = '100m_1b',
  OVER_1B = 'over_1b'
}

enum FundingStage {
  BOOTSTRAP = 'bootstrap',
  PRE_SEED = 'pre_seed',
  SEED = 'seed',
  SERIES_A = 'series_a',
  SERIES_B = 'series_b',
  SERIES_C = 'series_c',
  GROWTH = 'growth',
  IPO = 'ipo',
  ACQUIRED = 'acquired'
}

interface Location {
  country: string;
  state?: string;
  city: string;
  address?: string;
  timezone?: string;
}

interface Technology {
  name: string;
  category: string;
  confidence: number;
  source: string;
}

interface EnrichmentSource {
  provider: string;
  providedAt: Date;
  confidence: number;
  fields: string[];
}
```

**Validation Rules**:
- contactId must reference valid Contact
- companyName and domain are required
- employeeCount must be positive number
- confidence must be between 0-100

**Relationships**:
- One-to-one with Contact
- Referenced by scoring algorithms

### ProgressionEvent
**Purpose**: Audit trail for all lead lifecycle progressions and state changes
**Lifecycle**: Created automatically for every progression event

```typescript
interface ProgressionEvent {
  id: ProgressionEventId;

  // Event Details
  entityType: EntityType;
  entityId: string;
  eventType: ProgressionEventType;

  // Transition Information
  fromStatus: string;
  toStatus: string;
  reason: string;
  confidence: number;

  // Triggering Factors
  trigger: {
    type: 'score_threshold' | 'manual' | 'time_based' | 'external';
    source: string;
    data: Record<string, any>;
  };

  // Scoring Context
  scoreAtProgression: number;
  scoringFactors: Record<string, number>;
  scoringProfileUsed: string;

  // Validation
  validationsPassed: ValidationResult[];
  rulesPassed: string[];
  rulesFailed?: string[];

  // Impact
  notificationsSent: string[];
  workflowsTriggered: string[];

  // System Fields
  tenantId: string;
  createdAt: Date;
  performedBy: string; // system | user_id
}

enum ProgressionEventType {
  CONTACT_TO_LEAD = 'contact_to_lead',
  LEAD_TO_OPPORTUNITY = 'lead_to_opportunity',
  STATUS_CHANGE = 'status_change',
  SCORE_UPDATE = 'score_update',
  ASSIGNMENT_CHANGE = 'assignment_change'
}

interface ValidationResult {
  rule: string;
  passed: boolean;
  message: string;
  value?: any;
}
```

**Validation Rules**:
- entityType and entityId must reference valid entity
- eventType is required
- confidence must be between 0-100
- fromStatus and toStatus must be different

**Relationships**:
- References Contact, Lead, or Opportunity
- Part of audit trail system

## Database Schema Implementation

### Table Relationships
```sql
-- Primary entities with progression flow
contacts (1) -> (1) company_enrichment
contacts (1) -> (many) activities
contacts (1) -> (0..1) leads
leads (1) -> (many) activities
leads (1) -> (0..1) opportunities
opportunities (1) -> (many) activities

-- Configuration and audit
scoring_profiles (1) -> (many) leads
progression_events references all entity types

-- Multi-tenancy
All tables include tenantId for data isolation
```

### Indexes Required
```sql
-- Performance critical indexes
CREATE INDEX idx_contacts_tenant_score ON contacts(tenantId, currentScore);
CREATE INDEX idx_leads_tenant_bant ON leads(tenantId, bant.totalScore);
CREATE INDEX idx_activities_entity ON activities(entityType, entityId);
CREATE INDEX idx_activities_tenant_date ON activities(tenantId, createdAt);
CREATE INDEX idx_progression_events_entity ON progression_events(entityType, entityId);
```

### Data Validation
- All entities include tenantId for multi-tenancy
- Timestamps use UTC timezone
- Monetary values include currency specification
- Scores normalized to 0-100 scale
- Foreign key constraints enforce referential integrity

## State Transitions

### Contact Lifecycle
```
new -> qualifying -> qualified -> [Lead created]
new -> qualifying -> disqualified -> [End]
```

### Lead Lifecycle
```
new -> contacted -> qualified -> [Opportunity created]
new -> contacted -> nurturing -> qualified -> [Opportunity created]
new -> contacted -> unqualified -> [End]
```

### Opportunity Lifecycle
```
discovery -> qualification -> proposal -> negotiation -> closed_won/closed_lost
```

All state transitions create ProgressionEvent records for audit compliance.