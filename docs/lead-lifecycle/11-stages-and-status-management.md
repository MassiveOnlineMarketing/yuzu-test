# Lead Stages & Status Management

**Complete guide to lead progression, segmentation, and status transitions**

**Version:** 1.0
**Status:** Implementation Ready
**Last Updated:** September 2025

---

## 🎯 Overview

This document defines the complete structure for lead progression through stages and status changes. It provides clear rules for when and how leads move between different stages and statuses, enabling proper segmentation and delineation.

---

## 🔄 Lead Lifecycle Stages

### **Stage Definitions**

```typescript
export type LeadStage =
  | 'discovery'        // Just found/imported, initial conversation
  | 'enrichment'       // Being enriched with company/contact data
  | 'qualification'    // BANT qualification in progress
  | 'opportunity'      // Qualified lead, sales opportunity created
  | 'proposal'         // Proposal sent, negotiation phase
  | 'closed_won'       // Successfully converted to customer
  | 'closed_lost'      // Lost opportunity, deal failed
  | 'nurture'          // Long-term nurturing, not ready yet
  | 'archived';        // Inactive/unqualified, opted out
```

### **Stage Flow & Transitions**

```mermaid
stateDiagram-v2
    [*] --> Discovery

    Discovery --> Enrichment : Auto Progression
    Enrichment --> Qualification : Data Complete

    Qualification --> Opportunity : BANT Complete + Score ≥70
    Qualification --> Nurture : Score 30-69 or Incomplete BANT
    Qualification --> Archived : Score <30 or Opt-out

    Opportunity --> Proposal : Sales Ready
    Proposal --> Closed_Won : Deal Agreed
    Proposal --> Closed_Lost : Deal Failed
    Proposal --> Nurture : Not Ready Yet

    Nurture --> Qualification : Re-engaged
    Nurture --> Archived : Long-term Inactive

    Closed_Won --> [*]
    Closed_Lost --> [*]
    Archived --> Qualification : Reactivation Success

    note right of Qualification
        Multiple qualification points:
        1. Pre-qualification (company fit)
        2. Per-message scoring
        3. BANT completion check
    end note
```

---

## 📊 Lead Status System

### **Status Definitions**

```typescript
export type LeadStatus =
  | 'new'              // Just created, no contact attempted
  | 'contacted'        // First outreach made, awaiting response
  | 'responding'       // Actively engaged in conversation
  | 'qualified'        // Passed BANT qualification (≥70 score)
  | 'unqualified'      // Failed qualification or lost deal
  | 'hot'              // High priority, strong interest signals
  | 'warm'             // Medium priority, some interest shown
  | 'cold'             // Low priority, minimal engagement
  | 'do_not_contact';  // Opted out or requested no contact
```

### **Status Progression Rules**

```mermaid
stateDiagram-v2
    [*] --> New

    New --> Contacted : First Outreach Sent
    Contacted --> Responding : Reply Received
    Contacted --> Cold : No Response After 3 Attempts

    Responding --> Hot : High Engagement Signals
    Responding --> Warm : Medium Engagement
    Responding --> Cold : Low Engagement

    Hot --> Qualified : BANT Complete + Score ≥70
    Warm --> Qualified : BANT Complete + Score ≥70
    Cold --> Qualified : Re-engaged + BANT Complete

    Hot --> Warm : Interest Decreased
    Warm --> Cold : Engagement Dropped
    Cold --> Warm : Re-engaged

    Qualified --> Unqualified : Deal Lost/Failed

    New --> Do_Not_Contact : Opt-out Request
    Contacted --> Do_Not_Contact : Opt-out Request
    Responding --> Do_Not_Contact : Opt-out Request
    Hot --> Do_Not_Contact : Opt-out Request
    Warm --> Do_Not_Contact : Opt-out Request
    Cold --> Do_Not_Contact : Opt-out Request
```

---

## 🎯 Stage + Status Combinations

### **Valid Combinations Matrix**

