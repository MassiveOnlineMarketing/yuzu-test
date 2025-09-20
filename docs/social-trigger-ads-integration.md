# Social Triggers & Paid Ads Integration
**ManyChat-style social engagement + Google/Meta Ads lead capture**

---

## 🎯 **ManyChat-Style Social Triggers**

### **Instagram/Facebook Comment Triggers**
```typescript
// Social Media Trigger Service
export class SocialTriggerService {
  constructor(
    private unipileService: UnipileService,
    private aiConversationService: AIConversationService,
    private leadService: LeadService
  ) {}

  // Monitor social media posts for trigger words
  async setupSocialTriggers(campaignId: string, config: SocialTriggerConfig): Promise<void> {
    const triggers = [
      {
        platform: 'instagram',
        post_id: config.instagram_post_id,
        trigger_words: ['info', 'interested', 'price', 'meer', 'tell me more'],
        response_action: 'dm_sequence',
        ai_personality: 'friendly_sales'
      },
      {
        platform: 'facebook',
        post_id: config.facebook_post_id,
        trigger_words: ['ja', 'yes', 'geinteresseerd', 'meer info'],
        response_action: 'messenger_flow',
        ai_personality: 'professional'
      },
      {
        platform: 'linkedin',
        post_id: config.linkedin_post_id,
        trigger_words: ['demo', 'contact', 'learn more'],
        response_action: 'linkedin_message',
        ai_personality: 'consultative'
      }
    ];

    // Setup webhooks for each platform
    for (const trigger of triggers) {
      await this.unipileService.setupSocialWebhook({
        platform: trigger.platform,
        post_id: trigger.post_id,
        webhook_url: `${config.webhook_base_url}/social-trigger`,
        events: ['comment_created', 'mention_created']
      });
    }
  }

  // Handle incoming social trigger
  async handleSocialTrigger(webhookData: SocialTriggerWebhook): Promise<void> {
    const { platform, post_id, comment_text, user_profile, comment_id } = webhookData;

    // Check if comment contains trigger words
    const triggerConfig = await this.getTriggerConfig(platform, post_id);
    const hasTriggerWord = triggerConfig.trigger_words.some(word =>
      comment_text.toLowerCase().includes(word.toLowerCase())
    );

    if (!hasTriggerWord) return;

    // Create or update lead
    const lead = await this.createLeadFromSocialTrigger({
      platform,
      user_profile,
      comment_text,
      post_id,
      trigger_source: 'social_comment'
    });

    // Start AI conversation flow
    await this.initiateSocialConversation(lead.id, {
      platform,
      user_profile,
      original_comment: comment_text,
      conversation_starter: triggerConfig.ai_response_template,
      personality: triggerConfig.ai_personality
    });
  }

  private async createLeadFromSocialTrigger(data: SocialTriggerData): Promise<Lead> {
    // Enrich social profile data
    const enrichedData = await this.enrichSocialProfile(data.user_profile, data.platform);

    return await this.leadService.createLead({
      source: `${data.platform}_comment`,
      first_name: enrichedData.first_name,
      last_name: enrichedData.last_name,
      username: data.user_profile.username,
      profile_url: data.user_profile.profile_url,

      // Platform-specific contact info
      instagram_username: data.platform === 'instagram' ? data.user_profile.username : null,
      facebook_id: data.platform === 'facebook' ? data.user_profile.user_id : null,
      linkedin_username: data.platform === 'linkedin' ? data.user_profile.username : null,

      // Context data
      trigger_comment: data.comment_text,
      trigger_post_id: data.post_id,
      engagement_level: 'high', // They actively commented
      lead_score: 65, // Social engagement = higher initial score

      // Company data if available
      company: enrichedData.company,
      job_title: enrichedData.job_title,
      location: enrichedData.location
    });
  }

  private async initiateSocialConversation(
    leadId: string,
    context: SocialConversationContext
  ): Promise<void> {
    const conversationStarter = this.generateSocialResponse(context);

    // Send immediate response via DM
    await this.unipileService.sendMessage({
      campaignId: 'social_trigger_campaign',
      recipientId: leadId,
      channel: context.platform,
      content: {
        recipient_identifier: context.user_profile.username,
        message_text: conversationStarter,
        message_type: 'direct_message'
      }
    });

    // Start AI conversation flow
    await this.aiConversationService.startConversation(leadId, {
      context: 'social_trigger',
      original_trigger: context.original_comment,
      platform: context.platform,
      conversation_goal: 'qualify_and_book',
      personality: context.personality
    });
  }

  private generateSocialResponse(context: SocialConversationContext): string {
    const templates = {
      instagram: {
        friendly_sales: `Hey! 👋 Zag je comment onder m'n post. Ik stuur je even een DM met de info die je zocht! ✨`,
        professional: `Hi! Thanks for your interest in the post. I'll send you the details you're looking for.`
      },
      facebook: {
        friendly_sales: `Hoi! Bedankt voor je reactie. Ik ga je even een berichtje sturen met meer info! 😊`,
        professional: `Hello! Thank you for commenting. I'll message you with the information you requested.`
      },
      linkedin: {
        consultative: `Thanks for your interest! I'd be happy to share more details. Sending you a message now.`,
        professional: `Hi! I saw your comment and would love to provide you with more information.`
      }
    };

    return templates[context.platform]?.[context.personality] ||
           `Hi! Thanks for your interest. Let me share more details with you.`;
  }
}

