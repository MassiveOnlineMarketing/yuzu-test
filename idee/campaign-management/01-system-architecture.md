# Campaign System Architecture
**Complete Technical Architecture & Implementation Guide**

> **Detailed system design voor het Campaign Management System - van data layer tot UI**

---

## 📐 **System Architecture Overview**

### **High-Level Architecture**
```mermaid
graph TB
    UI[Campaign Builder UI] --> API[Campaign API Gateway]
    API --> AUTH[Authentication Service]
    API --> CAMP[Campaign Service]
    API --> LEAD[Lead Lifecycle Service]

    CAMP --> QUEUE[Message Queue]
    CAMP --> DB[(Campaign Database)]
    CAMP --> REDIS[(Redis Cache)]

    QUEUE --> EMAIL[Email Service]
    QUEUE --> LINKEDIN[LinkedIn Service]
    QUEUE --> WHATSAPP[WhatsApp Service]
    QUEUE --> AI[AI Conversation Service]

    EMAIL --> TRACK[Tracking Service]
    LINKEDIN --> TRACK
    WHATSAPP --> TRACK
    AI --> TRACK

    TRACK --> ANALYTICS[Analytics Engine]
    TRACK --> LEAD

    ANALYTICS --> DASH[Analytics Dashboard]
    LEAD --> CRM[CRM Integration]
```

### **Microservices Architecture**
Het systeem bestaat uit deze **loosely coupled** microservices:

1. **🎯 Campaign Management Service** - Core campaign CRUD & orchestration
2. **📧 Channel Services** - Email, LinkedIn, WhatsApp, AI Chat
3. **📊 Analytics Engine** - Real-time metrics & reporting
4. **🔄 Lead Lifecycle Service** - Existing lead progression system
5. **🎨 Content Generation Service** - AI-powered content creation
6. **📈 Tracking & Attribution** - Cross-channel event tracking
7. **⚡ Real-time Notification** - WebSocket voor live updates

---

## 🏗️ **Service Layer Architecture**

### **1. Campaign Management Service**

**Verantwoordelijkheden:**
- Campaign CRUD operations
- Audience segmentation & targeting
- Campaign scheduling & orchestration
- Template management
- A/B testing framework

**Technology Stack:**
```typescript
// packages/campaign-service/src/campaign.service.ts
export class CampaignService {
  constructor(
    private db: DatabaseService,
    private queue: QueueService,
    private analytics: AnalyticsService,
    private contentService: ContentGenerationService
  ) {}

  // Core campaign operations
  async createCampaign(campaignData: CreateCampaignDto): Promise<Campaign> {
    const campaign = await this.db.campaigns.create(campaignData);

    // Generate audience
    const audience = await this.segmentAudience(campaign.target_criteria);

    // Schedule campaign
    if (campaign.scheduled_time) {
      await this.scheduleCampaign(campaign.id, campaign.scheduled_time);
    }

    // Setup A/B testing
    if (campaign.ab_testing_enabled) {
      await this.setupABTest(campaign.id, campaign.ab_test_config);
    }

    return campaign;
  }

  async segmentAudience(criteria: TargetingCriteria): Promise<Contact[]> {
    const query = this.buildSegmentationQuery(criteria);
    const contacts = await this.db.contacts.findMany(query);

    // Apply ML-based lookalike modeling
    if (criteria.lookalike_source) {
      const lookalikes = await this.findLookalikeContacts(
        criteria.lookalike_source,
        criteria.similarity_percentage
      );
      contacts.push(...lookalikes);
    }

    return this.deduplicateAndFilter(contacts, criteria.exclusions);
  }

  async launchCampaign(campaignId: string): Promise<void> {
    const campaign = await this.getCampaign(campaignId);
    const recipients = await this.getCampaignRecipients(campaignId);

    // Update campaign status
    await this.updateCampaignStatus(campaignId, 'active');

    // Queue messages for sending
    for (const recipient of recipients) {
      const personalizedContent = await this.personalizeContent(
        campaign,
        recipient
      );

      await this.queue.add(`send_${campaign.type}`, {
        campaignId,
        recipientId: recipient.id,
        content: personalizedContent,
        sendTime: this.calculateOptimalSendTime(recipient)
      });
    }
  }

  private async personalizeContent(
    campaign: Campaign,
    recipient: Contact
  ): Promise<PersonalizedContent> {
    const tokens = this.extractPersonalizationTokens(campaign.content_template);
    const personalizedData = await this.contentService.generatePersonalizedData(
      recipient,
      tokens,
      campaign.company_profile
    );

    return this.contentService.renderTemplate(
      campaign.content_template,
      personalizedData
    );
  }
}
```

