# AI Handover Mechanism

**Naadloze overgang van email sequences naar conversational AI**

**Version:** 1.0
**Focus:** Intelligent handover triggers en context transfer
**Integration:** Email campaigns → Conversation AI → Lead lifecycle

---

## 🤖 AI Handover Overview

### **Core Concept**
Wanneer een contact tijdens een email sequence toont dat ze geïnteresseerd zijn (door te reageren, links te klikken, of andere engagement), nemen we de email sequence over met conversational AI voor persoonlijke 1-op-1 gesprekken gericht op lead qualification en opportunity creation.

### **Handover Flow**

```mermaid
sequenceDiagram
    participant ES as Email Sequence
    participant DET as Response Detection
    participant AI as AI Handover Service
    participant CONV as Conversation AI
    participant LC as Lead Lifecycle
    participant CRM as CRM Integration

    ES->>DET: Email Reply Detected
    DET->>ES: Stop Sequence
    DET->>AI: Trigger AI Handover

    AI->>AI: Build Conversation Context
    AI->>CONV: Initialize AI Conversation
    AI->>LC: Update Lead Score

    CONV->>CONV: Engage in Conversation
    CONV->>LC: Real-time Qualification
    LC->>CRM: Progress to Opportunity

    Note over ES,CRM: Seamless transition from automation to AI conversation
```

---

## 🎯 Handover Triggers

### **Primary Triggers (Immediate Handover)**

```typescript
// @yuzu/ai-handover/src/triggers/handover-triggers.ts

export interface HandoverTrigger {
  id: string;
  name: string;
  type: HandoverTriggerType;
  priority: 'immediate' | 'high' | 'medium' | 'low';
  conditions: TriggerCondition[];
  action: HandoverAction;
}

export type HandoverTriggerType =
  | 'email_reply'           // Direct email response
  | 'calendar_booking'      // Booked meeting via email link
  | 'demo_request'          // Requested demo
  | 'pricing_inquiry'       // Visited pricing page
  | 'multiple_engagement'   // Multiple opens/clicks
  | 'quick_response'        // Fast reply indicates high intent
  | 'specific_link_click'   // Clicked high-intent links
  | 'form_submission'       // Filled out contact form
  | 'phone_call_request'    // Asked for phone call
  | 'urgent_keywords';      // Used urgent language in reply

// Immediate handover triggers
export const immediateHandoverTriggers: HandoverTrigger[] = [
  {
    id: 'email_reply',
    name: 'Email Reply',
    type: 'email_reply',
    priority: 'immediate',
    conditions: [
      {
        field: 'has_email_reply',
        operator: 'equals',
        value: true
      }
    ],
    action: {
      stop_sequence: true,
      handover_type: 'immediate',
      ai_personality: 'responsive',
      initial_goal: 'acknowledge_and_qualify'
    }
  },
  {
    id: 'calendar_booking',
    name: 'Calendar Booking',
    type: 'calendar_booking',
    priority: 'immediate',
    conditions: [
      {
        field: 'calendar_link_clicked',
        operator: 'equals',
        value: true
      },
      {
        field: 'meeting_booked',
        operator: 'equals',
        value: true
      }
    ],
    action: {
      stop_sequence: true,
      handover_type: 'immediate',
      ai_personality: 'professional',
      initial_goal: 'meeting_confirmation_and_prep'
    }
  },
  {
    id: 'demo_request',
    name: 'Demo Request',
    type: 'demo_request',
    priority: 'immediate',
    conditions: [
      {
        field: 'demo_requested',
        operator: 'equals',
        value: true
      }
    ],
    action: {
      stop_sequence: true,
      handover_type: 'immediate',
      ai_personality: 'consultative',
      initial_goal: 'demo_scheduling_and_needs_assessment'
    }
  },
  {
    id: 'urgent_keywords',
    name: 'Urgent Keywords',
    type: 'urgent_keywords',
    priority: 'immediate',
    conditions: [
      {
        field: 'reply_content',
        operator: 'contains_any',
        value: ['urgent', 'asap', 'immediately', 'today', 'this week', 'emergency']
      }
    ],
    action: {
      stop_sequence: true,
      handover_type: 'immediate',
      ai_personality: 'responsive',
      initial_goal: 'urgent_needs_assessment'
    }
  }
];

// High-priority handover triggers
export const highPriorityHandoverTriggers: HandoverTrigger[] = [
  {
    id: 'pricing_page_visit',
    name: 'Pricing Page Visit',
    type: 'pricing_inquiry',
    priority: 'high',
    conditions: [
      {
        field: 'visited_url',
        operator: 'contains',
        value: 'pricing'
      }
    ],
    action: {
      stop_sequence: true,
      handover_type: 'delayed',
      delay_minutes: 30,
      ai_personality: 'consultative',
      initial_goal: 'pricing_discussion_and_value_assessment'
    }
  },
  {
    id: 'multiple_high_engagement',
    name: 'Multiple High Engagement',
    type: 'multiple_engagement',
    priority: 'high',
    conditions: [
      {
        field: 'email_opens',
        operator: 'greater_than_or_equal',
        value: 3
      },
      {
        field: 'link_clicks',
        operator: 'greater_than_or_equal',
        value: 2
      }
    ],
    action: {
      stop_sequence: true,
      handover_type: 'delayed',
      delay_minutes: 60,
      ai_personality: 'friendly',
      initial_goal: 'engagement_acknowledgment_and_qualification'
    }
  },
  {
    id: 'quick_response',
    name: 'Quick Response',
    type: 'quick_response',
    priority: 'high',
    conditions: [
      {
        field: 'response_time_minutes',
        operator: 'less_than',
        value: 60
      }
    ],
    action: {
      stop_sequence: true,
      handover_type: 'immediate',
      ai_personality: 'responsive',
      initial_goal: 'capitalize_on_immediate_interest'
    }
  }
];
```