// Configuration interfaces
interface SocialTriggerConfig {
  webhook_base_url: string;
  instagram_post_id?: string;
  facebook_post_id?: string;
  linkedin_post_id?: string;
  ai_response_template: string;
  ai_personality: 'friendly_sales' | 'professional' | 'consultative';
}

interface SocialTriggerWebhook {
  platform: 'instagram' | 'facebook' | 'linkedin';
  post_id: string;
  comment_text: string;
  comment_id: string;
  user_profile: {
    user_id: string;
    username: string;
    display_name: string;
    profile_url: string;
    follower_count?: number;
    bio?: string;
  };
  timestamp: Date;
}
```

---

## 📈 **Google Ads & Meta Ads Integration**

### **Ads Lead Capture Service**
```typescript
// Paid Advertising Lead Capture
export class AdsLeadCaptureService {
  constructor(
    private googleAdsService: GoogleAdsService,
    private metaAdsService: MetaAdsService,
    private leadService: LeadService,
    private campaignService: CampaignService
  ) {}

  // Setup ads lead capture
  async setupAdsLeadCapture(config: AdsIntegrationConfig): Promise<void> {
    // Google Ads Lead Forms
    if (config.google_ads_enabled) {
      await this.setupGoogleAdsLeadForms({
        account_id: config.google_ads_account_id,
        campaigns: config.google_campaigns,
        webhook_url: `${config.webhook_base_url}/google-ads-lead`
      });
    }

    // Meta Ads Lead Ads
    if (config.meta_ads_enabled) {
      await this.setupMetaLeadAds({
        account_id: config.meta_ads_account_id,
        campaigns: config.meta_campaigns,
        webhook_url: `${config.webhook_base_url}/meta-ads-lead`
      });
    }
  }

  // Handle Google Ads lead
  async handleGoogleAdsLead(webhookData: GoogleAdsLeadWebhook): Promise<void> {
    const { campaign_id, ad_group_id, form_data, user_data, gclid } = webhookData;

    // Create lead from form data
    const lead = await this.createLeadFromAdsForm({
      source: 'google_ads',
      campaign_id,
      ad_group_id,
      gclid,
      form_data,
      user_data
    });

    // Get campaign configuration
    const campaignConfig = await this.getAdsCampaignConfig(campaign_id, 'google');

    // Start follow-up sequence based on campaign type
    await this.startAdsFollowUpSequence(lead.id, {
      platform: 'google_ads',
      campaign_config: campaignConfig,
      form_responses: form_data,
      urgency_level: this.calculateUrgencyFromAd(webhookData)
    });
  }

  // Handle Meta Ads lead
  async handleMetaAdsLead(webhookData: MetaAdsLeadWebhook): Promise<void> {
    const { campaign_id, adset_id, ad_id, form_data, user_data } = webhookData;

    const lead = await this.createLeadFromAdsForm({
      source: 'meta_ads',
      campaign_id,
      adset_id,
      ad_id,
      form_data,
      user_data
    });

    const campaignConfig = await this.getAdsCampaignConfig(campaign_id, 'meta');

    await this.startAdsFollowUpSequence(lead.id, {
      platform: 'meta_ads',
      campaign_config: campaignConfig,
      form_responses: form_data,
      urgency_level: this.calculateUrgencyFromAd(webhookData)
    });
  }