**API Endpoints:**
```typescript
// Campaign CRUD
POST   /api/campaigns                    // Create campaign
GET    /api/campaigns                    // List campaigns
GET    /api/campaigns/:id                // Get campaign details
PUT    /api/campaigns/:id                // Update campaign
DELETE /api/campaigns/:id                // Delete campaign

// Campaign execution
POST   /api/campaigns/:id/launch         // Launch campaign
POST   /api/campaigns/:id/pause          // Pause campaign
POST   /api/campaigns/:id/resume         // Resume campaign
POST   /api/campaigns/:id/stop           // Stop campaign

// Campaign testing
POST   /api/campaigns/:id/test-send      // Send test message
GET    /api/campaigns/:id/preview        // Preview campaign content
POST   /api/campaigns/:id/ab-test        // Setup A/B test

// Audience management
POST   /api/campaigns/:id/audience       // Set campaign audience
GET    /api/campaigns/:id/recipients     // Get campaign recipients
POST   /api/campaigns/:id/exclude        // Add exclusions
```

### **2. Channel Services**

**Email Service:**
```typescript
// packages/email-service/src/email.service.ts
export class EmailService {
  constructor(
    private smtpProvider: SMTPProvider, // SendGrid, AWS SES, etc.
    private trackingService: TrackingService,
    private deliverabilityService: DeliverabilityService
  ) {}

  async sendEmail(job: EmailJob): Promise<EmailResult> {
    const { campaignId, recipientId, content, sendTime } = job.data;

    // Pre-send validation
    await this.validateEmail(content);
    await this.checkDeliverability(content);

    // Add tracking pixels and links
    const trackedContent = await this.addTracking(content, campaignId, recipientId);

    // Send email
    const result = await this.smtpProvider.send({
      to: content.recipient_email,
      from: content.sender_email,
      subject: content.subject,
      html: trackedContent.html,
      text: trackedContent.text
    });

    // Track sending
    await this.trackingService.recordSent(campaignId, recipientId, result);

    return result;
  }

  async handleBounce(webhookData: BounceWebhook): Promise<void> {
    const { campaignId, recipientId, bounceType, reason } = webhookData;

    await this.trackingService.recordBounce(campaignId, recipientId, {
      type: bounceType, // hard, soft, complaint
      reason,
      timestamp: new Date()
    });

    // Update contact deliverability status
    if (bounceType === 'hard') {
      await this.updateContactDeliverability(recipientId, 'undeliverable');
    }
  }

  async handleOpen(webhookData: OpenWebhook): Promise<void> {
    const { campaignId, recipientId, userAgent, ipAddress } = webhookData;

    await this.trackingService.recordOpen(campaignId, recipientId, {
      userAgent,
      ipAddress,
      timestamp: new Date()
    });

    // Trigger lead scoring update
    await this.leadLifecycleService.updateEngagementScore(
      recipientId,
      'email_open',
      5 // points
    );
  }
}
```

**LinkedIn Service:**
```typescript
// packages/linkedin-service/src/linkedin.service.ts
export class LinkedInService {
  constructor(
    private linkedinAPI: LinkedInAPI,
    private rateLimiter: RateLimiter,
    private safetyService: SafetyService
  ) {}

  async sendConnectionRequest(job: LinkedInJob): Promise<LinkedInResult> {
    const { campaignId, recipientId, content } = job.data;

    // Rate limiting (20 connections per day max)
    await this.rateLimiter.checkLimit('connections', 20, '24h');

    // Safety checks
    await this.safetyService.validateProfile(content.recipient_profile_url);

    try {
      const result = await this.linkedinAPI.sendConnectionRequest({
        profileId: content.recipient_profile_id,
        message: content.connection_message,
        note: content.personalized_note
      });

      await this.trackingService.recordLinkedInAction(campaignId, recipientId, {
        action: 'connection_request_sent',
        result: result.status,
        timestamp: new Date()
      });

      return result;
    } catch (error) {
      // Handle LinkedIn API limitations
      if (error.code === 'RATE_LIMITED') {
        await this.queue.delay(job, '1h'); // Retry in 1 hour
      }
      throw error;
    }
  }

  async handleConnectionAccepted(webhookData: LinkedInWebhook): Promise<void> {
    const { campaignId, recipientId } = webhookData;

    await this.trackingService.recordLinkedInAction(campaignId, recipientId, {
      action: 'connection_accepted',
      timestamp: new Date()
    });

    // Trigger follow-up message
    const campaign = await this.campaignService.getCampaign(campaignId);
    const followUpMessage = campaign.linkedin_config.follow_up_messages[0];

    if (followUpMessage) {
      await this.queue.add('send_linkedin_message', {
        campaignId,
        recipientId,
        content: followUpMessage
      }, {
        delay: followUpMessage.delay_days * 24 * 60 * 60 * 1000
      });
    }
  }
}
```