### **Engagement-Based Triggers**

```typescript
// @yuzu/ai-handover/src/triggers/engagement-triggers.ts

export class EngagementTriggerEvaluator {
  constructor(
    private engagementService: EngagementService,
    private sequenceTracker: SequenceTracker
  ) {}

  async evaluateEngagementTriggers(
    recipientId: string,
    sequenceId: string,
    event: EngagementEvent
  ): Promise<HandoverTriggerResult> {
    const engagementHistory = await this.engagementService.getEngagementHistory(recipientId, sequenceId);
    const engagementScore = await this.calculateEngagementScore(engagementHistory);

    // Check threshold-based triggers
    const triggers: HandoverTriggerResult[] = [];

    // Multiple opens trigger
    if (engagementHistory.email_opens >= 3 && event.type === 'email_opened') {
      triggers.push({
        trigger_id: 'multiple_opens',
        priority: 'high',
        confidence: this.calculateConfidence(engagementHistory),
        reason: `Recipient opened ${engagementHistory.email_opens} emails, showing high interest`,
        action: {
          stop_sequence: true,
          handover_type: 'delayed',
          delay_minutes: 120,
          ai_personality: 'consultative',
          initial_goal: 'acknowledge_engagement_and_assess_needs'
        }
      });
    }

    // Rapid engagement trigger
    if (this.isRapidEngagement(engagementHistory)) {
      triggers.push({
        trigger_id: 'rapid_engagement',
        priority: 'high',
        confidence: 0.85,
        reason: 'Multiple engagements in short time period',
        action: {
          stop_sequence: true,
          handover_type: 'immediate',
          ai_personality: 'responsive',
          initial_goal: 'capitalize_on_immediate_interest'
        }
      });
    }

    // Specific behavior patterns
    if (this.showsQualificationBehavior(engagementHistory)) {
      triggers.push({
        trigger_id: 'qualification_behavior',
        priority: 'high',
        confidence: 0.75,
        reason: 'Engagement pattern indicates qualification readiness',
        action: {
          stop_sequence: true,
          handover_type: 'delayed',
          delay_minutes: 60,
          ai_personality: 'professional',
          initial_goal: 'formal_qualification_assessment'
        }
      });
    }

    // Return highest priority trigger
    return triggers.length > 0
      ? triggers.sort((a, b) => this.priorityScore(b.priority) - this.priorityScore(a.priority))[0]
      : null;
  }

  private calculateEngagementScore(history: EngagementHistory): number {
    let score = 0;

    // Email engagement scoring
    score += history.email_opens * 5;
    score += history.link_clicks * 10;
    score += history.email_replies * 40;
    score += history.email_forwards * 25;

    // Time-based bonuses
    if (history.quick_responses > 0) {
      score += 20; // Bonus for quick responses
    }

    // Recency bonus
    const daysSinceLastEngagement = (Date.now() - history.last_engagement_at.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceLastEngagement <= 1) {
      score += 15; // Recent engagement bonus
    }

    return Math.min(score, 100); // Cap at 100
  }

  private isRapidEngagement(history: EngagementHistory): boolean {
    // Check if multiple engagements happened within a short timeframe
    const recentEngagements = history.events.filter(
      event => Date.now() - event.timestamp.getTime() < 2 * 60 * 60 * 1000 // 2 hours
    );

    return recentEngagements.length >= 3;
  }

  private showsQualificationBehavior(history: EngagementHistory): boolean {
    // Look for patterns that indicate readiness for qualification
    const qualificationIndicators = [
      history.pricing_page_visits > 0,
      history.case_study_downloads > 0,
      history.product_page_visits > 1,
      history.email_opens >= 2 && history.link_clicks >= 1
    ];

    return qualificationIndicators.filter(Boolean).length >= 2;
  }
}
```

