# Lead Lifecycle Integration

**Naadloze integratie tussen campaign management en lead progression**

**Version:** 1.0
**Focus:** Contact → Lead → Opportunity progression via campaigns
**Integration:** Campaign triggers + Lead lifecycle automation

---

## 🔗 Integration Overview

### **Campaign-Driven Lead Progression**
Het Campaign Management System integreert volledig met het Lead Lifecycle systeem om automatische progressie te realiseren van contact naar gekwalificeerde leads en opportunities, gebaseerd op campaign engagement en AI conversaties.

### **Progression Flow**

```mermaid
graph TD
    CONTACT[Contact Created<br/>Status: new] --> CAMPAIGN[Add to Campaign<br/>Email Sequence Starts]

    CAMPAIGN --> ENGAGE{Email<br/>Engagement?}

    ENGAGE -->|No Response| NURTURE[Continue Sequence<br/>or Move to Nurture]
    ENGAGE -->|Response/High Engagement| HANDOVER[AI Handover<br/>Stop Sequence]

    HANDOVER --> CONVERSATION[AI Conversation<br/>Real-time Qualification]

    CONVERSATION --> QUALIFY{BANT<br/>Qualification?}

    QUALIFY -->|Qualified| LEAD[Create Lead<br/>Stage: qualified]
    QUALIFY -->|Partial| NURTURE_LEAD[Lead Created<br/>Stage: nurture]
    QUALIFY -->|Not Qualified| NURTURE

    LEAD --> OPPORTUNITY[Create Opportunity<br/>Sales Ready]
    NURTURE_LEAD --> REQUALIFY{Re-engagement<br/>via Campaign?}
    REQUALIFY -->|Yes| CONVERSATION
    NURTURE --> REACTIVATE{Reactivation<br/>Campaign?}
    REACTIVATE -->|Yes| CAMPAIGN

    class CONTACT,CAMPAIGN contact_stage
    class HANDOVER,CONVERSATION,QUALIFY ai_stage
    class LEAD,OPPORTUNITY,NURTURE_LEAD lead_stage
    class NURTURE,REACTIVATE nurture_stage
```

---

## 📊 Campaign-Lead Integration Points

### **Integration Touch Points**