  private async createLeadFromAdsForm(data: AdsLeadData): Promise<Lead> {
    // Extract form fields
    const formFields = this.parseFormData(data.form_data);

    // Calculate lead score based on ad source and form responses
    const leadScore = this.calculateAdsLeadScore({
      source: data.source,
      form_responses: formFields,
      campaign_performance: await this.getCampaignPerformance(data.campaign_id)
    });

    return await this.leadService.createLead({
      source: data.source,
      campaign_id: data.campaign_id,

      // Form data
      first_name: formFields.first_name,
      last_name: formFields.last_name,
      email: formFields.email,
      phone: formFields.phone,
      company: formFields.company,

      // Ads-specific data
      ad_campaign_id: data.campaign_id,
      ad_group_id: data.ad_group_id || data.adset_id,
      ad_id: data.ad_id,
      gclid: data.gclid, // Google Click ID for attribution

      // Lead qualification
      lead_score: leadScore,
      urgency_level: this.inferUrgencyFromForm(formFields),
      budget_range: this.inferBudgetFromForm(formFields),

      // Additional context
      form_responses: data.form_data,
      user_agent: data.user_data?.user_agent,
      ip_address: data.user_data?.ip_address,

      // High intent - they filled out a form
      intent_score: 75,
      engagement_level: 'high'
    });
  }

  private async startAdsFollowUpSequence(
    leadId: string,
    context: AdsFollowUpContext
  ): Promise<void> {
    const { platform, campaign_config, form_responses, urgency_level } = context;

    // Determine follow-up strategy based on campaign type
    const followUpStrategy = this.determineFollowUpStrategy({
      campaign_type: campaign_config.campaign_type,
      form_responses,
      urgency_level,
      platform
    });

    switch (followUpStrategy.type) {
      case 'immediate_call':
        await this.scheduleImmediateCall(leadId, followUpStrategy);
        break;

      case 'instant_ai_conversation':
        await this.startInstantAIConversation(leadId, followUpStrategy);
        break;

      case 'nurture_sequence':
        await this.startNurtureSequence(leadId, followUpStrategy);
        break;

      case 'appointment_booking':
        await this.initiateAppointmentBooking(leadId, followUpStrategy);
        break;
    }
  }

  // Instant AI conversation for high-intent leads
  private async startInstantAIConversation(
    leadId: string,
    strategy: FollowUpStrategy
  ): Promise<void> {
    const lead = await this.leadService.getLead(leadId);

    // Send immediate response (within 5 minutes)
    const immediateMessage = this.generateImmediateResponse(lead, strategy);

    // Multi-channel approach for ads leads
    const channels = this.selectOptimalChannels(lead, strategy);

    for (const channel of channels) {
      await this.unipileService.sendMessage({
        campaignId: `ads_followup_${strategy.campaign_type}`,
        recipientId: leadId,
        channel: channel,
        content: {
          recipient_identifier: this.getChannelIdentifier(lead, channel),
          message_text: immediateMessage[channel],
          urgent: strategy.urgency_level === 'high'
        }
      });
    }

    // Start AI conversation with ads context
    await this.aiConversationService.startConversation(leadId, {
      context: 'ads_followup',
      lead_source: lead.source,
      form_responses: lead.form_responses,
      urgency: strategy.urgency_level,
      conversation_goal: strategy.primary_goal,
      personality: 'responsive_sales' // Fast, helpful, solution-focused
    });
  }

  private generateImmediateResponse(lead: Lead, strategy: FollowUpStrategy): Record<string, string> {
    const firstName = lead.first_name || 'there';
    const formContext = this.extractFormContext(lead.form_responses);

    return {
      whatsapp: `Hi ${firstName}! 👋 Thanks for your interest in ${formContext.service}. I saw you just submitted a form - I can help you right away! What questions do you have?`,

      email: `Hi ${firstName},\n\nThanks for your interest! I saw you just inquired about ${formContext.service}. I'd love to help you get the information you need.\n\nI'm available right now if you have any questions. What would you like to know first?`,

      linkedin: `Hi ${firstName}, thanks for your inquiry about ${formContext.service}. I'd be happy to provide you with the information you're looking for. What specific questions do you have?`
    };
  }

