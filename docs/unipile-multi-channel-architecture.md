# Multi-Channel Campaign Architecture met Unipile
**Complete architectuur voor cross-platform campaigns via Unipile API**

---

## 🔄 **Multi-Channel Campaign Database Schema**

### **Enhanced Campaigns Table**
```sql
CREATE TABLE campaigns (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  company_id VARCHAR(36) NOT NULL,

  -- Campaign basics
  name VARCHAR(255) NOT NULL,
  description TEXT,
  type ENUM('single_channel', 'multi_channel', 'sequential', 'ab_test') NOT NULL,
  status ENUM('draft', 'active', 'paused', 'completed', 'archived') DEFAULT 'draft',

  -- Multi-channel configuration
  channels JSON, -- ['whatsapp', 'linkedin', 'instagram', 'x', 'meta']
  channel_strategy ENUM('parallel', 'sequential', 'conditional') DEFAULT 'parallel',
  primary_channel VARCHAR(50), -- Main channel for the campaign

  -- Channel-specific settings
  channel_configs JSON, -- Per-channel configuration
  fallback_rules JSON, -- What to do if channel fails
  success_criteria JSON, -- When to stop other channels

  -- Targeting & segmentation (same as before)
  target_criteria JSON,
  audience_size INT,
  exclusion_rules JSON,

  -- Content templates per channel
  content_templates JSON, -- { "whatsapp": {...}, "linkedin": {...} }

  -- Timing & orchestration
  start_date DATETIME,
  end_date DATETIME,
  channel_delays JSON, -- Delays between channels
  optimal_send_times JSON, -- Per channel optimal times

  -- Tracking & analytics
  budget DECIMAL(10,2),
  budget_per_channel JSON, -- Budget allocation per channel
  expected_leads INT,
  actual_leads INT DEFAULT 0,
  channel_performance JSON, -- Performance per channel

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### **Campaign Channels Table (Junction)**
```sql
CREATE TABLE campaign_channels (
  id VARCHAR(36) PRIMARY KEY,
  campaign_id VARCHAR(36) NOT NULL,
  channel_name VARCHAR(50) NOT NULL, -- 'whatsapp', 'linkedin', etc.

  -- Channel configuration
  is_enabled BOOLEAN DEFAULT true,
  execution_order INT, -- For sequential campaigns
  delay_minutes INT DEFAULT 0, -- Delay after previous channel

  -- Channel-specific settings
  unipile_account_id VARCHAR(100), -- Which Unipile account to use
  message_template JSON, -- Channel-specific content
  media_attachments JSON, -- Images, videos per channel

  -- Execution rules
  trigger_conditions JSON, -- When to execute this channel
  stop_conditions JSON, -- When to stop this channel
  retry_config JSON, -- Retry logic per channel

  -- Performance tracking
  sent_count INT DEFAULT 0,
  delivered_count INT DEFAULT 0,
  opened_count INT DEFAULT 0,
  clicked_count INT DEFAULT 0,
  replied_count INT DEFAULT 0,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  UNIQUE KEY unique_campaign_channel (campaign_id, channel_name)
);
```

### **Enhanced Campaign Recipients Table**
```sql
CREATE TABLE campaign_recipients (
  id VARCHAR(36) PRIMARY KEY,
  campaign_id VARCHAR(36) NOT NULL,
  contact_id VARCHAR(36) NOT NULL,

  -- Multi-channel status tracking
  overall_status ENUM('pending', 'in_progress', 'completed', 'failed', 'opted_out') DEFAULT 'pending',

  -- Per-channel status
  channel_statuses JSON, -- {"whatsapp": "sent", "linkedin": "pending"}
  channel_responses JSON, -- Track responses per channel

  -- Execution timeline
  execution_plan JSON, -- Which channels, in what order
  current_channel VARCHAR(50), -- Currently active channel
  completed_channels JSON, -- Array of completed channels

  -- Success tracking
  success_channel VARCHAR(50), -- Which channel achieved success
  success_timestamp DATETIME,
  conversion_attributed_to VARCHAR(50), -- Attribution

  -- Personalization data (same as before)
  personalized_content JSON,
  personalization_data JSON,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE
);
```

---

## 🔌 **Unipile Integration Service**

### **Unipile Service Architecture**
```typescript
// packages/unipile-service/src/unipile.service.ts
export class UnipileService {
  constructor(
    private unipileClient: UnipileClient,
    private trackingService: TrackingService,
    private rateLimiter: RateLimiter
  ) {}