```typescript
// @yuzu/campaign-core/src/integration/lead-lifecycle.integration.ts

export interface CampaignLeadIntegration {
  // Campaign events that trigger lead actions
  onCampaignStart(campaignId: string, recipients: string[]): Promise<void>;
  onEmailSent(campaignId: string, recipientId: string, emailData: EmailData): Promise<void>;
  onEmailOpened(campaignId: string, recipientId: string, openData: OpenData): Promise<void>;
  onEmailClicked(campaignId: string, recipientId: string, clickData: ClickData): Promise<void>;
  onEmailReplied(campaignId: string, recipientId: string, replyData: ReplyData): Promise<void>;
  onSequenceStopped(campaignId: string, recipientId: string, stopReason: StopReason): Promise<void>;
  onAIHandover(campaignId: string, recipientId: string, handoverData: HandoverData): Promise<void>;
  onConversationQualified(campaignId: string, recipientId: string, qualificationData: QualificationData): Promise<void>;

  // Lead lifecycle events that affect campaigns
  onContactCreated(contactId: string): Promise<CampaignRecommendation[]>;
  onLeadCreated(leadId: string, contactId: string): Promise<CampaignAction[]>;
  onOpportunityCreated(opportunityId: string, leadId: string): Promise<CampaignAction[]>;
  onLeadStatusChanged(leadId: string, oldStatus: string, newStatus: string): Promise<CampaignAction[]>;
}

export class CampaignLeadIntegrationService implements CampaignLeadIntegration {
  constructor(
    private leadLifecycleService: LeadLifecycleService,
    private campaignService: CampaignService,
    private scoringService: ScoringService,
    private progressionEngine: ProgressionEngine,
    private eventBus: EventBus
  ) {}

  async onEmailOpened(
    campaignId: string,
    recipientId: string,
    openData: OpenData
  ): Promise<void> {
    // 1. Update engagement score
    await this.leadLifecycleService.updateEngagementScore(
      recipientId,
      'email_open',
      5, // points for email open
      {
        campaign_id: campaignId,
        email_step: openData.sequence_step,
        timestamp: openData.opened_at
      }
    );

    // 2. Track email engagement pattern
    await this.trackEngagementPattern(recipientId, {
      type: 'email_open',
      campaign_id: campaignId,
      sequence_step: openData.sequence_step,
      timestamp: openData.opened_at
    });

    // 3. Evaluate progression trigger
    const progressionAnalysis = await this.evaluateProgressionFromEngagement(
      recipientId,
      campaignId,
      'email_open',
      openData
    );

    if (progressionAnalysis.shouldProgress) {
      await this.executeProgression(recipientId, campaignId, progressionAnalysis);
    }
  }

  async onEmailClicked(
    campaignId: string,
    recipientId: string,
    clickData: ClickData
  ): Promise<void> {
    // Higher score for link clicks
    await this.leadLifecycleService.updateEngagementScore(
      recipientId,
      'email_click',
      10, // points for link click
      {
        campaign_id: campaignId,
        email_step: clickData.sequence_step,
        clicked_url: clickData.url,
        timestamp: clickData.clicked_at
      }
    );

    // Analyze click intent
    const clickIntent = await this.analyzeClickIntent(clickData.url, campaignId);

    if (clickIntent.high_intent) {
      await this.leadLifecycleService.updateIntentScore(
        recipientId,
        clickIntent.intent_type,
        clickIntent.score_boost,
        {
          campaign_id: campaignId,
          trigger: 'high_intent_click',
          url: clickData.url
        }
      );

      // Check if this triggers immediate progression
      const progressionAnalysis = await this.evaluateProgressionFromEngagement(
        recipientId,
        campaignId,
        'high_intent_click',
        clickData
      );

      if (progressionAnalysis.shouldProgress) {
        await this.executeProgression(recipientId, campaignId, progressionAnalysis);
      }
    }
  }

  async onEmailReplied(
    campaignId: string,
    recipientId: string,
    replyData: ReplyData
  ): Promise<void> {
    // Significant score boost for email reply
    await this.leadLifecycleService.updateEngagementScore(
      recipientId,
      'email_reply',
      40, // points for email reply
      {
        campaign_id: campaignId,
        email_step: replyData.sequence_step,
        reply_content: replyData.content,
        timestamp: replyData.replied_at
      }
    );

    // Analyze reply content for qualification signals
    const qualificationSignals = await this.extractQualificationSignals(replyData.content);

    if (qualificationSignals.length > 0) {
      await this.leadLifecycleService.updateQualificationData(recipientId, {
        signals: qualificationSignals,
        source: 'email_reply',
        campaign_id: campaignId,
        content: replyData.content
      });
    }

    // Email reply typically triggers immediate progression
    const progressionAnalysis = await this.evaluateProgressionFromEngagement(
      recipientId,
      campaignId,
      'email_reply',
      replyData
    );

    // Force progression evaluation for email replies
    progressionAnalysis.shouldProgress = true;
    progressionAnalysis.confidence = Math.max(progressionAnalysis.confidence, 0.8);

    await this.executeProgression(recipientId, campaignId, progressionAnalysis);
  }

  async onAIHandover(
    campaignId: string,
    recipientId: string,
    handoverData: HandoverData
  ): Promise<void> {
    // Record AI handover in lead lifecycle
    await this.leadLifecycleService.recordProgressionEvent(recipientId, {
      event_type: 'ai_handover_initiated',
      source: 'campaign',
      campaign_id: campaignId,
      trigger: handoverData.trigger_type,
      conversation_id: handoverData.conversation_id,
      timestamp: new Date()
    });

    // Boost engagement score for handover trigger
    const handoverBoost = this.calculateHandoverEngagementBoost(handoverData.trigger_type);
    await this.leadLifecycleService.updateEngagementScore(
      recipientId,
      'ai_handover',
      handoverBoost,
      {
        campaign_id: campaignId,
        trigger: handoverData.trigger_type,
        conversation_id: handoverData.conversation_id
      }
    );

    // Evaluate contact-to-lead progression
    const contact = await this.contactService.getContact(recipientId);
    if (!contact.is_lead) {
      const progressionAnalysis = await this.leadLifecycleService.evaluateLeadProgression(recipientId, {
        trigger: 'ai_handover',
        context: {
          campaign_id: campaignId,
          handover_trigger: handoverData.trigger_type,
          engagement_level: 'high',
          source: 'email_campaign'
        }
      });

      if (progressionAnalysis.contactToLead.triggered) {
        await this.executeContactToLeadProgression(recipientId, campaignId, progressionAnalysis);
      }
    }
  }

  async onConversationQualified(
    campaignId: string,
    recipientId: string,
    qualificationData: QualificationData
  ): Promise<void> {
    // Update qualification data from AI conversation
    await this.leadLifecycleService.updateQualificationData(recipientId, {
      bant_data: qualificationData.bant_data,
      pain_points: qualificationData.pain_points,
      qualification_score: qualificationData.qualification_score,
      source: 'ai_conversation',
      campaign_id: campaignId,
      conversation_id: qualificationData.conversation_id
    });

    // Evaluate lead-to-opportunity progression
    const progressionAnalysis = await this.leadLifecycleService.evaluateLeadProgression(recipientId, {
      trigger: 'ai_qualification',
      context: {
        campaign_id: campaignId,
        qualification_score: qualificationData.qualification_score,
        bant_complete: qualificationData.bant_complete,
        source: 'ai_conversation'
      }
    });

    if (progressionAnalysis.leadToOpportunity.triggered) {
      await this.executeLeadToOpportunityProgression(recipientId, campaignId, progressionAnalysis);
    }
  }
}
```