  // Smart channel selection based on lead data
  private selectOptimalChannels(lead: Lead, strategy: FollowUpStrategy): string[] {
    const availableChannels = [];

    // Always try email first
    if (lead.email) availableChannels.push('email');

    // WhatsApp for urgent/high-value leads
    if (lead.phone && strategy.urgency_level === 'high') {
      availableChannels.push('whatsapp');
    }

    // LinkedIn for B2B leads
    if (lead.company && lead.linkedin_username) {
      availableChannels.push('linkedin');
    }

    // Fallback to single channel if needed
    return availableChannels.length > 0 ? availableChannels : ['email'];
  }
}

// Configuration interfaces
interface AdsIntegrationConfig {
  webhook_base_url: string;

  google_ads_enabled: boolean;
  google_ads_account_id?: string;
  google_campaigns?: string[];

  meta_ads_enabled: boolean;
  meta_ads_account_id?: string;
  meta_campaigns?: string[];
}

interface GoogleAdsLeadWebhook {
  campaign_id: string;
  ad_group_id: string;
  form_data: Record<string, any>;
  user_data: {
    ip_address: string;
    user_agent: string;
  };
  gclid: string; // Google Click ID
  timestamp: Date;
}

interface MetaAdsLeadWebhook {
  campaign_id: string;
  adset_id: string;
  ad_id: string;
  form_data: Record<string, any>;
  user_data: {
    ip_address: string;
    user_agent: string;
  };
  timestamp: Date;
}
```

---

## 🎯 **Updated Campaign Entry Points**

### **Complete Lead Source Architecture**
```typescript
// Enhanced Lead Sources with Social Triggers & Ads
export enum LeadSource {
  // Original discovery methods
  GOOGLE_MAPS_SCRAPING = 'google_maps_scraping',
  WEBSITE_VISITORS = 'website_visitors',
  SOCIAL_MEDIA_MINING = 'social_media_mining',
  VACATURESITE_MONITORING = 'vacaturesite_monitoring',
  REFERRALS = 'referrals',

  // NEW: Social trigger methods
  INSTAGRAM_COMMENT_TRIGGER = 'instagram_comment_trigger',
  FACEBOOK_COMMENT_TRIGGER = 'facebook_comment_trigger',
  LINKEDIN_COMMENT_TRIGGER = 'linkedin_comment_trigger',
  SOCIAL_DM_TRIGGER = 'social_dm_trigger',

  // NEW: Inbound social DMs
  INSTAGRAM_INBOUND_DM = 'instagram_inbound_dm',
  FACEBOOK_INBOUND_DM = 'facebook_inbound_dm',
  LINKEDIN_INBOUND_MESSAGE = 'linkedin_inbound_message',
  WHATSAPP_INBOUND_MESSAGE = 'whatsapp_inbound_message',

  // NEW: Paid advertising
  GOOGLE_ADS_LEAD_FORM = 'google_ads_lead_form',
  GOOGLE_ADS_LANDING_PAGE = 'google_ads_landing_page',
  META_LEAD_ADS = 'meta_lead_ads',
  META_ADS_LANDING_PAGE = 'meta_ads_landing_page',
  FACEBOOK_ADS = 'facebook_ads',
  INSTAGRAM_ADS = 'instagram_ads',

  // Organic social
  ORGANIC_SOCIAL_MENTION = 'organic_social_mention',
  HASHTAG_MONITORING = 'hashtag_monitoring'
}