  // Send message across any Unipile-supported channel
  async sendMessage(request: UnipileMessageRequest): Promise<UnipileMessageResult> {
    const { campaignId, recipientId, channel, content, accountId } = request;

    // Rate limiting per channel
    await this.rateLimiter.checkLimit(`${channel}_${accountId}`,
      this.getChannelLimits(channel));

    try {
      const result = await this.unipileClient.sendMessage({
        account_id: accountId,
        channel: channel,
        recipient: content.recipient_identifier, // Phone, username, email
        message: content.message_text,
        media: content.media_attachments,
        options: content.channel_options
      });

      // Track successful send
      await this.trackingService.recordChannelSent(campaignId, recipientId, channel, result);

      return {
        success: true,
        message_id: result.message_id,
        channel,
        timestamp: new Date()
      };

    } catch (error) {
      // Handle channel-specific errors
      await this.handleChannelError(campaignId, recipientId, channel, error);
      throw error;
    }
  }

  // Get supported channels for account
  async getSupportedChannels(accountId: string): Promise<string[]> {
    const accounts = await this.unipileClient.getAccounts();
    const account = accounts.find(acc => acc.id === accountId);
    return account?.supported_channels || [];
  }

  // Channel-specific configurations
  private getChannelLimits(channel: string): { max: number; duration: number } {
    const limits = {
      whatsapp: { max: 1000, duration: 24 * 60 * 60 * 1000 }, // 1000/day
      linkedin: { max: 20, duration: 24 * 60 * 60 * 1000 },   // 20/day
      instagram: { max: 200, duration: 60 * 60 * 1000 },      // 200/hour
      x: { max: 300, duration: 15 * 60 * 1000 },              // 300/15min
      meta: { max: 500, duration: 60 * 60 * 1000 }            // 500/hour
    };
    return limits[channel] || { max: 100, duration: 60 * 60 * 1000 };
  }

  // Handle incoming webhooks from Unipile (both outbound tracking and inbound messages)
  async handleWebhook(webhookData: UnipileWebhookData): Promise<void> {
    const { account_id, channel, message_id, event_type, data, conversation_id } = webhookData;

    switch (event_type) {
      // Outbound message tracking
      case 'message.delivered':
        const messageRecord = await this.trackingService.findByMessageId(message_id);
        if (messageRecord) {
          await this.trackingService.recordChannelDelivered(messageRecord.campaignId, messageRecord.recipientId, channel);
        }
        break;

      case 'message.read':
        const readRecord = await this.trackingService.findByMessageId(message_id);
        if (readRecord) {
          await this.trackingService.recordChannelRead(readRecord.campaignId, readRecord.recipientId, channel);
          await this.triggerEngagementScoring(readRecord.recipientId, channel, 'read');
        }
        break;

      // Inbound message handling
      case 'message.received':
        if (data.direction === 'inbound') {
          await this.handleInboundMessage({
            account_id,
            platform: channel,
            conversation_id,
            message_data: data
          });
        }
        break;

      case 'conversation.started':
        // New conversation initiated by external user
        if (data.initiated_by === 'external') {
          await this.handleNewInboundConversation({
            account_id,
            platform: channel,
            conversation_id,
            sender_profile: data.sender_profile
          });
        }
        break;
    }
  }

  // Handle inbound messages from any platform
  private async handleInboundMessage(inboundData: UnipileInboundData): Promise<void> {
    const { account_id, platform, conversation_id, message_data } = inboundData;

    // Create or find existing lead
    let lead = await this.findExistingLead(message_data.sender_profile, platform);

    if (!lead) {
      lead = await this.createLeadFromInboundMessage({
        platform,
        sender_profile: message_data.sender_profile,
        message_text: message_data.message_text,
        conversation_id,
        account_id
      });
    }

    // Analyze intent and respond via AI
    const responseStrategy = await this.analyzeInboundIntent(message_data.message_text, platform);

    // Send AI response back through same conversation
    await this.respondViaUnipile({
      account_id,
      conversation_id,
      lead_id: lead.id,
      response_strategy,
      original_message: message_data.message_text,
      sender_profile: message_data.sender_profile
    });
  }