### **Campaign Attribution Tracking**

```typescript
// @yuzu/campaign-core/src/attribution/campaign.attribution.ts

export class CampaignAttributionService {
  constructor(
    private attributionRepository: AttributionRepository,
    private leadLifecycleService: LeadLifecycleService
  ) {}

  async trackCampaignAttribution(
    contactId: string,
    campaignId: string,
    touchpoint: CampaignTouchpoint
  ): Promise<void> {
    // Record touchpoint
    await this.attributionRepository.recordTouchpoint({
      contact_id: contactId,
      campaign_id: campaignId,
      touchpoint_type: touchpoint.type,
      touchpoint_data: touchpoint.data,
      timestamp: touchpoint.timestamp,
      attribution_weight: this.calculateAttributionWeight(touchpoint)
    });

    // Update contact's campaign journey
    await this.updateCampaignJourney(contactId, campaignId, touchpoint);
  }

  async calculateCampaignAttribution(
    leadId: string,
    opportunityId?: string
  ): Promise<CampaignAttribution> {
    const touchpoints = await this.attributionRepository.getTouchpoints(leadId);

    return {
      first_touch: this.calculateFirstTouchAttribution(touchpoints),
      last_touch: this.calculateLastTouchAttribution(touchpoints),
      multi_touch: this.calculateMultiTouchAttribution(touchpoints),
      time_decay: this.calculateTimeDecayAttribution(touchpoints),
      revenue_attribution: opportunityId
        ? await this.calculateRevenueAttribution(opportunityId, touchpoints)
        : null
    };
  }

  private calculateFirstTouchAttribution(touchpoints: CampaignTouchpoint[]): TouchpointAttribution {
    const firstTouchpoint = touchpoints.sort((a, b) =>
      a.timestamp.getTime() - b.timestamp.getTime()
    )[0];

    return {
      campaign_id: firstTouchpoint.campaign_id,
      touchpoint_type: firstTouchpoint.touchpoint_type,
      attribution_percentage: 100,
      attributed_value: firstTouchpoint.value || 0
    };
  }

  private calculateLastTouchAttribution(touchpoints: CampaignTouchpoint[]): TouchpointAttribution {
    const lastTouchpoint = touchpoints.sort((a, b) =>
      b.timestamp.getTime() - a.timestamp.getTime()
    )[0];

    return {
      campaign_id: lastTouchpoint.campaign_id,
      touchpoint_type: lastTouchpoint.touchpoint_type,
      attribution_percentage: 100,
      attributed_value: lastTouchpoint.value || 0
    };
  }

  private calculateMultiTouchAttribution(touchpoints: CampaignTouchpoint[]): TouchpointAttribution[] {
    const totalTouchpoints = touchpoints.length;
    const baseAttribution = 100 / totalTouchpoints;

    return touchpoints.map(touchpoint => ({
      campaign_id: touchpoint.campaign_id,
      touchpoint_type: touchpoint.touchpoint_type,
      attribution_percentage: baseAttribution,
      attributed_value: (touchpoint.value || 0) * (baseAttribution / 100)
    }));
  }

  private calculateTimeDecayAttribution(touchpoints: CampaignTouchpoint[]): TouchpointAttribution[] {
    const now = Date.now();
    const halfLife = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

    // Calculate decay weights
    const weights = touchpoints.map(touchpoint => {
      const age = now - touchpoint.timestamp.getTime();
      return Math.pow(0.5, age / halfLife);
    });

    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

    return touchpoints.map((touchpoint, index) => ({
      campaign_id: touchpoint.campaign_id,
      touchpoint_type: touchpoint.touchpoint_type,
      attribution_percentage: (weights[index] / totalWeight) * 100,
      attributed_value: (touchpoint.value || 0) * (weights[index] / totalWeight)
    }));
  }
}
```

---

## 🚀 Progression Triggers

### **Campaign-Driven Progression Rules**