---

## 🔄 Handover Process

### **Handover Orchestrator**

```typescript
// @yuzu/ai-handover/src/orchestrator/handover.orchestrator.ts

export class HandoverOrchestrator {
  constructor(
    private sequenceScheduler: SequenceScheduler,
    private contextBuilder: ConversationContextBuilder,
    private conversationAI: ConversationAIService,
    private unipileService: UnipileService,
    private leadLifecycleService: LeadLifecycleService,
    private notificationService: NotificationService
  ) {}

  async executeHandover(handoverRequest: HandoverRequest): Promise<HandoverResult> {
    const { sequence_id, recipient_id, trigger, trigger_data } = handoverRequest;

    try {
      // 1. Stop the email sequence
      await this.stopSequence(sequence_id, recipient_id, trigger);

      // 2. Build conversation context
      const context = await this.contextBuilder.buildHandoverContext({
        sequence_id,
        recipient_id,
        trigger,
        trigger_data
      });

      // 3. Initialize AI conversation
      const conversation = await this.conversationAI.initializeConversation({
        contact_id: recipient_id,
        source: 'email_campaign_handover',
        context: context,
        personality: trigger.action.ai_personality,
        goals: [trigger.action.initial_goal, 'qualify_lead', 'progress_opportunity']
      });

      // 4. Send initial AI response (if not immediate reply)
      if (trigger.trigger_type !== 'email_reply') {
        await this.sendInitialAIResponse(conversation, context, trigger);
      } else {
        // For email replies, respond to the original message
        await this.respondToEmailReply(conversation, context, trigger_data);
      }

      // 5. Update lead lifecycle
      await this.updateLeadLifecycle(recipient_id, sequence_id, trigger, conversation);

      // 6. Notify sales team if high-priority
      if (trigger.priority === 'immediate' || trigger.priority === 'high') {
        await this.notifySalesTeam(recipient_id, sequence_id, trigger, conversation);
      }

      // 7. Record handover event
      await this.recordHandoverEvent({
        sequence_id,
        recipient_id,
        conversation_id: conversation.id,
        trigger,
        context_summary: context.summary,
        timestamp: new Date()
      });

      return {
        success: true,
        conversation_id: conversation.id,
        handover_type: trigger.action.handover_type,
        initial_response_sent: true
      };

    } catch (error) {
      await this.handleHandoverError(sequence_id, recipient_id, trigger, error);
      throw error;
    }
  }

  private async stopSequence(
    sequenceId: string,
    recipientId: string,
    trigger: HandoverTrigger
  ): Promise<void> {
    await this.sequenceScheduler.stopSequenceForRecipient(sequenceId, recipientId, {
      reason: 'ai_handover',
      trigger_type: trigger.trigger_type,
      final_step: await this.getCurrentSequenceStep(sequenceId, recipientId),
      stopped_at: new Date()
    });
  }

  private async sendInitialAIResponse(
    conversation: Conversation,
    context: ConversationContext,
    trigger: HandoverTrigger
  ): Promise<void> {
    // Generate contextual initial message
    const initialMessage = await this.conversationAI.generateInitialHandoverMessage({
      conversation_id: conversation.id,
      trigger_type: trigger.trigger_type,
      context: context,
      personality: trigger.action.ai_personality,
      goal: trigger.action.initial_goal
    });

    // Send via Unipile
    await this.unipileService.sendEmail({
      account_id: context.sender_account_id,
      to: [{ email: context.contact.email, name: context.contact.name }],
      subject: this.generateHandoverSubject(trigger, context),
      body: initialMessage.content,
      body_type: 'html',
      custom_fields: {
        conversation_id: conversation.id,
        handover_trigger: trigger.trigger_type,
        ai_generated: 'true'
      }
    });
  }

  private async respondToEmailReply(
    conversation: Conversation,
    context: ConversationContext,
    triggerData: any
  ): Promise<void> {
    const originalReply = triggerData.reply_content;

    // Generate AI response to the reply
    const aiResponse = await this.conversationAI.generateReplyResponse({
      conversation_id: conversation.id,
      original_message: originalReply,
      context: context,
      analysis_goals: ['understand_intent', 'identify_pain_points', 'assess_urgency']
    });

    // Send reply via Unipile
    await this.unipileService.replyToEmail({
      account_id: context.sender_account_id,
      original_message_id: triggerData.unipile_message_id,
      reply_content: aiResponse.content,
      custom_fields: {
        conversation_id: conversation.id,
        ai_generated: 'true',
        reply_to_handover: 'true'
      }
    });
  }

  private generateHandoverSubject(trigger: HandoverTrigger, context: ConversationContext): string {
    const name = context.contact.firstName || context.contact.name;

    switch (trigger.trigger_type) {
      case 'pricing_inquiry':
        return `Re: Pricing for ${context.contact.company} - ${name}`;

      case 'multiple_engagement':
        return `Following up on your interest - ${name}`;

      case 'calendar_booking':
        return `Confirming your meeting request - ${name}`;

      case 'demo_request':
        return `Demo scheduling for ${context.contact.company}`;

      default:
        return `Re: ${context.campaign.name}`;
    }
  }
}
```