  // Send response back via Unipile
  private async respondViaUnipile(params: UnipileResponseParams): Promise<void> {
    const { account_id, conversation_id, response_strategy, sender_profile } = params;

    const response = await this.generateContextualResponse(params);

    await this.unipileClient.sendMessage({
      account_id,
      conversation_id,
      message_text: response.text,
      message_type: 'text'
      // Unipile automatically handles recipient via conversation_id
    });

    // Start ongoing AI conversation
    await this.aiConversationService.startConversation(params.lead_id, {
      context: 'inbound_unipile',
      platform: params.platform,
      conversation_id,
      account_id,
      original_message: params.original_message,
      response_strategy
    });
  }
}

// Unipile message request interface
interface UnipileMessageRequest {
  campaignId: string;
  recipientId: string;
  channel: 'whatsapp' | 'linkedin' | 'instagram' | 'x' | 'meta';
  accountId: string; // Which Unipile account to use
  content: {
    recipient_identifier: string; // Phone, username, email
    message_text: string;
    media_attachments?: Array<{
      type: 'image' | 'video' | 'document';
      url: string;
      caption?: string;
    }>;
    channel_options?: Record<string, any>; // Channel-specific options
  };
}
```

---

## 🎯 **Multi-Channel Campaign Service**

### **Enhanced Campaign Service**
```typescript
// packages/campaign-service/src/multi-channel-campaign.service.ts
export class MultiChannelCampaignService {
  constructor(
    private unipileService: UnipileService,
    private orchestrationService: ChannelOrchestrationService,
    private contentService: ContentGenerationService,
    private db: DatabaseService
  ) {}

  async createMultiChannelCampaign(request: MultiChannelCampaignRequest): Promise<Campaign> {
    const campaign = await this.db.campaigns.create({
      ...request,
      type: 'multi_channel',
      channels: request.enabled_channels,
      channel_strategy: request.strategy || 'parallel'
    });

    // Create channel configurations
    for (const channelConfig of request.channel_configs) {
      await this.db.campaign_channels.create({
        campaign_id: campaign.id,
        channel_name: channelConfig.channel,
        unipile_account_id: channelConfig.account_id,
        message_template: channelConfig.template,
        execution_order: channelConfig.execution_order || 0,
        delay_minutes: channelConfig.delay_minutes || 0,
        trigger_conditions: channelConfig.trigger_conditions,
        stop_conditions: channelConfig.stop_conditions
      });
    }

    return campaign;
  }

  async launchMultiChannelCampaign(campaignId: string): Promise<void> {
    const campaign = await this.getCampaign(campaignId);
    const recipients = await this.getCampaignRecipients(campaignId);
    const channelConfigs = await this.getCampaignChannels(campaignId);

    await this.updateCampaignStatus(campaignId, 'active');

    for (const recipient of recipients) {
      // Create personalized execution plan per recipient
      const executionPlan = await this.createExecutionPlan(
        campaign,
        channelConfigs,
        recipient
      );

      // Execute based on strategy
      switch (campaign.channel_strategy) {
        case 'parallel':
          await this.executeParallelChannels(campaignId, recipient.id, executionPlan);
          break;

        case 'sequential':
          await this.executeSequentialChannels(campaignId, recipient.id, executionPlan);
          break;

        case 'conditional':
          await this.executeConditionalChannels(campaignId, recipient.id, executionPlan);
          break;
      }
    }
  }

  // Parallel execution - all channels at once
  private async executeParallelChannels(
    campaignId: string,
    recipientId: string,
    plan: ExecutionPlan
  ): Promise<void> {
    const promises = plan.channels.map(channelPlan =>
      this.executeChannelStep(campaignId, recipientId, channelPlan)
    );

    await Promise.all(promises);
  }

  // Sequential execution - one after another
  private async executeSequentialChannels(
    campaignId: string,
    recipientId: string,
    plan: ExecutionPlan
  ): Promise<void> {
    const sortedChannels = plan.channels.sort((a, b) => a.execution_order - b.execution_order);

    for (const channelPlan of sortedChannels) {
      await this.executeChannelStep(campaignId, recipientId, channelPlan);

      // Wait for delay
      if (channelPlan.delay_minutes > 0) {
        await this.scheduleDelayedExecution(
          campaignId,
          recipientId,
          channelPlan,
          channelPlan.delay_minutes
        );
      }
    }
  }