```typescript
// @yuzu/campaign-core/src/progression/campaign-progression.rules.ts

export interface CampaignProgressionRules {
  contact_to_lead: ContactToLeadRules;
  lead_to_opportunity: LeadToOpportunityRules;
  lead_to_nurture: LeadToNurtureRules;
}

export interface ContactToLeadRules {
  // Email engagement rules
  email_engagement: {
    min_opens: number;           // Minimum email opens
    min_clicks: number;          // Minimum link clicks
    reply_auto_qualify: boolean; // Auto-qualify on email reply
    engagement_score_threshold: number;
  };

  // Campaign interaction rules
  campaign_interaction: {
    high_intent_clicks: string[];     // URLs that indicate high intent
    form_submissions: boolean;        // Form fills qualify as leads
    calendar_bookings: boolean;       // Meeting bookings qualify as leads
    demo_requests: boolean;           // Demo requests qualify as leads
  };

  // AI conversation rules
  ai_conversation: {
    handover_auto_qualify: boolean;   // Auto-qualify on AI handover
    conversation_engagement: number;  // Minutes of conversation required
    qualification_signals: number;    // Number of BANT signals required
  };

  // Time-based rules
  time_constraints: {
    max_time_to_qualify_days: number; // Must qualify within X days
    engagement_recency_hours: number; // Recent engagement required
  };
}

export interface LeadToOpportunityRules {
  // Qualification requirements
  qualification: {
    min_qualification_score: number;  // Minimum BANT score
    required_bant_elements: BANTElement[]; // Which BANT elements required
    pain_points_identified: boolean;  // Must have identified pain points
    decision_maker_contact: boolean;  // Must be or know decision maker
  };

  // Engagement requirements
  engagement: {
    min_conversation_depth: number;   // Minimum conversation exchanges
    demo_completed: boolean;          // Demo completion required
    proposal_requested: boolean;      // Proposal request indicates opportunity
  };

  // Value requirements
  value: {
    min_deal_size: number;           // Minimum estimated deal value
    budget_confirmed: boolean;       // Budget must be confirmed
    timeline_defined: boolean;       // Timeline must be established
  };
}

export const defaultCampaignProgressionRules: CampaignProgressionRules = {
  contact_to_lead: {
    email_engagement: {
      min_opens: 2,
      min_clicks: 1,
      reply_auto_qualify: true,
      engagement_score_threshold: 30
    },
    campaign_interaction: {
      high_intent_clicks: [
        '/pricing',
        '/demo',
        '/trial',
        '/contact',
        '/book-meeting',
        '/get-started'
      ],
      form_submissions: true,
      calendar_bookings: true,
      demo_requests: true
    },
    ai_conversation: {
      handover_auto_qualify: true,
      conversation_engagement: 5, // 5 minutes
      qualification_signals: 2
    },
    time_constraints: {
      max_time_to_qualify_days: 30,
      engagement_recency_hours: 72
    }
  },

  lead_to_opportunity: {
    qualification: {
      min_qualification_score: 70,
      required_bant_elements: ['budget', 'need'],
      pain_points_identified: true,
      decision_maker_contact: false // Not required, nice to have
    },
    engagement: {
      min_conversation_depth: 3, // 3 back-and-forth exchanges
      demo_completed: false,     // Not required
      proposal_requested: false  // Not required
    },
    value: {
      min_deal_size: 1000,       // $1000 minimum
      budget_confirmed: false,   // Preferred but not required
      timeline_defined: true     // Timeline is required
    }
  },

  lead_to_nurture: {
    engagement_decline: {
      no_response_days: 14,      // No response for 14 days
      engagement_score_drop: 20, // Score dropped by 20 points
      conversation_stalled: true // AI conversation stopped progressing
    },
    qualification_issues: {
      budget_too_low: true,      // Budget below threshold
      timeline_too_long: true,   // Timeline > 6 months
      wrong_decision_maker: false // Still worth nurturing
    }
  }
};
```

### **Progression Engine**