### **Conversation Context Builder**

```typescript
// @yuzu/ai-handover/src/context/context.builder.ts

export class ConversationContextBuilder {
  constructor(
    private contactService: ContactService,
    private campaignService: CampaignService,
    private sequenceTracker: SequenceTracker,
    private engagementService: EngagementService
  ) {}

  async buildHandoverContext(params: HandoverContextParams): Promise<ConversationContext> {
    const { sequence_id, recipient_id, trigger, trigger_data } = params;

    // Get base entities
    const [contact, campaign, sequence, engagementHistory] = await Promise.all([
      this.contactService.getContact(recipient_id),
      this.campaignService.getCampaign(sequence_id),
      this.sequenceTracker.getSequenceProgress(sequence_id, recipient_id),
      this.engagementService.getEngagementHistory(recipient_id, sequence_id)
    ]);

    return {
      // Contact information
      contact: {
        id: contact.id,
        name: contact.full_name,
        firstName: contact.first_name,
        lastName: contact.last_name,
        email: contact.email,
        company: contact.company,
        title: contact.job_title,
        industry: contact.industry,
        company_size: contact.company_size,
        location: contact.location
      },

      // Campaign context
      campaign: {
        id: campaign.id,
        name: campaign.name,
        type: campaign.type,
        objective: campaign.primary_objective,
        target_personas: campaign.target_personas,
        value_propositions: campaign.value_propositions
      },

      // Sequence context
      sequence: {
        id: sequence_id,
        name: sequence.sequence_name,
        current_step: sequence.current_step,
        emails_sent: sequence.emails_sent,
        last_email_sent_at: sequence.last_email_sent_at,
        email_subjects: this.getEmailSubjects(sequence)
      },

      // Engagement history
      engagement: {
        total_opens: engagementHistory.email_opens,
        total_clicks: engagementHistory.link_clicks,
        total_replies: engagementHistory.email_replies,
        engagement_score: engagementHistory.engagement_score,
        last_engagement_at: engagementHistory.last_engagement_at,
        engagement_pattern: this.analyzeEngagementPattern(engagementHistory),
        high_intent_signals: this.identifyHighIntentSignals(engagementHistory)
      },

      // Handover trigger context
      handover: {
        trigger_type: trigger.trigger_type,
        trigger_reason: trigger.reason,
        trigger_confidence: trigger.confidence,
        trigger_data: trigger_data,
        urgency_level: this.assessUrgencyLevel(trigger, trigger_data)
      },

      // Business context
      business: {
        our_company: campaign.company_profile,
        our_value_proposition: campaign.value_propositions,
        target_pain_points: campaign.target_pain_points,
        competitive_advantages: campaign.competitive_advantages,
        typical_objections: campaign.common_objections,
        success_stories: campaign.relevant_case_studies
      },

      // Conversation goals
      goals: this.defineConversationGoals(trigger, contact, engagementHistory),

      // Summary for AI
      summary: this.generateContextSummary(contact, campaign, trigger, engagementHistory)
    };
  }

  private defineConversationGoals(
    trigger: HandoverTrigger,
    contact: Contact,
    engagement: EngagementHistory
  ): ConversationGoal[] {
    const goals: ConversationGoal[] = [];

    // Base goals based on trigger type
    switch (trigger.trigger_type) {
      case 'email_reply':
        goals.push(
          { type: 'acknowledge_response', priority: 'high' },
          { type: 'understand_specific_needs', priority: 'high' },
          { type: 'qualify_bant_criteria', priority: 'medium' }
        );
        break;

      case 'calendar_booking':
        goals.push(
          { type: 'confirm_meeting_details', priority: 'high' },
          { type: 'prepare_meeting_agenda', priority: 'medium' },
          { type: 'gather_preliminary_requirements', priority: 'medium' }
        );
        break;

      case 'pricing_inquiry':
        goals.push(
          { type: 'understand_budget_context', priority: 'high' },
          { type: 'present_value_proposition', priority: 'high' },
          { type: 'schedule_deeper_discussion', priority: 'medium' }
        );
        break;

      case 'demo_request':
        goals.push(
          { type: 'schedule_demo', priority: 'high' },
          { type: 'understand_use_case', priority: 'high' },
          { type: 'identify_decision_makers', priority: 'medium' }
        );
        break;

      default:
        goals.push(
          { type: 'assess_interest_level', priority: 'high' },
          { type: 'identify_pain_points', priority: 'medium' },
          { type: 'determine_next_steps', priority: 'medium' }
        );
    }

    // Add progression goals based on contact status
    if (!contact.is_qualified_lead) {
      goals.push({ type: 'qualify_as_lead', priority: 'high' });
    }

    if (engagement.engagement_score >= 70) {
      goals.push({ type: 'progress_to_opportunity', priority: 'medium' });
    }

    return goals;
  }

  private generateContextSummary(
    contact: Contact,
    campaign: Campaign,
    trigger: HandoverTrigger,
    engagement: EngagementHistory
  ): string {
    return `