// Lead source priority and handling
export const LEAD_SOURCE_CONFIG = {
  [LeadSource.GOOGLE_ADS_LEAD_FORM]: {
    priority: 'high',
    response_time_minutes: 5,
    initial_score: 80,
    follow_up_strategy: 'immediate_ai_conversation'
  },

  [LeadSource.META_LEAD_ADS]: {
    priority: 'high',
    response_time_minutes: 10,
    initial_score: 75,
    follow_up_strategy: 'immediate_ai_conversation'
  },

  [LeadSource.INSTAGRAM_COMMENT_TRIGGER]: {
    priority: 'medium-high',
    response_time_minutes: 15,
    initial_score: 65,
    follow_up_strategy: 'social_ai_conversation'
  },

  [LeadSource.FACEBOOK_COMMENT_TRIGGER]: {
    priority: 'medium-high',
    response_time_minutes: 20,
    initial_score: 60,
    follow_up_strategy: 'social_ai_conversation'
  },

  [LeadSource.INSTAGRAM_INBOUND_DM]: {
    priority: 'high',
    response_time_minutes: 10,
    initial_score: 70,
    follow_up_strategy: 'instant_ai_response'
  },

  [LeadSource.WHATSAPP_INBOUND_MESSAGE]: {
    priority: 'very_high',
    response_time_minutes: 2,
    initial_score: 75,
    follow_up_strategy: 'immediate_ai_conversation'
  },

  [LeadSource.LINKEDIN_INBOUND_MESSAGE]: {
    priority: 'high',
    response_time_minutes: 15,
    initial_score: 80,
    follow_up_strategy: 'professional_ai_conversation'
  },

  [LeadSource.GOOGLE_MAPS_SCRAPING]: {
    priority: 'medium',
    response_time_minutes: 60,
    initial_score: 45,
    follow_up_strategy: 'cold_outreach_sequence'
  }
};
```

---

## 📊 **Business Impact Examples**

### **Social Trigger Success Scenario:**
```
Instagram Post: "Wie heeft er hulp nodig met zijn website? 💻"
↓
User Comments: "ik!"
↓
AI DM: "Hey! 👋 Zag je comment. Vertel eens wat voor website je nodig hebt?"
↓
Conversation → Qualification → Appointment → €2.500 deal
```

### **Google Ads Lead Form Scenario:**
```
Google Ad: "Gratis SEO Audit - Krijg Meer Klanten Online"
↓
User Fills Form: Name, Email, Website, Phone
↓
AI WhatsApp (5 min later): "Hi John! Thanks for requesting the SEO audit..."
↓
AI qualifies → Books audit call → €5.000 SEO package
```

---

## 📱 **Inbound Social DM Handling**

### **Inbound DM Service**
```typescript
// Handle incoming direct messages from all social platforms
export class InboundDMService {
  constructor(
    private unipileService: UnipileService,
    private aiConversationService: AIConversationService,
    private leadService: LeadService
  ) {}

  // Setup inbound message webhooks via Unipile
  async setupInboundDMHandling(): Promise<void> {
    const platforms = ['instagram', 'facebook', 'linkedin', 'whatsapp'];

    // Unipile handles both inbound and outbound messages for all platforms
    for (const platform of platforms) {
      await this.unipileService.setupUnipileWebhook({
        account_id: await this.getUnipileAccountId(platform),
        webhook_url: `/webhooks/unipile/inbound-messages`,
        events: [
          'message.received',        // When someone sends us a message
          'conversation.started',    // New conversation initiated
          'message.delivered',       // Our message was delivered
          'message.read'            // Our message was read
        ]
      });
    }
  }

  // Handle Unipile webhook for inbound messages
  async handleUnipileInboundWebhook(webhookData: UnipileInboundWebhook): Promise<void> {
    const { event_type, account_id, platform, conversation_id, message_data } = webhookData;

    // Only handle incoming messages (not our outbound ones)
    if (event_type !== 'message.received') return;
    if (message_data.direction !== 'inbound') return;

    const { sender_profile, message_text, is_new_conversation } = message_data;

    // Check if this is an existing lead/contact
    let lead = await this.findExistingLead(sender_profile, platform);

    if (!lead) {
      // Create new lead from inbound DM
      lead = await this.createLeadFromInboundDM({
        platform,
        sender_profile,
        message_text,
        conversation_id
      });
    } else {
      // Update existing lead engagement
      await this.updateLeadEngagement(lead.id, {
        last_contact_date: new Date(),
        engagement_level: 'high', // They reached out to us
        inbound_message_count: lead.inbound_message_count + 1
      });
    }

    // Determine response strategy based on message content and platform
    const responseStrategy = this.analyzeInboundMessage(message_text, platform);

    // Send AI response
    await this.respondToInboundDM(lead.id, {
      platform,
      original_message: message_text,
      conversation_id,
      response_strategy,
      sender_profile
    });
  }