```typescript
// @yuzu/campaign-core/src/progression/progression.engine.ts

export class CampaignProgressionEngine {
  constructor(
    private leadLifecycleService: LeadLifecycleService,
    private scoringService: ScoringService,
    private qualificationService: QualificationService,
    private progressionRules: CampaignProgressionRules
  ) {}

  async evaluateContactToLeadProgression(
    contactId: string,
    campaignId: string,
    trigger: ProgressionTrigger
  ): Promise<ProgressionEvaluation> {
    const contact = await this.contactService.getContact(contactId);
    const engagementHistory = await this.getEngagementHistory(contactId, campaignId);
    const rules = this.progressionRules.contact_to_lead;

    const evaluation: ProgressionEvaluation = {
      should_progress: false,
      confidence: 0,
      reasons: [],
      required_actions: [],
      next_evaluation_at: null
    };

    // Check email engagement criteria
    const emailEngagement = this.evaluateEmailEngagement(engagementHistory, rules.email_engagement);
    if (emailEngagement.qualifies) {
      evaluation.reasons.push(emailEngagement.reason);
      evaluation.confidence += emailEngagement.confidence_boost;
    }

    // Check campaign interaction criteria
    const campaignInteraction = this.evaluateCampaignInteraction(engagementHistory, rules.campaign_interaction);
    if (campaignInteraction.qualifies) {
      evaluation.reasons.push(campaignInteraction.reason);
      evaluation.confidence += campaignInteraction.confidence_boost;
    }

    // Check AI conversation criteria
    if (engagementHistory.ai_handover_occurred) {
      const aiConversation = await this.evaluateAIConversation(contactId, rules.ai_conversation);
      if (aiConversation.qualifies) {
        evaluation.reasons.push(aiConversation.reason);
        evaluation.confidence += aiConversation.confidence_boost;
      }
    }

    // Check time constraints
    const timeConstraints = this.evaluateTimeConstraints(contact, engagementHistory, rules.time_constraints);
    if (!timeConstraints.within_limits) {
      evaluation.required_actions.push('Immediate qualification required - time limit approaching');
    }

    // Determine if should progress
    evaluation.should_progress = evaluation.confidence >= 60 && evaluation.reasons.length >= 1;

    // Special cases for immediate progression
    if (trigger.type === 'email_reply' && rules.email_engagement.reply_auto_qualify) {
      evaluation.should_progress = true;
      evaluation.confidence = Math.max(evaluation.confidence, 80);
      evaluation.reasons.push('Auto-qualification: Email reply received');
    }

    if (trigger.type === 'ai_handover' && rules.ai_conversation.handover_auto_qualify) {
      evaluation.should_progress = true;
      evaluation.confidence = Math.max(evaluation.confidence, 75);
      evaluation.reasons.push('Auto-qualification: AI handover triggered');
    }

    return evaluation;
  }

  async executeContactToLeadProgression(
    contactId: string,
    campaignId: string,
    evaluation: ProgressionEvaluation
  ): Promise<ProgressionResult> {
    // Create lead data from campaign context
    const leadData = await this.buildLeadDataFromCampaign(contactId, campaignId, evaluation);

    // Execute progression
    const progressionResult = await this.leadLifecycleService.progressContactToLead(contactId, {
      source: 'campaign',
      campaign_id: campaignId,
      qualification_data: leadData.qualification_data,
      lead_data: leadData.lead_data,
      progression_reason: evaluation.reasons.join(', '),
      confidence: evaluation.confidence
    });

    // Record campaign attribution
    await this.recordCampaignAttribution(contactId, campaignId, 'lead_creation', progressionResult);

    // Trigger follow-up actions
    await this.triggerLeadCreationActions(progressionResult.lead_id, campaignId);

    return {
      success: true,
      lead_id: progressionResult.lead_id,
      progression_type: 'contact_to_lead',
      attribution: await this.calculateCampaignAttribution(progressionResult.lead_id)
    };
  }

  private async buildLeadDataFromCampaign(
    contactId: string,
    campaignId: string,
    evaluation: ProgressionEvaluation
  ): Promise<LeadDataFromCampaign> {
    const contact = await this.contactService.getContact(contactId);
    const campaign = await this.campaignService.getCampaign(campaignId);
    const engagementHistory = await this.getEngagementHistory(contactId, campaignId);

    // Extract qualification data from campaign interactions
    const qualificationData: QualificationData = {
      // Extract pain points from campaign target criteria and content
      pain_points: this.extractPainPointsFromCampaign(campaign, engagementHistory),

      // Infer budget from campaign targeting and engagement
      budget_signals: this.inferBudgetFromCampaign(campaign, engagementHistory),

      // Determine timeline from engagement pattern
      timeline_signals: this.inferTimelineFromEngagement(engagementHistory),

      // Assess authority from contact data and engagement
      authority_signals: this.assessAuthoritySignals(contact, engagementHistory),

      // Calculate initial lead score
      initial_lead_score: await this.scoringService.calculateLeadScore(contactId, {
        source: 'campaign',
        campaign_engagement: engagementHistory,
        qualification_signals: evaluation.reasons
      })
    };

    return {
      qualification_data: qualificationData,
      lead_data: {
        source: 'campaign',
        source_campaign_id: campaignId,
        source_details: {
          campaign_name: campaign.name,
          campaign_type: campaign.type,
          progression_trigger: evaluation.reasons,
          engagement_summary: this.buildEngagementSummary(engagementHistory)
        }
      }
    };
  }
}
```

---

## 📈 Campaign Performance Integration

### **Lead Generation Metrics**