AI Handover Context Summary:

Contact: ${contact.full_name} from ${contact.company}
Role: ${contact.job_title} in ${contact.industry}
Campaign: ${campaign.name} (${campaign.type})

Handover Trigger: ${trigger.trigger_type} (${trigger.priority} priority)
Reason: ${trigger.reason}

Engagement History:
- ${engagement.email_opens} email opens
- ${engagement.link_clicks} link clicks
- ${engagement.email_replies} replies
- Engagement score: ${engagement.engagement_score}/100

Key Context:
- Sequence step reached: ${engagement.last_sequence_step}
- Last engagement: ${engagement.last_engagement_at}
- High intent signals: ${engagement.high_intent_signals?.join(', ') || 'none'}

Conversation Objective:
Move from automated email sequence to personalized AI conversation for lead qualification and opportunity progression.
    `.trim();
  }
}
```

---

## 🧠 AI Conversation Integration

### **Conversation AI Service Interface**

```typescript
// @yuzu/ai-handover/src/integration/conversation-ai.interface.ts

export interface ConversationAIService {
  initializeConversation(params: InitializeConversationParams): Promise<Conversation>;
  generateInitialHandoverMessage(params: InitialHandoverMessageParams): Promise<AIMessage>;
  generateReplyResponse(params: ReplyResponseParams): Promise<AIMessage>;
  processIncomingMessage(params: IncomingMessageParams): Promise<ConversationResult>;
  updateConversationContext(conversationId: string, context: Partial<ConversationContext>): Promise<void>;
  getConversationSummary(conversationId: string): Promise<ConversationSummary>;
}

export interface InitializeConversationParams {
  contact_id: string;
  source: 'email_campaign_handover';
  context: ConversationContext;
  personality: AIPersonality;
  goals: ConversationGoal[];
}

export interface InitialHandoverMessageParams {
  conversation_id: string;
  trigger_type: HandoverTriggerType;
  context: ConversationContext;
  personality: AIPersonality;
  goal: string;
}

export interface ConversationResult {
  response_message: string;
  intent_analysis: IntentAnalysis;
  lead_qualification_update: LeadQualificationUpdate;
  next_actions: NextAction[];
  conversation_status: ConversationStatus;
}

export interface IntentAnalysis {
  primary_intent: 'information_seeking' | 'objection' | 'interest' | 'ready_to_buy' | 'not_interested';
  confidence: number;
  pain_points_mentioned: string[];
  urgency_signals: string[];
  budget_signals: string[];
  decision_maker_signals: string[];
}

export interface LeadQualificationUpdate {
  bant_updates: {
    budget?: BudgetQualification;
    authority?: AuthorityQualification;
    need?: NeedQualification;
    timeline?: TimelineQualification;
  };
  qualification_score_change: number;
  progression_recommendation: 'continue_conversation' | 'schedule_meeting' | 'create_opportunity' | 'nurture';
}
```