**WhatsApp Service:**
```typescript
// packages/whatsapp-service/src/whatsapp.service.ts
export class WhatsAppService {
  constructor(
    private whatsappAPI: WhatsAppBusinessAPI,
    private complianceService: ComplianceService
  ) {}

  async sendWhatsAppMessage(job: WhatsAppJob): Promise<WhatsAppResult> {
    const { campaignId, recipientId, content } = job.data;

    // GDPR compliance check
    await this.complianceService.verifyOptIn(recipientId, 'whatsapp');

    // Business hours check
    if (content.business_hours_only) {
      const isBusinessHours = this.checkBusinessHours(
        content.recipient_timezone,
        content.business_hours
      );
      if (!isBusinessHours) {
        await this.queue.delay(job, this.getNextBusinessHour());
        return { status: 'delayed', reason: 'outside_business_hours' };
      }
    }

    const result = await this.whatsappAPI.sendMessage({
      to: content.recipient_phone,
      type: content.message_type,
      text: content.message_text,
      media: content.media_attachments,
      interactive: content.interactive_elements
    });

    await this.trackingService.recordWhatsAppSent(campaignId, recipientId, result);

    return result;
  }

  async handleMessageStatus(webhookData: WhatsAppStatusWebhook): Promise<void> {
    const { campaignId, recipientId, status } = webhookData;

    await this.trackingService.recordWhatsAppStatus(campaignId, recipientId, {
      status, // sent, delivered, read, failed
      timestamp: new Date()
    });

    if (status === 'read') {
      await this.leadLifecycleService.updateEngagementScore(
        recipientId,
        'whatsapp_read',
        8 // points
      );
    }
  }

  async handleIncomingMessage(webhookData: WhatsAppIncomingWebhook): Promise<void> {
    const { campaignId, recipientId, messageText } = webhookData;

    await this.trackingService.recordWhatsAppReply(campaignId, recipientId, {
      message: messageText,
      timestamp: new Date()
    });

    // High engagement - potential lead
    await this.leadLifecycleService.evaluateLeadProgression(recipientId, {
      intent: 'whatsapp_reply',
      engagement_level: 'high',
      source: 'whatsapp_campaign'
    });
  }
}
```

### **3. Analytics Engine**

```typescript
// packages/analytics-service/src/analytics.service.ts
export class AnalyticsService {
  constructor(
    private timeseriesDB: InfluxDB, // For real-time metrics
    private dataWarehouse: BigQuery, // For complex analytics
    private cacheService: Redis
  ) {}

  async recordEvent(event: CampaignEvent): Promise<void> {
    const { campaignId, recipientId, eventType, metadata } = event;

    // Real-time metrics update
    await this.timeseriesDB.writePoint({
      measurement: 'campaign_events',
      tags: {
        campaign_id: campaignId,
        event_type: eventType,
        channel: metadata.channel
      },
      fields: {
        recipient_id: recipientId,
        timestamp: Date.now(),
        ...metadata
      }
    });

    // Update cached metrics
    await this.updateCachedMetrics(campaignId, eventType);

    // Trigger real-time notifications
    await this.notificationService.broadcastMetricUpdate(campaignId, {
      metric: eventType,
      value: await this.getCurrentMetricValue(campaignId, eventType)
    });
  }

  async generateCampaignReport(campaignId: string, period: string): Promise<CampaignReport> {
    const cacheKey = `campaign_report:${campaignId}:${period}`;

    // Try cache first
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return JSON.parse(cached);

    // Generate fresh report
    const report = await this.buildCampaignReport(campaignId, period);

    // Cache for 5 minutes
    await this.cacheService.setex(cacheKey, 300, JSON.stringify(report));

    return report;
  }

  private async buildCampaignReport(campaignId: string, period: string): Promise<CampaignReport> {
    const [
      basicMetrics,
      engagementMetrics,
      conversionMetrics,
      financialMetrics
    ] = await Promise.all([
      this.getBasicMetrics(campaignId, period),
      this.getEngagementMetrics(campaignId, period),
      this.getConversionMetrics(campaignId, period),
      this.getFinancialMetrics(campaignId, period)
    ]);

    return {
      campaign_id: campaignId,
      period,
      basic_metrics: basicMetrics,
      engagement_metrics: engagementMetrics,
      conversion_metrics: conversionMetrics,
      financial_metrics: financialMetrics,
      generated_at: new Date()
    };
  }
}
```