```typescript
// @yuzu/campaign-analytics/src/lead-metrics/campaign-lead.metrics.ts

export class CampaignLeadMetrics {
  constructor(
    private analyticsRepository: AnalyticsRepository,
    private leadLifecycleService: LeadLifecycleService,
    private attributionService: AttributionService
  ) {}

  async generateCampaignLeadReport(
    campaignId: string,
    period: string
  ): Promise<CampaignLeadReport> {
    const [
      basicMetrics,
      progressionMetrics,
      qualificationMetrics,
      revenueMetrics,
      conversionFunnel
    ] = await Promise.all([
      this.calculateBasicLeadMetrics(campaignId, period),
      this.calculateProgressionMetrics(campaignId, period),
      this.calculateQualificationMetrics(campaignId, period),
      this.calculateRevenueMetrics(campaignId, period),
      this.buildConversionFunnel(campaignId, period)
    ]);

    return {
      campaign_id: campaignId,
      period: period,
      generated_at: new Date(),

      basic_metrics: basicMetrics,
      progression_metrics: progressionMetrics,
      qualification_metrics: qualificationMetrics,
      revenue_metrics: revenueMetrics,
      conversion_funnel: conversionFunnel,

      recommendations: await this.generateLeadOptimizationRecommendations(campaignId, {
        basicMetrics,
        progressionMetrics,
        qualificationMetrics,
        revenueMetrics
      })
    };
  }

  private async calculateBasicLeadMetrics(
    campaignId: string,
    period: string
  ): Promise<BasicLeadMetrics> {
    const recipients = await this.getCampaignRecipients(campaignId, period);
    const leadsGenerated = await this.getLeadsGeneratedFromCampaign(campaignId, period);
    const opportunitiesCreated = await this.getOpportunitiesFromCampaign(campaignId, period);

    return {
      total_recipients: recipients.length,
      total_leads_generated: leadsGenerated.length,
      total_opportunities_created: opportunitiesCreated.length,

      lead_conversion_rate: (leadsGenerated.length / recipients.length) * 100,
      opportunity_conversion_rate: (opportunitiesCreated.length / recipients.length) * 100,
      lead_to_opportunity_rate: leadsGenerated.length > 0
        ? (opportunitiesCreated.length / leadsGenerated.length) * 100
        : 0,

      average_time_to_lead: await this.calculateAverageTimeToLead(campaignId, leadsGenerated),
      average_time_to_opportunity: await this.calculateAverageTimeToOpportunity(campaignId, opportunitiesCreated),

      lead_sources: await this.analyzeLeadSources(leadsGenerated),
      progression_triggers: await this.analyzeProgressionTriggers(leadsGenerated)
    };
  }

  private async calculateProgressionMetrics(
    campaignId: string,
    period: string
  ): Promise<ProgressionMetrics> {
    const progressionEvents = await this.getProgressionEvents(campaignId, period);

    return {
      // Contact to Lead progressions
      contact_to_lead: {
        total_progressions: progressionEvents.filter(e => e.type === 'contact_to_lead').length,
        triggers: this.groupBy(
          progressionEvents.filter(e => e.type === 'contact_to_lead'),
          'trigger'
        ),
        average_engagement_score: await this.calculateAverageEngagementScore(
          progressionEvents.filter(e => e.type === 'contact_to_lead')
        ),
        success_rate_by_trigger: await this.calculateSuccessRateByTrigger('contact_to_lead', progressionEvents)
      },

      // Lead to Opportunity progressions
      lead_to_opportunity: {
        total_progressions: progressionEvents.filter(e => e.type === 'lead_to_opportunity').length,
        qualification_scores: await this.analyzeQualificationScores(
          progressionEvents.filter(e => e.type === 'lead_to_opportunity')
        ),
        bant_completion_rates: await this.analyzeBantCompletion(
          progressionEvents.filter(e => e.type === 'lead_to_opportunity')
        ),
        average_conversation_depth: await this.calculateAverageConversationDepth(
          progressionEvents.filter(e => e.type === 'lead_to_opportunity')
        )
      },

      // AI handover effectiveness
      ai_handover: {
        total_handovers: progressionEvents.filter(e => e.trigger === 'ai_handover').length,
        handover_to_lead_rate: await this.calculateHandoverToLeadRate(campaignId),
        handover_to_opportunity_rate: await this.calculateHandoverToOpportunityRate(campaignId),
        average_qualification_time: await this.calculateAverageQualificationTime(campaignId)
      }
    };
  }

  private async calculateRevenueMetrics(
    campaignId: string,
    period: string
  ): Promise<CampaignRevenueMetrics> {
    const opportunities = await this.getOpportunitiesFromCampaign(campaignId, period);
    const closedWon = opportunities.filter(opp => opp.stage === 'closed_won');
    const attribution = await this.attributionService.calculateCampaignRevenue(campaignId, period);

    return {
      total_pipeline_value: opportunities.reduce((sum, opp) => sum + opp.estimated_value, 0),
      total_closed_revenue: closedWon.reduce((sum, opp) => sum + opp.actual_value, 0),

      // Attribution-based revenue
      first_touch_revenue: attribution.first_touch_revenue,
      last_touch_revenue: attribution.last_touch_revenue,
      multi_touch_revenue: attribution.multi_touch_revenue,

      // ROI calculations
      campaign_cost: await this.calculateCampaignCost(campaignId, period),
      roi_first_touch: attribution.first_touch_revenue > 0
        ? ((attribution.first_touch_revenue - await this.calculateCampaignCost(campaignId, period)) / await this.calculateCampaignCost(campaignId, period)) * 100
        : 0,
      roi_multi_touch: attribution.multi_touch_revenue > 0
        ? ((attribution.multi_touch_revenue - await this.calculateCampaignCost(campaignId, period)) / await this.calculateCampaignCost(campaignId, period)) * 100
        : 0,

      // Lead value metrics
      average_lead_value: opportunities.length > 0
        ? opportunities.reduce((sum, opp) => sum + opp.estimated_value, 0) / opportunities.length
        : 0,
      cost_per_lead: await this.calculateCostPerLead(campaignId, period),
      cost_per_opportunity: await this.calculateCostPerOpportunity(campaignId, period),

      // Revenue forecasting
      projected_revenue: await this.calculateProjectedRevenue(campaignId, opportunities),
      revenue_velocity: await this.calculateRevenueVelocity(campaignId, period)
    };
  }
}
```