### **AI Message Generation**

```typescript
// @yuzu/ai-handover/src/ai/message.generator.ts

export class AIMessageGenerator {
  constructor(
    private aiService: ConversationAIService,
    private contextService: ContextService
  ) {}

  async generateHandoverMessage(
    trigger: HandoverTrigger,
    context: ConversationContext
  ): Promise<string> {
    const messageTemplates = this.getMessageTemplates(trigger.trigger_type);
    const personalizedTemplate = this.selectOptimalTemplate(messageTemplates, context);

    return await this.aiService.generateMessage({
      template: personalizedTemplate,
      context: context,
      personality: trigger.action.ai_personality,
      goals: [trigger.action.initial_goal],
      constraints: {
        max_length: 300,
        tone: 'professional_yet_friendly',
        include_value_proposition: true,
        include_next_step: true
      }
    });
  }

  private getMessageTemplates(triggerType: HandoverTriggerType): MessageTemplate[] {
    const templates: Record<HandoverTriggerType, MessageTemplate[]> = {
      email_reply: [
        {
          id: 'acknowledge_reply',
          template: `Hi {{firstName}},

Thank you for your reply! I'm excited to help {{company}} with {{painPoint}}.

Based on what you've shared, it sounds like {{specificNeed}}. We've helped similar {{industry}} companies achieve {{benefit}} in {{timeframe}}.

Would you be open to a brief conversation to discuss your specific situation? I can share some insights that might be immediately valuable.

Best regards,
{{aiName}}`,
          use_cases: ['general_reply', 'interest_expression']
        },
        {
          id: 'urgent_reply',
          template: `Hi {{firstName}},

I see this is urgent for {{company}}. Let me help you quickly.

For {{urgentNeed}}, we typically recommend {{solution}} which can be implemented in {{quickTimeframe}}.

I'm available for a call today to discuss immediate next steps. When works best for you?

Best regards,
{{aiName}}`,
          use_cases: ['urgent_needs', 'time_sensitive']
        }
      ],

      pricing_inquiry: [
        {
          id: 'pricing_context',
          template: `Hi {{firstName}},

I noticed you checked out our pricing for {{company}}.