  // Conditional execution - based on previous channel results
  private async executeConditionalChannels(
    campaignId: string,
    recipientId: string,
    plan: ExecutionPlan
  ): Promise<void> {
    let currentChannel = plan.channels.find(c => c.execution_order === 0);

    while (currentChannel) {
      const result = await this.executeChannelStep(campaignId, recipientId, currentChannel);

      // Check stop conditions
      if (await this.checkStopConditions(result, currentChannel.stop_conditions)) {
        break; // Success achieved, stop other channels
      }

      // Find next channel based on conditions
      currentChannel = await this.findNextChannel(plan.channels, result);

      if (currentChannel && currentChannel.delay_minutes > 0) {
        await new Promise(resolve => setTimeout(resolve, currentChannel.delay_minutes * 60 * 1000));
      }
    }
  }

  private async executeChannelStep(
    campaignId: string,
    recipientId: string,
    channelPlan: ChannelPlan
  ): Promise<ChannelExecutionResult> {
    // Get recipient contact info
    const contact = await this.getContact(recipientId);

    // Generate channel-specific content
    const personalizedContent = await this.contentService.personalizeForChannel(
      channelPlan.template,
      contact,
      channelPlan.channel
    );

    // Send via Unipile
    const result = await this.unipileService.sendMessage({
      campaignId,
      recipientId,
      channel: channelPlan.channel,
      accountId: channelPlan.unipile_account_id,
      content: {
        recipient_identifier: this.getRecipientIdentifier(contact, channelPlan.channel),
        message_text: personalizedContent.message,
        media_attachments: personalizedContent.media,
        channel_options: channelPlan.channel_options
      }
    });

    // Update recipient status
    await this.updateRecipientChannelStatus(recipientId, channelPlan.channel, 'sent');

    return {
      channel: channelPlan.channel,
      success: result.success,
      message_id: result.message_id,
      timestamp: result.timestamp
    };
  }

  // Get correct identifier for each channel
  private getRecipientIdentifier(contact: Contact, channel: string): string {
    const identifiers = {
      whatsapp: contact.phone,
      linkedin: contact.linkedin_username,
      instagram: contact.instagram_username,
      x: contact.twitter_username,
      meta: contact.facebook_id || contact.email
    };

    return identifiers[channel];
  }
}

// Request interface for multi-channel campaigns
interface MultiChannelCampaignRequest {
  name: string;
  description: string;
  enabled_channels: string[]; // ['whatsapp', 'linkedin', 'instagram']
  strategy: 'parallel' | 'sequential' | 'conditional';

  channel_configs: Array<{
    channel: string;
    account_id: string; // Unipile account ID
    template: any; // Channel-specific template
    execution_order?: number; // For sequential/conditional
    delay_minutes?: number; // Delay after previous channel
    trigger_conditions?: any;
    stop_conditions?: any;
    channel_options?: Record<string, any>;
  }>;

  target_criteria: any;
  budget?: number;
  budget_allocation?: Record<string, number>; // Per channel budget
}

interface ExecutionPlan {
  recipient_id: string;
  channels: ChannelPlan[];
  overall_strategy: string;
  success_criteria: any;
}