### **Campaign ROI Analysis**

```typescript
// @yuzu/campaign-analytics/src/roi/campaign-roi.analyzer.ts

export class CampaignROIAnalyzer {
  async calculateComprehensiveROI(campaignId: string): Promise<CampaignROIAnalysis> {
    const [
      directROI,
      attributedROI,
      lifecycleValue,
      costAnalysis
    ] = await Promise.all([
      this.calculateDirectROI(campaignId),
      this.calculateAttributedROI(campaignId),
      this.calculateCustomerLifecycleValue(campaignId),
      this.analyzeCampaignCosts(campaignId)
    ]);

    return {
      campaign_id: campaignId,
      analysis_date: new Date(),

      // Direct ROI (first-touch attribution)
      direct_roi: directROI,

      // Multi-touch attributed ROI
      attributed_roi: attributedROI,

      // Customer lifecycle value impact
      lifecycle_value: lifecycleValue,

      // Cost breakdown
      cost_analysis: costAnalysis,

      // Overall ROI summary
      summary: {
        total_investment: costAnalysis.total_cost,
        total_revenue: Math.max(directROI.total_revenue, attributedROI.total_revenue),
        net_profit: Math.max(directROI.net_profit, attributedROI.net_profit),
        roi_percentage: Math.max(directROI.roi_percentage, attributedROI.roi_percentage),
        payback_period_days: await this.calculatePaybackPeriod(campaignId),
        break_even_point: await this.calculateBreakEvenPoint(campaignId)
      },

      // Performance benchmarks
      benchmarks: await this.getBenchmarkComparison(campaignId),

      // Optimization recommendations
      optimization_recommendations: await this.generateROIOptimizationRecommendations(campaignId)
    };
  }

  private async calculateDirectROI(campaignId: string): Promise<DirectROI> {
    const opportunities = await this.getFirstTouchOpportunities(campaignId);
    const totalRevenue = opportunities
      .filter(opp => opp.stage === 'closed_won')
      .reduce((sum, opp) => sum + opp.actual_value, 0);

    const campaignCost = await this.calculateCampaignCost(campaignId);

    return {
      total_revenue: totalRevenue,
      campaign_cost: campaignCost,
      net_profit: totalRevenue - campaignCost,
      roi_percentage: campaignCost > 0 ? ((totalRevenue - campaignCost) / campaignCost) * 100 : 0,
      leads_generated: await this.getFirstTouchLeadsCount(campaignId),
      opportunities_created: opportunities.length,
      deals_closed: opportunities.filter(opp => opp.stage === 'closed_won').length
    };
  }

  private async generateROIOptimizationRecommendations(
    campaignId: string
  ): Promise<ROIOptimizationRecommendation[]> {
    const performance = await this.analyzeCampaignPerformance(campaignId);
    const recommendations: ROIOptimizationRecommendation[] = [];

    // Low conversion rate optimization
    if (performance.lead_conversion_rate < 5) {
      recommendations.push({
        type: 'conversion_optimization',
        priority: 'high',
        title: 'Improve Lead Conversion Rate',
        description: `Current conversion rate is ${performance.lead_conversion_rate}%. Consider improving email content, targeting, or sequence timing.`,
        expected_impact: {
          revenue_increase_percentage: 15,
          cost_reduction_percentage: 0,
          roi_improvement: 15
        },
        implementation_effort: 'medium',
        actions: [
          'A/B test subject lines and email content',
          'Refine audience targeting criteria',
          'Optimize send times based on engagement data',
          'Improve personalization tokens'
        ]
      });
    }

    // High cost per lead optimization
    if (performance.cost_per_lead > performance.industry_benchmark.cost_per_lead * 1.5) {
      recommendations.push({
        type: 'cost_optimization',
        priority: 'high',
        title: 'Reduce Cost Per Lead',
        description: `Cost per lead ($${performance.cost_per_lead}) is above industry benchmark ($${performance.industry_benchmark.cost_per_lead}).`,
        expected_impact: {
          revenue_increase_percentage: 0,
          cost_reduction_percentage: 25,
          roi_improvement: 33
        },
        implementation_effort: 'low',
        actions: [
          'Review and optimize audience targeting',
          'Reduce email frequency for low-engagement segments',
          'Implement lead scoring to focus on high-quality prospects',
          'Optimize campaign budget allocation'
        ]
      });
    }

    // AI handover optimization
    if (performance.ai_handover_rate < 10) {
      recommendations.push({
        type: 'ai_optimization',
        priority: 'medium',
        title: 'Increase AI Handover Rate',
        description: `Only ${performance.ai_handover_rate}% of recipients trigger AI handover. More handovers typically lead to higher qualification rates.`,
        expected_impact: {
          revenue_increase_percentage: 20,
          cost_reduction_percentage: 0,
          roi_improvement: 20
        },
        implementation_effort: 'medium',
        actions: [
          'Lower AI handover trigger thresholds',
          'Add more high-intent link tracking',
          'Improve email content to encourage replies',
          'Optimize call-to-action placement and copy'
        ]
      });
    }

    return recommendations;
  }
}
```