  private async createLeadFromInboundDM(data: InboundDMData): Promise<Lead> {
    // Enrich profile data from social platform
    const enrichedData = await this.enrichSocialProfile(data.sender_profile, data.platform);

    return await this.leadService.createLead({
      source: `${data.platform}_inbound_dm`,
      first_name: enrichedData.first_name,
      last_name: enrichedData.last_name,

      // Platform-specific identifiers
      instagram_username: data.platform === 'instagram' ? data.sender_profile.username : null,
      facebook_id: data.platform === 'facebook' ? data.sender_profile.user_id : null,
      linkedin_username: data.platform === 'linkedin' ? data.sender_profile.username : null,
      whatsapp_phone: data.platform === 'whatsapp' ? data.sender_profile.phone_number : null,

      // High engagement - they contacted us first
      engagement_level: 'high',
      lead_score: this.calculateInboundDMScore(data),
      intent_score: 70, // High intent - they reached out

      // Message context
      first_message: data.message_text,
      conversation_id: data.conversation_id,
      inbound_message_count: 1,

      // Platform data
      profile_data: data.sender_profile,
      last_contact_date: new Date()
    });
  }

  private analyzeInboundMessage(messageText: string, platform: string): ResponseStrategy {
    const message = messageText.toLowerCase();

    // Intent detection
    const intents = {
      pricing: ['prijs', 'price', 'kosten', 'cost', 'hoeveel', 'how much'],
      demo: ['demo', 'showcase', 'laten zien', 'show me'],
      info: ['info', 'informatie', 'information', 'meer weten', 'tell me more'],
      support: ['help', 'hulp', 'probleem', 'problem', 'issue'],
      booking: ['afspraak', 'appointment', 'meeting', 'call', 'gesprek']
    };

    let detectedIntent = 'general_inquiry';
    for (const [intent, keywords] of Object.entries(intents)) {
      if (keywords.some(keyword => message.includes(keyword))) {
        detectedIntent = intent;
        break;
      }
    }

    // Urgency detection
    const urgentKeywords = ['urgent', 'snel', 'quickly', 'asap', 'vandaag', 'today', 'nu', 'now'];
    const isUrgent = urgentKeywords.some(keyword => message.includes(keyword));

    return {
      intent: detectedIntent,
      urgency: isUrgent ? 'high' : 'medium',
      platform_style: this.getPlatformResponseStyle(platform),
      personalization_level: 'high' // Inbound = personal approach
    };
  }

  private async respondToInboundDM(
    leadId: string,
    context: InboundResponseContext
  ): Promise<void> {
    const { platform, original_message, response_strategy, sender_profile } = context;

    // Generate contextual response
    const response = this.generateInboundResponse({
      intent: response_strategy.intent,
      platform,
      original_message,
      urgency: response_strategy.urgency,
      sender_name: sender_profile.display_name || sender_profile.username
    });

    // Send immediate acknowledgment via Unipile
    await this.unipileService.sendMessage({
      account_id: context.account_id, // Unipile account for this platform
      conversation_id: context.conversation_id,
      message_text: response.immediate_response,
      message_type: 'text',
      // Unipile handles the recipient automatically via conversation_id
      reply_to_message_id: context.original_message_id
    });

    // Start AI conversation with inbound context
    await this.aiConversationService.startConversation(leadId, {
      context: 'inbound_dm',
      platform,
      original_message: original_message,
      detected_intent: response_strategy.intent,
      urgency_level: response_strategy.urgency,
      conversation_goal: this.mapIntentToGoal(response_strategy.intent),
      personality: response_strategy.platform_style,
      conversation_id: context.conversation_id
    });
  }