| **Stage** | **Valid Statuses** | **Typical Flow** | **Business Meaning** |
|-----------|-------------------|------------------|---------------------|
| `discovery` | `new`, `contacted` | new → contacted | Just found, making first contact |
| `enrichment` | `contacted`, `responding` | contacted → responding | Data gathering, basic engagement |
| `qualification` | `responding`, `hot`, `warm`, `cold` | responding → hot/warm/cold | Active qualification, engagement levels |
| `opportunity` | `qualified` | qualified | Sales-ready, BANT complete |
| `proposal` | `qualified` | qualified | Proposal sent, negotiation active |
| `closed_won` | `qualified` | qualified | Deal won, customer converted |
| `closed_lost` | `unqualified` | unqualified | Deal lost, analysis needed |
| `nurture` | `warm`, `cold` | warm/cold | Long-term nurturing needed |
| `archived` | `do_not_contact` | do_not_contact | No further contact allowed |

### **Progression Logic**

```typescript
interface ProgressionRules {
  // Stage progression rules
  stageTransitions: {
    from: LeadStage;
    to: LeadStage;
    conditions: ProgressionCondition[];
  }[];

  // Status change rules
  statusTransitions: {
    from: LeadStatus;
    to: LeadStatus;
    triggers: StatusTrigger[];
  }[];
}

interface ProgressionCondition {
  type: 'score_threshold' | 'bant_complete' | 'time_based' | 'manual_override';
  value: any;
  required: boolean;
}

interface StatusTrigger {
  type: 'message_received' | 'engagement_score' | 'time_decay' | 'opt_out';
  threshold?: number;
  timeframe?: string;
}
```

---

## 🚀 Automatic Progression Rules

### **1. Discovery → Enrichment**
```typescript
const discoveryToEnrichment: ProgressionRule = {
  trigger: 'automatic',
  conditions: [
    { type: 'contact_created', required: true },
    { type: 'enrichment_started', required: true }
  ],
  timeframe: 'immediate'
};
```

### **2. Enrichment → Qualification**
```typescript
const enrichmentToQualification: ProgressionRule = {
  trigger: 'automatic',
  conditions: [
    { type: 'company_data_enriched', required: true },
    { type: 'contact_data_enriched', required: true },
    { type: 'pre_qualification_score', value: '>=30', required: true }
  ],
  timeframe: '5-15 minutes'
};
```

### **3. Qualification → Opportunity**
```typescript
const qualificationToOpportunity: ProgressionRule = {
  trigger: 'conversation_analysis',
  conditions: [
    { type: 'total_score', value: '>=70', required: true },
    { type: 'bant_complete', required: true },
    { type: 'pain_points_identified', value: '>=2', required: true }
  ],
  timeframe: 'real-time during conversation'
};
```

### **4. Qualification → Nurture**
```typescript
const qualificationToNurture: ProgressionRule = {
  trigger: 'conversation_analysis',
  conditions: [
    { type: 'total_score', value: '30-69', required: true },
    { type: 'bant_incomplete', required: true }
  ],
  or: [
    { type: 'timeline_future', value: '>6_months', required: true },
    { type: 'budget_unconfirmed', required: true }
  ],
  timeframe: 'after conversation ends'
};
```

---

## 📈 Status Change Triggers

### **Engagement-Based Status Changes**

```typescript
interface EngagementRules {
  // Hot status triggers
  hotTriggers: [
    'multiple_questions_per_message',
    'mentions_budget_range',
    'asks_for_demo_timeline',
    'mentions_decision_makers',
    'response_time_under_30min'
  ];

  // Warm status triggers
  warmTriggers: [
    'consistent_responses',
    'asks_clarifying_questions',
    'mentions_current_solutions',
    'response_time_1-4_hours'
  ];

  // Cold status triggers
  coldTriggers: [
    'short_responses_only',
    'long_response_delays',
    'no_questions_asked',
    'response_time_over_24h'
  ];
}
```

### **Time-Based Status Decay**

```mermaid
gantt
    title Status Decay Timeline
    dateFormat X
    axisFormat %s

    section Hot Status
    Maintain Hot        : 0, 7d
    Decay to Warm       : 7d, 14d

    section Warm Status
    Maintain Warm       : 0, 21d
    Decay to Cold       : 21d, 35d

    section Cold Status
    Maintain Cold       : 0, 60d
    Consider Archive    : 60d, 90d
```