---

## 🔄 **Data Flow & Integrations**

### **Campaign Launch Flow**
```mermaid
sequenceDiagram
    participant UI as Campaign Builder UI
    participant API as Campaign API
    participant CS as Campaign Service
    participant AS as Audience Service
    participant CG as Content Generator
    participant Q as Queue Service
    participant ES as Email Service
    participant TS as Tracking Service
    participant LS as Lead Lifecycle

    UI->>API: POST /campaigns/launch
    API->>CS: launchCampaign(campaignId)
    CS->>AS: segmentAudience(criteria)
    AS-->>CS: recipients[]

    loop For each recipient
        CS->>CG: personalizeContent(template, recipient)
        CG-->>CS: personalizedContent
        CS->>Q: queue.add('send_email', job)
    end

    Q->>ES: processEmailJob(job)
    ES->>TS: recordSent(campaignId, recipientId)

    Note over ES: Email provider webhooks
    ES->>TS: recordOpen(campaignId, recipientId)
    TS->>LS: updateEngagementScore(recipientId, 5)
    LS->>LS: evaluateLeadProgression(recipientId)
```

### **Real-time Event Processing**

```typescript
// Event-driven architecture voor real-time updates
export class EventProcessor {
  constructor(
    private eventBus: EventEmitter,
    private websocketService: WebSocketService,
    private analyticsService: AnalyticsService,
    private leadLifecycleService: LeadLifecycleService
  ) {
    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    // Email events
    this.eventBus.on('email.sent', this.handleEmailSent.bind(this));
    this.eventBus.on('email.delivered', this.handleEmailDelivered.bind(this));
    this.eventBus.on('email.opened', this.handleEmailOpened.bind(this));
    this.eventBus.on('email.clicked', this.handleEmailClicked.bind(this));
    this.eventBus.on('email.replied', this.handleEmailReplied.bind(this));

    // Lead progression events
    this.eventBus.on('lead.created', this.handleLeadCreated.bind(this));
    this.eventBus.on('lead.qualified', this.handleLeadQualified.bind(this));
    this.eventBus.on('opportunity.created', this.handleOpportunityCreated.bind(this));
  }

  private async handleEmailOpened(event: EmailOpenedEvent): Promise<void> {
    const { campaignId, recipientId, metadata } = event;

    // 1. Update analytics
    await this.analyticsService.recordEvent({
      type: 'email_opened',
      campaignId,
      recipientId,
      timestamp: new Date(),
      metadata
    });

    // 2. Update lead score
    await this.leadLifecycleService.updateEngagementScore(recipientId, 'email_open', 5);

    // 3. Check lead progression
    const progressionResult = await this.leadLifecycleService.evaluateLeadProgression(
      recipientId,
      { source: 'email_engagement', action: 'opened', campaignId }
    );

    // 4. Real-time UI update
    await this.websocketService.broadcast(`campaign:${campaignId}`, {
      type: 'email_opened',
      recipientId,
      newMetrics: await this.analyticsService.getCurrentMetrics(campaignId)
    });

    // 5. Trigger follow-up if needed
    if (progressionResult.shouldProgressToLead) {
      await this.triggerFollowUpSequence(campaignId, recipientId);
    }
  }
}
```

### **Lead Lifecycle Integration**

```typescript
// Deep integration tussen campaigns en lead lifecycle
export class CampaignLeadIntegration {
  async onCampaignInteraction(interaction: CampaignInteraction): Promise<void> {
    const { recipientId, campaignId, interactionType, metadata } = interaction;

    // Update contact engagement profile
    await this.updateContactEngagement(recipientId, {
      last_campaign_interaction: new Date(),
      preferred_channel: metadata.channel,
      engagement_level: this.calculateEngagementLevel(interactionType)
    });

    // Evaluate lead progression
    const analysis = await this.buildProgressionAnalysis(recipientId, interaction);
    const progressionResult = await this.leadLifecycleService.evaluateProgression(analysis);

    if (progressionResult.contactToLead.triggered) {
      await this.createLeadFromCampaign(recipientId, campaignId, progressionResult);
    }

    if (progressionResult.leadToOpportunity.triggered) {
      await this.createOpportunityFromCampaign(recipientId, campaignId, progressionResult);
    }
  }

  private async buildProgressionAnalysis(
    recipientId: string,
    interaction: CampaignInteraction
  ): Promise<ConversationAnalysis> {
    const contact = await this.contactService.getContact(recipientId);
    const campaignHistory = await this.getCampaignHistory(recipientId);
    const engagementScore = await this.calculateEngagementScore(campaignHistory);

    return {
      intent: this.inferIntent(interaction, campaignHistory),
      painPoints: await this.extractPainPoints(contact, campaignHistory),
      leadData: {
        company: contact.company,
        source: `campaign_${interaction.campaignId}`,
        budget: await this.inferBudget(contact),
        timeline: await this.inferTimeline(campaignHistory)
      },
      confidence: engagementScore,
      conversationLength: campaignHistory.length
    };
  }
}
```