interface ChannelPlan {
  channel: string;
  unipile_account_id: string;
  template: any;
  execution_order: number;
  delay_minutes: number;
  trigger_conditions: any;
  stop_conditions: any;
  channel_options?: Record<string, any>;
}
```

---

## 🎛️ **Campaign Builder UI Updates**

### **Multi-Channel Campaign Builder**
```typescript
// Campaign creation flow
export const MultiChannelCampaignBuilder = () => {
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [strategy, setStrategy] = useState<'parallel' | 'sequential' | 'conditional'>('parallel');
  const [channelConfigs, setChannelConfigs] = useState<ChannelConfig[]>([]);

  return (
    <div className="campaign-builder">
      {/* Step 1: Channel Selection */}
      <div className="channel-selection">
        <h3>Select Channels</h3>
        {unipileChannels.map(channel => (
          <ChannelToggle
            key={channel}
            channel={channel}
            enabled={selectedChannels.includes(channel)}
            onToggle={() => toggleChannel(channel)}
            accountOptions={getUnipileAccounts(channel)}
          />
        ))}
      </div>

      {/* Step 2: Strategy Selection */}
      <div className="strategy-selection">
        <h3>Channel Strategy</h3>
        <RadioGroup value={strategy} onChange={setStrategy}>
          <Radio value="parallel">
            <strong>Parallel</strong> - Send to all channels simultaneously
          </Radio>
          <Radio value="sequential">
            <strong>Sequential</strong> - Send to channels one after another
          </Radio>
          <Radio value="conditional">
            <strong>Conditional</strong> - Send to next channel based on response
          </Radio>
        </RadioGroup>
      </div>

      {/* Step 3: Channel-Specific Configuration */}
      <div className="channel-configs">
        {selectedChannels.map(channel => (
          <ChannelConfigPanel
            key={channel}
            channel={channel}
            config={channelConfigs.find(c => c.channel === channel)}
            strategy={strategy}
            onChange={(config) => updateChannelConfig(channel, config)}
          />
        ))}
      </div>

      {/* Step 4: Content Templates */}
      <div className="content-templates">
        <h3>Content per Channel</h3>
        {selectedChannels.map(channel => (
          <ContentEditor
            key={channel}
            channel={channel}
            template={getChannelTemplate(channel)}
            onChange={(template) => updateChannelTemplate(channel, template)}
            mediaSupport={getChannelMediaSupport(channel)}
            characterLimit={getChannelCharacterLimit(channel)}
          />
        ))}
      </div>

      {/* Step 5: Success & Stop Conditions */}
      <div className="success-conditions">
        <h3>Success Criteria</h3>
        <SuccessConditionBuilder
          conditions={successConditions}
          onChange={setSuccessConditions}
        />
      </div>
    </div>
  );
};

// Example channel configuration component
const ChannelConfigPanel = ({ channel, config, strategy, onChange }) => {
  return (
    <div className="channel-config-panel">
      <h4>{channel.toUpperCase()} Configuration</h4>

      {/* Account selection */}
      <Select
        label="Unipile Account"
        value={config?.account_id}
        onChange={(value) => onChange({...config, account_id: value})}
        options={getUnipileAccounts(channel)}
      />

      {/* Execution order (for sequential/conditional) */}
      {(strategy === 'sequential' || strategy === 'conditional') && (
        <NumberInput
          label="Execution Order"
          value={config?.execution_order || 0}
          onChange={(value) => onChange({...config, execution_order: value})}
        />
      )}

      {/* Delay configuration */}
      <NumberInput
        label="Delay (minutes)"
        value={config?.delay_minutes || 0}
        onChange={(value) => onChange({...config, delay_minutes: value})}
        help="Wait time before sending on this channel"
      />

      {/* Channel-specific options */}
      {renderChannelSpecificOptions(channel, config, onChange)}
    </div>
  );
};
```

---

## 📊 **Multi-Channel Analytics**

### **Channel Performance Dashboard**
```typescript
interface MultiChannelAnalytics {
  campaign_id: string;
  overall_metrics: {
    total_recipients: number;
    total_reached: number;
    overall_response_rate: number;
    cost_per_lead: number;
    roi: number;
  };

  channel_performance: Array<{
    channel: string;
    recipients: number;
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    replied: number;

    delivery_rate: number;
    open_rate: number;
    response_rate: number;

    cost: number;
    leads_generated: number;
    cost_per_lead: number;
    channel_roi: number;
  }>;

  channel_attribution: {
    first_touch: Record<string, number>; // Which channel got first response
    last_touch: Record<string, number>;  // Which channel got conversion
    multi_touch: Array<{
      recipient_id: string;
      touch_sequence: string[]; // ['linkedin', 'whatsapp', 'instagram']
      conversion_path: string;
    }>;
  };

  optimal_channel_mix: {
    recommended_channels: string[];
    recommended_sequence: string[];
    estimated_improvement: number;
  };
}
```

Dit geeft je **echte multi-channel campaigns** via Unipile met:
- ✅ **Alle Unipile channels** (WhatsApp, LinkedIn, Instagram, X, Meta)
- ✅ **Flexible strategieën** (parallel, sequential, conditional)
- ✅ **Per-channel configuratie** en content
- ✅ **Cross-channel attribution**
- ✅ **Intelligent orchestration**
- ✅ **Channel optimization** recommendations

Perfect voor moderne multi-platform marketing! 🚀