---

## 🎯 Segmentation Strategy

### **By Stage + Status Combination**

```typescript
interface LeadSegments {
  // High Priority Segments
  hotProspects: {
    stage: 'qualification',
    status: 'hot',
    action: 'immediate_sales_rep_assignment'
  };

  qualifiedOpportunities: {
    stage: 'opportunity',
    status: 'qualified',
    action: 'proposal_preparation'
  };

  // Medium Priority Segments
  warmLeads: {
    stage: 'qualification',
    status: 'warm',
    action: 'continued_ai_nurturing'
  };

  nurtureReady: {
    stage: 'nurture',
    status: ['warm', 'cold'],
    action: 'drip_campaign_enrollment'
  };

  // Low Priority Segments
  coldLeads: {
    stage: 'qualification',
    status: 'cold',
    action: 'periodic_check_in_campaign'
  };

  // Special Segments
  reactivationCandidates: {
    stage: 'archived',
    conditions: ['opted_out_over_6_months_ago'],
    action: 'reactivation_campaign_eligible'
  };
}
```

### **Campaign Assignment Rules**

```typescript
interface CampaignAssignment {
  // Immediate Action Required
  salesRepAssignment: {
    criteria: [
      { stage: 'opportunity', status: 'qualified' },
      { stage: 'qualification', status: 'hot', score: '>=85' }
    ],
    priority: 'immediate',
    sla: '15 minutes'
  };

  // AI Nurturing Campaigns
  aiNurturing: {
    criteria: [
      { stage: 'qualification', status: ['responding', 'warm'] },
      { stage: 'enrichment', status: 'responding' }
    ],
    campaign_type: 'conversational_ai',
    frequency: 'real_time'
  };

  // Email Drip Campaigns
  emailNurturing: {
    criteria: [
      { stage: 'nurture', status: ['warm', 'cold'] },
      { stage: 'qualification', status: 'cold', last_contact: '>7_days' }
    ],
    campaign_type: 'email_sequence',
    frequency: 'weekly'
  };
}
```

---

## 🔄 Advanced Progression Scenarios

### **Re-engagement Patterns**

```typescript
interface ReengagementRules {
  // From Cold to Warm
  coldToWarmReactivation: {
    triggers: [
      'website_visit_after_30_days',
      'email_open_and_click',
      'linkedin_profile_view',
      'inbound_message_received'
    ],
    action: 'move_to_warm_status',
    campaign: 'reengagement_sequence'
  };

  // From Nurture back to Qualification
  nurtureToQualification: {
    triggers: [
      'responds_to_nurture_campaign',
      'downloads_new_content',
      'attends_webinar_demo',
      'requests_pricing_info'
    ],
    action: 'move_to_qualification_stage',
    priority: 'high'
  };

  // From Archived to Active
  archivedReactivation: {
    triggers: [
      'new_company_funding_round',
      'job_change_detected',
      'company_expansion_signals',
      'competitor_mention_monitoring'
    ],
    action: 'create_new_lead_record',
    note: 'respect_previous_opt_out_status'
  };
}
```

### **Complex Decision Trees**

```mermaid
flowchart TD
    QUAL[Lead in Qualification] --> SCORE{Score Check}

    SCORE -->|≥70| BANT{BANT Complete?}
    SCORE -->|30-69| STATUS{Current Status?}
    SCORE -->|<30| ARCHIVE[Move to Archived]

    BANT -->|Complete| OPP[Create Opportunity]
    BANT -->|Missing Budget| BUDGET_NURTURE[Budget Discovery Campaign]
    BANT -->|Missing Authority| AUTH_NURTURE[Decision Maker Identification]
    BANT -->|Missing Timeline| TIME_NURTURE[Urgency Building Campaign]

    STATUS -->|Hot/Warm| NURTURE[Move to Nurture]
    STATUS -->|Cold| TIME_CHECK{Last Contact?}

    TIME_CHECK -->|<7 days| CONTINUE[Continue Qualification]
    TIME_CHECK -->|>7 days| NURTURE

    BUDGET_NURTURE --> RECHECK[Re-evaluate in 2 weeks]
    AUTH_NURTURE --> RECHECK
    TIME_NURTURE --> RECHECK

    RECHECK --> SCORE
```