Before diving into specifics, I'd love to understand your situation better. Our pricing varies based on {{factors}}, and I want to make sure you see options that make sense for {{company}}.

What's driving the need for {{solutionCategory}} at {{company}} right now?

Best regards,
{{aiName}}`,
          use_cases: ['pricing_page_visit', 'cost_inquiry']
        }
      ],

      multiple_engagement: [
        {
          id: 'engagement_acknowledgment',
          template: `Hi {{firstName}},

I noticed you've been engaging with our content about {{topic}}. Your interest in {{specificAreas}} tells me you're thinking seriously about {{solutionCategory}} for {{company}}.

I'd love to share some specific insights about how companies like {{company}} are approaching {{challenge}}.

Would a brief conversation be valuable? I can share some examples that might be immediately relevant.

Best regards,
{{aiName}}`,
          use_cases: ['high_engagement', 'content_consumption']
        }
      ],

      calendar_booking: [
        {
          id: 'meeting_confirmation',
          template: `Hi {{firstName}},

Great! I see you booked a meeting for {{meetingTime}}. I'm looking forward to discussing {{topic}} with you.

To make our time most valuable, could you share:
- What's the main challenge you're looking to solve?
- What's your timeline for implementing a solution?

I'll prepare some specific examples relevant to {{company}} and {{industry}}.

See you {{meetingTime}}!

Best regards,
{{aiName}}`,
          use_cases: ['meeting_booked', 'demo_scheduled']
        }
      ]
    };

    return templates[triggerType] || templates.email_reply;
  }
}
```

---

## 📈 Lead Progression Integration

### **Handover Lead Progression**