  private generateInboundResponse(params: InboundResponseParams): { immediate_response: string } {
    const { intent, platform, sender_name, urgency } = params;
    const name = sender_name || 'there';

    const responses = {
      instagram: {
        pricing: `Hey ${name}! 👋 Thanks for reaching out about pricing. I'd be happy to give you all the details. What specific service were you interested in?`,
        demo: `Hi ${name}! ✨ I'd love to show you what we can do. Are you available for a quick demo this week?`,
        info: `Hey ${name}! 😊 Thanks for your message. What would you like to know more about?`,
        support: `Hi ${name}! I'm here to help. What can I assist you with?`,
        booking: `Hey ${name}! 📅 I'd be happy to schedule a call. When would work best for you?`,
        general_inquiry: `Hey ${name}! Thanks for reaching out. How can I help you today?`
      },
      whatsapp: {
        pricing: `Hi ${name}! Thanks for your message. I'd be happy to discuss pricing with you. What service are you interested in?`,
        demo: `Hello ${name}! I'd love to show you a demo. Are you free for a quick call this week?`,
        info: `Hi ${name}! Thanks for reaching out. What information can I provide for you?`,
        support: `Hello ${name}! I'm here to help. What do you need assistance with?`,
        booking: `Hi ${name}! I'd be happy to schedule a meeting. What days work best for you?`,
        general_inquiry: `Hello ${name}! Thanks for your message. How can I help you today?`
      },
      linkedin: {
        pricing: `Hi ${name}, thank you for reaching out regarding pricing. I'd be happy to provide you with detailed information. What specific solution are you considering?`,
        demo: `Hello ${name}, I'd be delighted to arrange a demonstration for you. Would you be available for a brief call this week?`,
        info: `Hi ${name}, thank you for your inquiry. What additional information would be most helpful for you?`,
        support: `Hello ${name}, I'm here to assist you. What can I help you with today?`,
        booking: `Hi ${name}, I'd be happy to schedule a meeting. What would be the most convenient time for you?`,
        general_inquiry: `Hello ${name}, thank you for reaching out. How may I assist you today?`
      }
    };

    const platformResponses = responses[platform] || responses.instagram;
    let response = platformResponses[intent] || platformResponses.general_inquiry;

    // Add urgency acknowledgment
    if (urgency === 'high') {
      const urgentPrefixes = {
        instagram: `I see this is urgent! ⚡ `,
        whatsapp: `I understand this is urgent. `,
        linkedin: `I understand this is time-sensitive. `
      };
      response = urgentPrefixes[platform] + response;
    }

    return { immediate_response: response };
  }

  private calculateInboundDMScore(data: InboundDMData): number {
    let score = 50; // Base score

    // Platform scoring (higher for professional platforms)
    const platformScores = {
      linkedin: 20,    // Professional context
      whatsapp: 15,    // Personal/urgent
      instagram: 10,   // Social engagement
      facebook: 8      // Social/casual
    };

    score += platformScores[data.platform] || 5;

    // Message quality scoring
    if (data.message_text.length > 50) score += 10; // Detailed message
    if (data.message_text.includes('business') || data.message_text.includes('bedrijf')) score += 15;
    if (data.message_text.includes('urgent')) score += 10;

    // Profile quality scoring
    if (data.sender_profile.bio) score += 5;
    if (data.sender_profile.follower_count > 1000) score += 5;

    return Math.min(score, 100); // Cap at 100
  }
}

// Unipile webhook interface for inbound messages
interface UnipileInboundWebhook {
  event_type: 'message.received' | 'message.delivered' | 'message.read' | 'conversation.started';
  account_id: string; // Unipile account ID
  platform: 'instagram' | 'facebook' | 'linkedin' | 'whatsapp';
  conversation_id: string;

  message_data: {
    message_id: string;
    direction: 'inbound' | 'outbound';
    message_text: string;
    message_type: 'text' | 'image' | 'video' | 'document';

    sender_profile: {
      user_id: string;
      username?: string;
      display_name?: string;
      phone_number?: string; // For WhatsApp
      email?: string;
      bio?: string;
      follower_count?: number;
      profile_picture?: string;
    };

    is_new_conversation: boolean;
    timestamp: Date;

    // Media attachments if any
    attachments?: Array<{
      type: 'image' | 'video' | 'document';
      url: string;
      filename?: string;
      size?: number;
    }>;
  };
}

interface ResponseStrategy {
  intent: 'pricing' | 'demo' | 'info' | 'support' | 'booking' | 'general_inquiry';
  urgency: 'low' | 'medium' | 'high';
  platform_style: 'casual' | 'professional' | 'friendly';
  personalization_level: 'low' | 'medium' | 'high';
}
```

Dit geeft je **complete lead capture** van:
✅ **ManyChat-style social triggers** - Comment → Instant DM → AI conversation
✅ **Google Ads integration** - Lead forms → Immediate AI follow-up
✅ **Meta Ads integration** - Lead ads → Multi-channel AI outreach
✅ **🆕 Inbound DM handling** - Any platform DM → Smart AI response
✅ **Priority-based response** - Inbound WhatsApp = 2 min response!
✅ **Intent detection** - AI detecteert pricing/demo/support intents
✅ **Context-aware conversations** - AI kent platform, urgency & original message

**Response Time Matrix:**
- **WhatsApp Inbound**: 2 minutes (zeer urgent)
- **Instagram Inbound**: 10 minutes (hoge prioriteit)
- **LinkedIn Inbound**: 15 minutes (professional)
- **Google Ads**: 5 minutes
- **Social Comments**: 15-20 minutes

Perfect voor complete social engagement! 🚀