---

## 📊 Reporting & Analytics

### **Stage Distribution Metrics**

```typescript
interface StageAnalytics {
  // Current distribution
  stageDistribution: {
    discovery: { count: number, percentage: number },
    enrichment: { count: number, percentage: number },
    qualification: { count: number, percentage: number },
    opportunity: { count: number, percentage: number },
    // ... other stages
  };

  // Conversion rates between stages
  stageConversionRates: {
    'discovery_to_enrichment': number,
    'enrichment_to_qualification': number,
    'qualification_to_opportunity': number,
    'opportunity_to_proposal': number,
    'proposal_to_closed_won': number
  };

  // Time spent in each stage (avg/median)
  stageDuration: {
    discovery: { avg_hours: number, median_hours: number },
    qualification: { avg_days: number, median_days: number },
    // ... other stages
  };
}
```

### **Status Health Metrics**

```typescript
interface StatusHealthMetrics {
  // Status distribution within active leads
  statusDistribution: {
    hot: { count: number, conversion_rate: number },
    warm: { count: number, conversion_rate: number },
    cold: { count: number, reactivation_rate: number }
  };

  // Status decay patterns
  statusDecayRates: {
    hot_to_warm: { avg_days: number, percentage: number },
    warm_to_cold: { avg_days: number, percentage: number },
    cold_to_archived: { avg_days: number, percentage: number }
  };

  // Re-engagement success rates
  reengagementRates: {
    cold_to_warm: number,
    archived_to_active: number,
    nurture_to_qualification: number
  };
}
```

---

## 🛠️ Implementation Guidelines

### **Database Schema Considerations**

```sql
-- Lead stage/status tracking table
CREATE TABLE lead_stage_history (
    id UUID PRIMARY KEY,
    lead_id UUID REFERENCES leads(id),
    from_stage lead_stage_enum,
    to_stage lead_stage_enum,
    from_status lead_status_enum,
    to_status lead_status_enum,
    trigger_type VARCHAR(50), -- 'automatic', 'manual', 'conversation_analysis'
    trigger_data JSONB,       -- Additional context about what triggered the change
    score_at_transition INTEGER,
    bant_data JSONB,          -- BANT state at time of transition
    created_by UUID,          -- User or 'system' for automatic
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for efficient querying
CREATE INDEX idx_lead_stage_history_lead_id ON lead_stage_history(lead_id);
CREATE INDEX idx_lead_stage_history_stages ON lead_stage_history(from_stage, to_stage);
CREATE INDEX idx_lead_stage_history_created_at ON lead_stage_history(created_at);
```

### **Service Implementation**

```typescript
export class LeadProgressionService {
  async progressLead(
    leadId: string,
    analysis: ConversationAnalysis,
    context: ProgressionContext
  ): Promise<ProgressionResult> {
    const currentLead = await this.leadRepository.findById(leadId);

    // Check progression rules
    const stageProgression = await this.checkStageProgression(currentLead, analysis);
    const statusUpdate = await this.checkStatusUpdate(currentLead, analysis);

    // Apply changes
    if (stageProgression.shouldProgress) {
      await this.updateLeadStage(leadId, stageProgression);
    }

    if (statusUpdate.shouldUpdate) {
      await this.updateLeadStatus(leadId, statusUpdate);
    }

    // Log transition
    await this.logStageTransition(leadId, stageProgression, statusUpdate, analysis);

    return { stageProgression, statusUpdate };
  }
}
```

---

## 🚀 Next Steps

1. **Review Database Schema** - [Database Schema](02-database-schema.md)
2. **Understand Progression Rules** - [Progression Rules](03-progression-rules.md)
3. **Check Implementation Guide** - [Implementation Guide](09-implementation-guide.md)
4. **Study Examples** - [Examples](07-examples.md)

---

**This document provides the complete structure for lead stage and status management, ensuring clear progression rules, proper segmentation, and effective delineation between different lead types.** 🎯