```typescript
// @yuzu/ai-handover/src/progression/handover-progression.service.ts

export class HandoverProgressionService {
  constructor(
    private leadLifecycleService: LeadLifecycleService,
    private conversationAnalyzer: ConversationAnalyzer,
    private scoringService: ScoringService
  ) {}

  async processHandoverProgression(handover: HandoverEvent): Promise<ProgressionResult> {
    const { sequence_id, recipient_id, trigger, conversation_id } = handover;

    // 1. Update engagement score based on handover trigger
    const engagementBoost = this.calculateHandoverEngagementBoost(trigger);
    await this.leadLifecycleService.updateEngagementScore(
      recipient_id,
      'campaign_handover',
      engagementBoost
    );

    // 2. Analyze conversation context for qualification signals
    const qualificationSignals = await this.extractQualificationSignals(trigger, handover.context);

    // 3. Update lead qualification data
    if (qualificationSignals.length > 0) {
      await this.leadLifecycleService.updateQualificationData(recipient_id, {
        signals: qualificationSignals,
        source: 'campaign_handover',
        confidence: trigger.confidence,
        timestamp: new Date()
      });
    }

    // 4. Evaluate lead progression
    const progressionAnalysis = await this.leadLifecycleService.evaluateLeadProgression(recipient_id, {
      trigger: 'campaign_handover',
      context: {
        handover_trigger: trigger.trigger_type,
        engagement_level: 'high',
        source: 'email_campaign',
        conversation_initiated: true
      }
    });

    // 5. Execute progression if triggered
    if (progressionAnalysis.contactToLead.triggered) {
      await this.executeContactToLeadProgression(recipient_id, handover, progressionAnalysis);
    }

    if (progressionAnalysis.leadToOpportunity.triggered) {
      await this.executeLeadToOpportunityProgression(recipient_id, handover, progressionAnalysis);
    }

    return {
      engagement_boost: engagementBoost,
      qualification_signals: qualificationSignals,
      progression_executed: progressionAnalysis.contactToLead.triggered || progressionAnalysis.leadToOpportunity.triggered,
      next_actions: this.determineNextActions(progressionAnalysis, trigger)
    };
  }

  private calculateHandoverEngagementBoost(trigger: HandoverTrigger): number {
    const boosts: Record<HandoverTriggerType, number> = {
      email_reply: 40,
      calendar_booking: 60,
      demo_request: 50,
      pricing_inquiry: 35,
      multiple_engagement: 25,
      quick_response: 30,
      specific_link_click: 20,
      form_submission: 45,
      phone_call_request: 55,
      urgent_keywords: 35
    };

    return boosts[trigger.trigger_type] || 20;
  }

  private async extractQualificationSignals(
    trigger: HandoverTrigger,
    context: ConversationContext
  ): Promise<QualificationSignal[]> {
    const signals: QualificationSignal[] = [];

    // Extract signals based on trigger type
    switch (trigger.trigger_type) {
      case 'email_reply':
        if (trigger.trigger_data?.reply_content) {
          const contentSignals = await this.analyzeReplyContent(trigger.trigger_data.reply_content);
          signals.push(...contentSignals);
        }
        break;

      case 'calendar_booking':
        signals.push({
          type: 'timeline',
          value: 'immediate',
          confidence: 0.8,
          source: 'calendar_booking'
        });
        break;

      case 'pricing_inquiry':
        signals.push({
          type: 'budget',
          value: 'budget_conscious',
          confidence: 0.7,
          source: 'pricing_page_visit'
        });
        break;

      case 'demo_request':
        signals.push({
          type: 'need',
          value: 'evaluation_phase',
          confidence: 0.8,
          source: 'demo_request'
        });
        break;
    }

    // Extract signals from engagement pattern
    const engagementSignals = this.analyzeEngagementPattern(context.engagement);
    signals.push(...engagementSignals);

    return signals;
  }

  private async analyzeReplyContent(replyContent: string): Promise<QualificationSignal[]> {
    const signals: QualificationSignal[] = [];

    // Analyze for budget signals
    const budgetKeywords = ['budget', 'cost', 'price', 'expensive', 'affordable', '$', 'investment'];
    if (budgetKeywords.some(keyword => replyContent.toLowerCase().includes(keyword))) {
      signals.push({
        type: 'budget',
        value: 'budget_mentioned',
        confidence: 0.6,
        source: 'email_reply_content'
      });
    }

    // Analyze for timeline signals
    const urgencyKeywords = ['urgent', 'asap', 'immediately', 'this week', 'this month', 'soon'];
    if (urgencyKeywords.some(keyword => replyContent.toLowerCase().includes(keyword))) {
      signals.push({
        type: 'timeline',
        value: 'urgent',
        confidence: 0.8,
        source: 'email_reply_content'
      });
    }

    // Analyze for authority signals
    const authorityKeywords = ['decision', 'team', 'evaluate', 'approval', 'meeting', 'discuss'];
    if (authorityKeywords.some(keyword => replyContent.toLowerCase().includes(keyword))) {
      signals.push({
        type: 'authority',
        value: 'decision_involvement',
        confidence: 0.5,
        source: 'email_reply_content'
      });
    }

    // Analyze for need signals
    const painKeywords = ['problem', 'challenge', 'issue', 'difficult', 'struggle', 'need', 'help'];
    if (painKeywords.some(keyword => replyContent.toLowerCase().includes(keyword))) {
      signals.push({
        type: 'need',
        value: 'pain_point_mentioned',
        confidence: 0.7,
        source: 'email_reply_content'
      });
    }

    return signals;
  }
}
```

---

## 🚀 Implementation Roadmap

### **Phase 1: Core Handover Engine (Week 1-2)**
- ✅ Handover trigger definitions
- ✅ Trigger evaluation engine
- ✅ Basic handover orchestrator
- ✅ Sequence termination on triggers
- ✅ Context builder foundation

### **Phase 2: AI Integration (Week 3)**
- 🔄 Conversation AI service interface
- 🔄 Initial message generation
- 🔄 Reply handling for email responses
- 🔄 Context transfer to AI system
- 🔄 Conversation initialization

### **Phase 3: Advanced Triggers (Week 4)**
- 📋 Engagement pattern analysis
- 📋 Behavioral trigger evaluation
- 📋 Multi-factor trigger combinations
- 📋 Confidence scoring for triggers
- 📋 Dynamic trigger adjustment

### **Phase 4: Lead Progression (Week 5)**
- 📋 Handover qualification signal extraction
- 📋 Lead lifecycle integration
- 📋 Automatic progression on handover
- 📋 Progression analytics
- 📋 Sales team notifications

**Next:** Lead Lifecycle Integration voor complete workflow van contact tot opportunity.