---

## 🚀 Implementation Roadmap

### **Phase 1: Basic Integration (Week 1-2)**
- ✅ Campaign-lead lifecycle event integration
- ✅ Basic progression triggers (email reply, AI handover)
- ✅ Contact-to-lead progression on campaign engagement
- ✅ Campaign attribution tracking
- ✅ Lead source recording

### **Phase 2: Advanced Progression (Week 3-4)**
- 🔄 Sophisticated progression rules engine
- 🔄 Lead-to-opportunity progression via campaigns
- 🔄 Multi-factor progression evaluation
- 🔄 Time-based progression constraints
- 🔄 Qualification signal extraction

### **Phase 3: Analytics Integration (Week 5)**
- 📋 Campaign lead generation metrics
- 📋 ROI analysis with attribution
- 📋 Conversion funnel analysis
- 📋 Lead quality scoring
- 📋 Performance benchmarking

### **Phase 4: Optimization Engine (Week 6)**
- 📋 Automated progression optimization
- 📋 ROI optimization recommendations
- 📋 Campaign performance predictions
- 📋 Lead scoring model refinement
- 📋 Attribution model optimization

**Next:** Database Schema voor volledige campaign data model.

<function_calls>
<invoke name="TodoWrite">
<parameter name="todos">[{"content": "Analyseer bestaande campaign documentatie", "status": "completed", "activeForm": "Analyseren bestaande campaign documentatie"}, {"content": "Ontwerp campaign management folder structuur", "status": "completed", "activeForm": "Ontwerpen campaign management folder structuur"}, {"content": "Maak README voor campaign management", "status": "completed", "activeForm": "Maken README voor campaign management"}, {"content": "Definieer email campaign architectuur", "status": "completed", "activeForm": "Defini\u00ebren email campaign architectuur"}, {"content": "Update README met package structuur", "status": "completed", "activeForm": "Updaten README met package structuur"}, {"content": "Uitwerken sequence management systeem", "status": "completed", "activeForm": "Uitwerken sequence management systeem"}, {"content": "Definieer AI handover mechanisme", "status": "completed", "activeForm": "Defini\u00ebren AI handover mechanisme"}, {"content": "Integratie met lead lifecycle uitwerken", "status": "completed", "activeForm": "Integratie met lead lifecycle uitwerken"}, {"content": "Database schema voor campaigns ontwerpen", "status": "in_progress", "activeForm": "Database schema voor campaigns ontwerpen"}, {"content": "API endpoints en workflows defini\u00ebren", "status": "pending", "activeForm": "API endpoints en workflows defini\u00ebren"}, {"content": "Implementation roadmap maken", "status": "pending", "activeForm": "Implementation roadmap maken"}]