### **Multi-Channel Orchestration**

```typescript
// Coordinate campaigns across multiple channels
export class MultiChannelOrchestrator {
  async executeMultiChannelCampaign(
    campaignId: string,
    channels: ChannelConfig[],
    recipients: Contact[]
  ): Promise<void> {
    const orchestrationPlan = await this.buildOrchestrationPlan(channels, recipients);

    for (const recipient of recipients) {
      const personalizedPlan = await this.personalizeChannelSequence(
        orchestrationPlan,
        recipient
      );

      await this.scheduleChannelSequence(campaignId, recipient.id, personalizedPlan);
    }
  }

  private async personalizeChannelSequence(
    plan: OrchestrationPlan,
    recipient: Contact
  ): Promise<PersonalizedSequence> {
    const channelPreferences = await this.getChannelPreferences(recipient.id);
    const optimalTiming = await this.calculateOptimalTiming(recipient);

    return {
      channels: this.reorderChannelsByPreference(plan.channels, channelPreferences),
      timing: optimalTiming,
      fallback_rules: plan.fallback_rules,
      success_criteria: plan.success_criteria
    };
  }

  async handleChannelResponse(
    campaignId: string,
    recipientId: string,
    channel: string,
    response: ChannelResponse
  ): Promise<void> {
    // Cancel remaining channels if success criteria met
    if (response.success_criteria_met) {
      await this.cancelRemainingChannels(campaignId, recipientId);
    }

    // Trigger next channel if no response
    if (response.requires_escalation) {
      await this.triggerNextChannel(campaignId, recipientId);
    }

    // Update channel effectiveness data
    await this.updateChannelEffectiveness(channel, response);
  }
}
```

### **Performance & Scaling Architecture**

```typescript
// High-performance, scalable processing
export class CampaignScalingService {
  constructor(
    private redis: Redis,
    private queue: Queue,
    private database: Database
  ) {}

  async setupHighVolumeProcessing(): Promise<void> {
    // Horizontal scaling setup
    const workers = Array.from({ length: 8 }, (_, i) =>
      new Worker(`campaign-worker-${i}`, {
        concurrency: 10,
        limiter: {
          max: 1000,
          duration: 60000 // 1000 jobs per minute per worker
        }
      })
    );

    // Database connection pooling
    await this.database.setupConnectionPool({
      min: 10,
      max: 50,
      acquireTimeoutMillis: 60000,
      idleTimeoutMillis: 600000
    });

    // Redis clustering for cache
    await this.redis.setupCluster([
      'redis-1:6379',
      'redis-2:6379',
      'redis-3:6379'
    ]);
  }

  async processLargeCampaign(campaignId: string): Promise<void> {
    const campaign = await this.campaignService.getCampaign(campaignId);
    const totalRecipients = await this.getRecipientCount(campaignId);

    // Process in batches voor memory efficiency
    const batchSize = 1000;
    const totalBatches = Math.ceil(totalRecipients / batchSize);

    for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
      const batch = await this.getRecipientBatch(campaignId, batchIndex, batchSize);

      // Parallel processing binnen batch
      const batchPromises = batch.map(recipient =>
        this.queue.add('process_recipient', {
          campaignId,
          recipientId: recipient.id,
          batchIndex,
          totalBatches
        })
      );

      await Promise.all(batchPromises);

      // Progress update
      await this.updateCampaignProgress(campaignId, {
        processed_batches: batchIndex + 1,
        total_batches: totalBatches,
        completion_percentage: ((batchIndex + 1) / totalBatches) * 100
      });
    }
  }
}
```

---

## 🚀 **Production Infrastructure & Deployment**

**Deze comprehensive system architecture biedt een enterprise-grade foundation voor het complete campaign management systeem, met uitgebreide reasoning voor elke technische keuze en implementatie detail.**