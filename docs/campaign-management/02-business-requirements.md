# Business Requirements & Analysis
**Complete Campaign Management System Specification**

> **Detailed business requirements, user stories, and functional specifications voor het complete campaign management systeem met uitgebreide reasoning achter elke business decision**

**Document Purpose**: Dit document bevat de complete business requirements en functional specifications voor het campaign management systeem, inclusief detailed user stories, acceptance criteria, en business reasoning.

---

## 📋 **Inhoudsopgave**

1. [Business Context & Opportunity](#business-context--opportunity)
2. [User Personas & Journey Mapping](#user-personas--journey-mapping)
3. [Functional Requirements](#functional-requirements)
4. [User Stories & Acceptance Criteria](#user-stories--acceptance-criteria)
5. [Business Rules & Logic](#business-rules--logic)
6. [Integration Requirements](#integration-requirements)
7. [Performance & Scalability Requirements](#performance--scalability-requirements)
8. [Compliance & Security Requirements](#compliance--security-requirements)
9. [Success Metrics & KPIs](#success-metrics--kpis)

---

## 🎯 **Business Context & Opportunity**

### **Market Problem Statement**

**Current Pain Points in B2B Marketing:**
- **Fragmented tools**: Sales teams gebruik 6-8 different tools voor campaigns, leading to data silos
- **Manual processes**: 70% van lead qualification is manual, resulting in 48-hour response delays
- **Poor attribution**: 60% van marketing spend cannot be attributed to pipeline
- **Channel inconsistency**: Different messaging across email, LinkedIn, WhatsApp creates brand confusion
- **Limited personalization**: Generic campaigns result in <2% conversion rates

**Market Opportunity:**
- **$24.3B marketing automation market** growing at 13.4% CAGR
- **B2B buyers interact with 6+ touchpoints** before making decisions
- **Companies using marketing automation see 451% increase** in qualified leads
- **AI-powered personalization increases** conversion rates by 202%

### **Business Objectives**

**Primary Goals:**
1. **Unify multi-channel outreach** in single platform
2. **Automate lead qualification** to reduce manual work by 80%
3. **Increase conversion rates** from 2% to 8% through AI personalization
4. **Provide complete ROI attribution** across all touchpoints
5. **Scale outbound capacity** without proportional headcount increase

**Success Criteria:**
- **3x increase** in qualified leads per marketing dollar
- **60% reduction** in time-to-lead conversion
- **95% user adoption** within 6 months
- **$2M ARR** from campaign management module within 12 months

### **Competitive Advantage**

**Waarom Yuzu Campaign Management wint:**
- **Native AI integration**: Built-in conversational AI, niet bolt-on solution
- **Unified lead lifecycle**: Campaigns automatically feed into lead scoring and progression
- **Unipile integration**: Real multi-channel (email, LinkedIn, WhatsApp) with unified tracking
- **B2B focus**: Purpose-built voor complex B2B sales cycles, niet adapted consumer tool
- **Real-time optimization**: AI adjusts campaigns based on performance data

---

## 👥 **User Personas & Journey Mapping**

### **Primary Personas**

#### **1. Marketing Manager (Sarah)**

**Demographics:**
- Age: 28-35
- Experience: 3-7 years marketing
- Company size: 50-500 employees
- Industry: SaaS, Professional Services

**Goals & Motivations:**
- Generate qualified leads consistently
- Prove marketing ROI to leadership
- Streamline campaign creation process
- Improve lead quality and conversion rates

**Pain Points:**
- Struggles to coordinate multi-channel campaigns
- Difficulty measuring campaign attribution
- Time-consuming manual lead qualification
- Inconsistent messaging across channels

**Technology Comfort:**
- High comfort with marketing tools (HubSpot, Mailchimp)
- Moderate comfort with analytics and data
- Prefers visual interfaces over code

**Success Metrics:**
- MQL to SQL conversion rate >40%
- Campaign ROI >300%
- Lead response time <2 hours

#### **2. Sales Development Representative (Mike)**

**Demographics:**
- Age: 22-28
- Experience: 1-3 years sales
- Quota-carrying role
- Tech-savvy, efficiency focused

**Goals & Motivations:**
- Hit monthly lead generation targets
- Maximize outreach efficiency
- Get high-quality leads from marketing
- Automate repetitive tasks

**Pain Points:**
- Too many unqualified leads from marketing
- Manual follow-up across multiple channels
- No visibility into prospect engagement history
- Difficulty personalizing outreach at scale

**Technology Comfort:**
- High comfort with sales tools (Salesforce, Outreach)
- Comfortable with automation and sequences
- Values mobile accessibility

**Success Metrics:**
- 50+ qualified conversations per month
- 30%+ positive response rates
- 20+ demos scheduled per month

#### **3. VP of Marketing (Jennifer)**

**Demographics:**
- Age: 35-45
- Experience: 8-15 years marketing/growth
- Strategic decision maker
- Budget owner

**Goals & Motivations:**
- Drive predictable revenue growth
- Optimize marketing spend efficiency
- Build scalable marketing systems
- Align marketing with sales objectives

**Pain Points:**
- Lack of clear attribution across touchpoints
- Difficulty scaling personalized outreach
- Integration challenges between tools
- Proving marketing's revenue impact

**Technology Comfort:**
- Strategic user, delegates tactical execution
- Focused on dashboards and reporting
- Values integrations and automation

**Success Metrics:**
- Marketing-sourced pipeline >50% of total
- Customer acquisition cost (CAC) optimization
- Marketing ROI >400%

### **User Journey Mapping**

#### **Sarah's Campaign Creation Journey**

**Phase 1: Planning (Current State: 2-3 hours)**
1. **Identify target audience** - Manual research across multiple tools
2. **Define campaign objectives** - Document goals in spreadsheet
3. **Plan messaging strategy** - Create messaging in Google Docs
4. **Coordinate across channels** - Email marketing team, SDR team separately

**Friction Points:**
- Data scattered across multiple systems
- No unified view of audience segments
- Manual coordination between teams
- Inconsistent messaging across channels

**Phase 2: Creation (Current State: 4-6 hours)**
1. **Create email templates** - Design in email tool
2. **Set up LinkedIn sequences** - Manually in Sales Navigator
3. **Configure tracking** - Set up UTM codes manually
4. **Get approvals** - Email back-and-forth for content approval

**Friction Points:**
- Switching between multiple tools
- Manual template creation
- No content approval workflow
- Tracking setup is manual and error-prone

**Phase 3: Launch & Monitor (Current State: Ongoing daily)**
1. **Launch campaigns** - Different timing across channels
2. **Monitor performance** - Check multiple dashboards daily
3. **Optimize campaigns** - Manual A/B tests
4. **Report results** - Manual data compilation

**Friction Points:**
- No unified campaign monitoring
- Reactive optimization, not proactive
- Manual reporting takes hours weekly
- Attribution is best-guess estimation

**Future State with Yuzu:**
- **Planning**: 30 minutes with AI-suggested segments and messaging
- **Creation**: 45 minutes with unified multi-channel builder
- **Launch & Monitor**: Automated optimization with real-time alerts

---

## 📋 **Functional Requirements**

### **FR-1: Campaign Management Core**

#### **FR-1.1: Campaign Creation**

**Business Need:** Users need streamlined campaign creation that guides them through best practices while supporting complex multi-channel strategies.

**Functional Requirements:**
- **Multi-channel campaign builder** with visual workflow designer
- **Template library** with industry-specific templates
- **AI-powered content suggestions** based on company profile and target audience
- **Campaign cloning** for iterative testing
- **Draft mode** with auto-save functionality
- **Approval workflow** for content and budget sign-offs

**Business Rules:**
- Campaigns must have at least one target audience segment
- Campaign names must be unique within company
- Email campaigns require valid sender authentication
- Budget approval required for campaigns >$5K spend
- Content approval required for external agency-created campaigns

**Non-Functional Requirements:**
- Campaign creation interface loads <2 seconds
- Support concurrent editing for team collaboration
- Mobile-responsive for campaign review and approval
- Undo/redo functionality for campaign changes

#### **FR-1.2: Audience Targeting & Segmentation**

**Business Need:** Marketers need sophisticated targeting capabilities that leverage all available contact data while remaining intuitive to use.

**Functional Requirements:**
- **Dynamic segmentation** based on contact properties, behavior, and engagement
- **Lookalike audiences** using machine learning similarity models
- **Exclusion rules** to prevent over-communication
- **Segment size estimation** in real-time as filters are applied
- **Segment health monitoring** with data quality alerts
- **Custom field targeting** for company-specific criteria

**Advanced Targeting Capabilities:**
```typescript
interface AdvancedTargeting {
  // Behavioral targeting
  behavioral_filters: {
    website_activity: {
      pages_visited: string[];
      time_on_site_minutes: [number, number];
      visit_frequency: 'first_time' | 'returning' | 'frequent';
      last_visit_days: number;
    };
    email_engagement: {
      open_frequency: 'never' | 'low' | 'medium' | 'high';
      click_recency_days: number;
      engagement_score_range: [number, number];
    };
    content_preferences: {
      topics_of_interest: string[];
      content_formats: ('blog' | 'video' | 'whitepaper' | 'webinar')[];
      engagement_depth: 'surface' | 'moderate' | 'deep';
    };
  };

  // Firmographic targeting
  firmographic_filters: {
    company_stage: ('startup' | 'growth' | 'mature' | 'enterprise')[];
    funding_status: ('bootstrap' | 'seed' | 'series_a' | 'series_b' | 'public')[];
    technology_stack: string[];
    growth_indicators: {
      hiring_velocity: 'accelerating' | 'steady' | 'slowing';
      recent_funding: boolean;
      expansion_signals: boolean;
    };
  };

  // Intent signals
  intent_signals: {
    research_activity: {
      competitor_research: boolean;
      solution_category_research: boolean;
      pricing_research: boolean;
    };
    buying_committee: {
      multiple_stakeholders_engaged: boolean;
      decision_maker_involved: boolean;
      budget_authority_engaged: boolean;
    };
    timeline_urgency: {
      immediate_need: boolean;
      budget_cycle_timing: 'current_quarter' | 'next_quarter' | 'flexible';
      project_timeline: 'urgent' | 'planned' | 'exploratory';
    };
  };
}
```

**Business Rules:**
- Minimum segment size of 10 contacts to prevent over-targeting
- Maximum segment size of 100,000 contacts for performance
- Exclusion rules override inclusion rules
- Lookalike audiences require minimum 100 seed contacts
- Behavioral data older than 2 years excluded from targeting

### **FR-2: Multi-Channel Orchestration**

#### **FR-2.1: Email Campaign Management**

**Business Need:** Email remains the highest ROI channel for B2B marketing, requiring sophisticated delivery, tracking, and optimization capabilities.

**Core Email Features:**
- **Deliverability optimization** with domain warming and reputation monitoring
- **Personalization at scale** with dynamic content blocks
- **A/B testing framework** for subject lines, content, send times
- **Automated follow-up sequences** based on engagement behavior
- **Compliance management** with automatic opt-out handling

**Advanced Email Capabilities:**
```typescript
interface EmailCampaignFeatures {
  // Deliverability optimization
  deliverability: {
    domain_authentication: {
      spf_record_validation: boolean;
      dkim_signing: boolean;
      dmarc_policy_check: boolean;
    };
    reputation_monitoring: {
      sender_score_tracking: boolean;
      bounce_rate_monitoring: boolean;
      spam_complaint_tracking: boolean;
      blacklist_monitoring: boolean;
    };
    send_optimization: {
      throttling_rules: {
        max_per_hour: number;
        max_per_day: number;
        warm_up_schedule: boolean;
      };
      timing_optimization: {
        recipient_timezone_respect: boolean;
        send_time_ai_optimization: boolean;
        avoid_spam_trigger_times: boolean;
      };
    };
  };

  // Personalization engine
  personalization: {
    dynamic_content: {
      industry_specific_messaging: boolean;
      role_based_content: boolean;
      company_size_optimization: boolean;
      behavioral_content_matching: boolean;
    };
    ai_content_generation: {
      subject_line_optimization: boolean;
      body_content_suggestions: boolean;
      cta_optimization: boolean;
      tone_adjustment: boolean;
    };
    merge_tags: {
      basic_contact_data: string[];
      company_enrichment_data: string[];
      behavioral_data: string[];
      custom_fields: string[];
    };
  };

  // Engagement tracking
  tracking: {
    open_tracking: {
      pixel_tracking: boolean;
      location_detection: boolean;
      device_detection: boolean;
      email_client_detection: boolean;
    };
    click_tracking: {
      link_tracking: boolean;
      utm_parameter_injection: boolean;
      click_heatmaps: boolean;
      conversion_tracking: boolean;
    };
    advanced_engagement: {
      read_time_estimation: boolean;
      forward_tracking: boolean;
      print_tracking: boolean;
      social_sharing_tracking: boolean;
    };
  };
}
```

**Business Rules:**
- All marketing emails must include unsubscribe link
- Send time optimization disabled for time-sensitive campaigns
- A/B tests require minimum 100 recipients per variant
- Automated sequences pause after 3 consecutive bounces
- Domain authentication required for domains sending >1000 emails/month

#### **FR-2.2: LinkedIn Outreach Integration**

**Business Need:** LinkedIn is the primary B2B networking channel, requiring sophisticated automation while maintaining authentic, human-like outreach patterns.

**LinkedIn Integration Features:**
- **Connection request automation** with personalized messages
- **Multi-touch follow-up sequences** respecting LinkedIn's limits
- **Profile enrichment** using LinkedIn Sales Navigator data
- **Engagement tracking** across profile views, connection accepts, message responses
- **Compliance management** with LinkedIn's terms of service

**LinkedIn Automation Safeguards:**
```typescript
interface LinkedInSafeguards {
  rate_limiting: {
    daily_limits: {
      connection_requests: 20;
      messages: 100;
      profile_views: 200;
      search_results_views: 300;
    };
    weekly_limits: {
      total_actions: 1000;
      new_connections: 100;
    };
    behavioral_mimicking: {
      random_delays: boolean;
      business_hours_only: boolean;
      weekend_activity_reduction: boolean;
      human_like_patterns: boolean;
    };
  };

  content_safety: {
    message_variations: {
      minimum_templates: 5;
      auto_rotation: boolean;
      similarity_detection: boolean;
    };
    personalization_requirements: {
      minimum_personalization_percentage: 30;
      company_specific_content: boolean;
      role_specific_messaging: boolean;
    };
    spam_prevention: {
      keyword_filtering: string[];
      message_length_limits: [number, number];
      link_restrictions: boolean;
    };
  };

  account_protection: {
    activity_monitoring: {
      response_rate_tracking: boolean;
      acceptance_rate_monitoring: boolean;
      account_health_scoring: boolean;
    };
    risk_mitigation: {
      low_response_pause: boolean;
      account_warning_alerts: boolean;
      automated_cooldown_periods: boolean;
    };
  };
}
```

**Business Rules:**
- LinkedIn automation pauses if acceptance rate drops below 20%
- Connection requests require personalization (minimum 2 custom elements)
- Follow-up messages only sent to accepted connections
- Weekly activity reports required for compliance monitoring
- Account suspension risk warnings at 15% rejection rate

#### **FR-2.3: WhatsApp Business Integration**

**Business Need:** WhatsApp offers high engagement rates for B2B communication, particularly in international markets and mobile-first industries.

**WhatsApp Business Features:**
- **Template message management** for promotional and transactional content
- **Interactive message support** with quick replies and buttons
- **Media sharing capabilities** for documents, images, videos
- **Business profile optimization** with company information
- **Conversation management** with automatic handoff to human agents

**WhatsApp Compliance Framework:**
```typescript
interface WhatsAppCompliance {
  opt_in_management: {
    explicit_consent_required: boolean;
    opt_in_source_tracking: boolean;
    consent_timestamp_recording: boolean;
    double_opt_in_option: boolean;
  };

  message_categories: {
    promotional: {
      24_hour_window_required: boolean;
      template_approval_needed: boolean;
      frequency_limits: {
        max_per_week: 1;
        max_per_month: 4;
      };
    };
    transactional: {
      immediate_send_allowed: boolean;
      order_updates: boolean;
      appointment_confirmations: boolean;
      delivery_notifications: boolean;
    };
    customer_service: {
      response_window_hours: 24;
      escalation_to_human: boolean;
      satisfaction_surveys: boolean;
    };
  };

  gdpr_compliance: {
    data_processing_basis: 'consent' | 'legitimate_interest';
    data_retention_days: 365;
    right_to_erasure: boolean;
    data_portability: boolean;
  };
}
```

**Business Rules:**
- WhatsApp messages require explicit opt-in consent
- Promotional messages only during business hours (9 AM - 6 PM recipient timezone)
- Template messages require Facebook approval for promotional content
- Customer service messages have 24-hour response window
- Unsubscribe requests processed immediately

### **FR-3: AI-Powered Features**

#### **FR-3.1: Content Generation & Optimization**

**Business Need:** Marketers spend 60% of their time on content creation. AI can automate this while maintaining brand voice and personalization.

**AI Content Features:**
- **Template generation** based on industry, role, and campaign objective
- **Subject line optimization** using historical performance data
- **Personalization at scale** with dynamic content insertion
- **A/B test generation** with automated variant creation
- **Brand voice consistency** across all generated content

**Content Generation Engine:**
```typescript
interface AIContentEngine {
  generation_capabilities: {
    email_content: {
      subject_lines: {
        style_options: ('question' | 'benefit' | 'urgency' | 'personalized')[];
        length_optimization: 'short' | 'medium' | 'long';
        emoji_inclusion: boolean;
        power_words: boolean;
      };
      email_body: {
        structure_templates: ('problem_solution' | 'before_after' | 'story_based')[];
        tone_options: ('professional' | 'friendly' | 'urgent' | 'consultative')[];
        personalization_depth: 'basic' | 'advanced' | 'hyper_personalized';
        cta_optimization: boolean;
      };
    };

    social_content: {
      linkedin_messages: {
        connection_requests: boolean;
        follow_up_sequences: boolean;
        value_propositions: boolean;
        meeting_requests: boolean;
      };
      linkedin_posts: {
        thought_leadership: boolean;
        company_updates: boolean;
        industry_insights: boolean;
        engagement_posts: boolean;
      };
    };
  };

  optimization_features: {
    performance_learning: {
      open_rate_optimization: boolean;
      click_rate_optimization: boolean;
      response_rate_optimization: boolean;
      conversion_optimization: boolean;
    };
    multivariate_testing: {
      subject_line_variants: number;
      content_variants: number;
      cta_variants: number;
      send_time_variants: number;
    };
    dynamic_content: {
      industry_specific_messaging: boolean;
      role_based_content: boolean;
      company_size_optimization: boolean;
      engagement_history_personalization: boolean;
    };
  };
}
```

**Business Rules:**
- AI-generated content requires human review for first-time users
- Brand voice training requires minimum 20 approved content samples
- Generated content includes confidence scores
- A/B test variants must be significantly different (>30% content variation)
- AI suggestions improve with campaign performance feedback

#### **FR-3.2: Predictive Analytics & Optimization**

**Business Need:** Campaign performance can be predicted and optimized using historical data and machine learning models.

**Predictive Analytics Features:**
- **Send time optimization** based on recipient behavior patterns
- **Content performance prediction** before campaign launch
- **Audience quality scoring** to prioritize high-value prospects
- **Churn risk identification** for re-engagement campaigns
- **Conversion probability modeling** for lead prioritization

**Predictive Models:**
```typescript
interface PredictiveModels {
  engagement_prediction: {
    open_probability: {
      features: ['send_time', 'subject_line_characteristics', 'sender_reputation', 'recipient_engagement_history'];
      accuracy_target: 0.85;
      confidence_intervals: boolean;
    };
    click_probability: {
      features: ['content_relevance', 'cta_placement', 'personalization_level', 'device_type'];
      accuracy_target: 0.80;
      real_time_scoring: boolean;
    };
    response_probability: {
      features: ['relationship_strength', 'message_urgency', 'value_proposition_clarity'];
      accuracy_target: 0.75;
      intent_signal_weighting: boolean;
    };
  };

  conversion_prediction: {
    lead_conversion: {
      features: ['engagement_score', 'company_fit', 'timing_indicators', 'competitive_landscape'];
      time_horizons: ['7_days', '30_days', '90_days'];
      confidence_thresholds: [0.7, 0.8, 0.9];
    };
    opportunity_creation: {
      features: ['bant_qualification', 'stakeholder_engagement', 'budget_signals'];
      probability_brackets: ['low', 'medium', 'high', 'very_high'];
      recommended_actions: boolean;
    };
  };

  optimization_algorithms: {
    send_time_optimization: {
      algorithm: 'reinforcement_learning';
      learning_rate: 0.01;
      exploration_ratio: 0.1;
      personalization_level: 'individual' | 'segment' | 'global';
    };
    content_optimization: {
      algorithm: 'multi_armed_bandit';
      variant_allocation: 'thompson_sampling';
      performance_metric: 'conversion_rate';
      significance_threshold: 0.95;
    };
  };
}
```

**Business Rules:**
- Predictive models retrain weekly with new performance data
- Predictions below 60% confidence not shown to users
- Send time optimization requires minimum 30 days of recipient data
- Content optimization pauses during low-traffic periods
- Model performance monitored for accuracy drift

---

## 📝 **User Stories & Acceptance Criteria**

### **Epic 1: Campaign Creation & Management**

#### **User Story 1.1: Multi-Channel Campaign Creation**

**As a** Marketing Manager
**I want to** create multi-channel campaigns in a single interface
**So that** I can coordinate messaging across email, LinkedIn, and WhatsApp efficiently

**Acceptance Criteria:**
- [ ] I can select multiple channels for a single campaign
- [ ] I can define channel sequence and timing (e.g., email first, LinkedIn follow-up after 3 days)
- [ ] I can customize messaging for each channel while maintaining core message consistency
- [ ] I can preview how the campaign will appear across all channels
- [ ] I can set channel-specific fallback rules (e.g., if email bounces, try LinkedIn)
- [ ] Campaign creation takes <5 minutes for experienced users

**Business Value:** Reduces campaign creation time by 70% and ensures consistent messaging across channels

**Definition of Done:**
- Multi-channel campaign builder is functional
- All channel integrations work correctly
- Preview functionality displays accurate campaign flow
- Performance tests show <2 second load times
- User acceptance testing with 5 marketing managers shows 90%+ satisfaction

#### **User Story 1.2: AI-Powered Content Generation**

**As a** Marketing Manager
**I want** AI to suggest email content based on my target audience and campaign goals
**So that** I can create personalized campaigns faster without starting from blank templates

**Acceptance Criteria:**
- [ ] AI generates subject line suggestions based on audience and industry
- [ ] AI creates email body content that matches my company's brand voice
- [ ] I can specify campaign objectives (demo requests, content downloads, etc.) and get relevant CTAs
- [ ] Generated content includes personalization tokens appropriate for my audience
- [ ] I can regenerate content with different tones or approaches
- [ ] AI learns from my edits and preferences to improve future suggestions

**Business Value:** Reduces content creation time by 60% while maintaining quality and personalization

**Definition of Done:**
- AI content generation API is integrated
- Brand voice training system is functional
- Content quality meets minimum standards (verified by content team)
- A/B testing shows AI-generated content performs within 10% of human-created content
- User training materials and documentation are complete

#### **User Story 1.3: Dynamic Audience Segmentation**

**As a** Marketing Manager
**I want** to create audience segments using behavioral and firmographic data
**So that** I can target the most relevant prospects with personalized messaging

**Acceptance Criteria:**
- [ ] I can combine multiple filter criteria (company size, industry, engagement history, etc.)
- [ ] I can see real-time segment size estimates as I adjust filters
- [ ] I can save and reuse segment definitions for future campaigns
- [ ] I can create lookalike audiences based on my best customers
- [ ] I can exclude contacts based on multiple criteria (unsubscribed, existing customers, etc.)
- [ ] Segment building interface is intuitive for non-technical users

**Business Value:** Increases campaign relevance and improves conversion rates by 40%

**Definition of Done:**
- Advanced segmentation engine is built and tested
- Real-time segment size calculation performs under 500ms
- Lookalike modeling algorithm shows 70%+ accuracy in similarity matching
- UI/UX testing shows 85%+ task completion rate for new users
- Data quality monitoring prevents segments with invalid data

### **Epic 2: Campaign Execution & Optimization**

#### **User Story 2.1: Automated Campaign Optimization**

**As a** Marketing Manager
**I want** campaigns to automatically optimize send times and content based on performance
**So that** I can improve results without constant manual monitoring

**Acceptance Criteria:**
- [ ] System automatically adjusts send times based on recipient engagement patterns
- [ ] A/B tests run automatically for subject lines and content variants
- [ ] I receive alerts when campaign performance drops below thresholds
- [ ] System suggests campaign modifications based on performance data
- [ ] I can set optimization goals (maximize opens, clicks, or conversions)
- [ ] Optimization changes are logged and can be reviewed/approved

**Business Value:** Improves campaign performance by 25% while reducing manual optimization work

**Definition of Done:**
- Machine learning optimization algorithms are implemented
- Real-time performance monitoring is functional
- Alert system delivers notifications within 15 minutes
- Optimization suggestions show clear reasoning and expected impact
- System handles optimization for campaigns with 10K+ recipients

#### **User Story 2.2: Real-Time Campaign Monitoring**

**As a** Marketing Manager
**I want** to see live campaign performance data and engagement metrics
**So that** I can quickly identify and address issues or opportunities

**Acceptance Criteria:**
- [ ] Dashboard shows real-time metrics (opens, clicks, replies, unsubscribes)
- [ ] I can drill down into performance by segment, channel, or time period
- [ ] System alerts me to unusual patterns (spike in unsubscribes, low delivery rates)
- [ ] I can see individual recipient engagement history
- [ ] Performance data updates within 5 minutes of events
- [ ] Mobile dashboard allows monitoring on-the-go

**Business Value:** Enables rapid response to campaign issues, reducing potential negative impact

**Definition of Done:**
- Real-time analytics pipeline processes events <5 minutes
- Dashboard loads with <2 second response time
- Mobile interface provides core monitoring functionality
- Alert system has <5% false positive rate
- Performance testing validates system handles 1M+ events per hour

### **Epic 3: Lead Integration & Attribution**

#### **User Story 3.1: Automatic Lead Qualification**

**As a** Sales Development Representative
**I want** marketing campaigns to automatically identify and qualify hot leads
**So that** I can focus my time on the most promising prospects

**Acceptance Criteria:**
- [ ] System automatically creates leads when engagement thresholds are met
- [ ] Lead scoring incorporates campaign engagement data
- [ ] I receive real-time notifications for high-score leads
- [ ] Lead records include complete campaign interaction history
- [ ] I can see which campaigns and content resonated with each lead
- [ ] Lead assignment rules distribute leads based on territory and capacity

**Business Value:** Reduces lead qualification time by 80% and increases lead quality

**Definition of Done:**
- Lead scoring algorithm integrates campaign data
- Real-time lead creation system is functional
- Lead assignment rules engine is configurable
- Integration with existing CRM systems works correctly
- Sales team training on new lead qualification process is complete

#### **User Story 3.2: Campaign Attribution & ROI Tracking**

**As a** VP of Marketing
**I want** complete attribution tracking from campaigns to closed deals
**So that** I can prove marketing ROI and optimize budget allocation

**Acceptance Criteria:**
- [ ] System tracks first-touch, last-touch, and multi-touch attribution
- [ ] I can see revenue attribution for each campaign and channel
- [ ] Attribution data includes assisted conversions and influence metrics
- [ ] ROI calculations include all campaign costs (media, tools, personnel)
- [ ] Reports show attribution across different time windows (30, 60, 90 days)
- [ ] Data integrates with financial systems for accurate cost tracking

**Business Value:** Provides clear ROI visibility, enabling data-driven budget decisions

**Definition of Done:**
- Multi-touch attribution model is implemented and tested
- Revenue tracking integrates with CRM and financial systems
- Attribution reporting is accurate within 95% confidence interval
- Reports generate within 30 seconds for standard time periods
- Executive dashboard provides high-level ROI summary

---

## ⚙️ **Business Rules & Logic**

### **Campaign Execution Rules**

#### **Email Sending Rules**

**Deliverability Protection:**
```typescript
interface EmailDeliverabilityRules {
  // Sending velocity rules
  velocity_control: {
    new_domain_warmup: {
      day_1_max: 50;
      day_2_max: 100;
      day_3_max: 200;
      weekly_doubling_until: 10000;
    };
    established_domain: {
      hourly_max: 1000;
      daily_max: 10000;
      spike_prevention: true; // No more than 300% of average hourly send
    };
  };

  // Quality thresholds
  quality_gates: {
    bounce_rate_threshold: 5; // Pause if bounce rate >5%
    complaint_rate_threshold: 0.5; // Pause if complaint rate >0.5%
    unsubscribe_spike_threshold: 200; // Alert if unsubscribes >200% of normal
    engagement_floor: 2; // Pause if open rate <2% after 100 sends
  };

  // Content validation
  content_rules: {
    spam_score_threshold: 7; // Block if spam score >7/10
    link_to_text_ratio: 0.3; // Max 30% of content can be links
    image_to_text_ratio: 0.5; // Max 50% of content can be images
    required_elements: ['unsubscribe_link', 'physical_address', 'from_identification'];
  };
}
```

**Business Justification:** These rules protect sender reputation, ensure compliance, and maintain high deliverability rates.

#### **LinkedIn Automation Rules**

**Platform Compliance:**
```typescript
interface LinkedInComplianceRules {
  // Activity limits (LinkedIn Terms of Service)
  daily_limits: {
    connection_requests: 20; // Conservative limit to prevent restrictions
    messages_to_connections: 100; // Within LinkedIn's guidelines
    profile_views: 200; // Spread throughout business hours
    search_actions: 50; // Including saved searches and filters
  };

  // Behavioral patterns
  human_simulation: {
    action_intervals: {
      min_seconds_between_actions: 30;
      max_seconds_between_actions: 300;
      random_distribution: true;
    };
    session_patterns: {
      max_session_duration_minutes: 120;
      min_break_between_sessions_minutes: 30;
      weekend_activity_reduction: 0.3; // 70% less activity on weekends
    };
  };

  // Safety mechanisms
  risk_mitigation: {
    acceptance_rate_monitoring: {
      minimum_acceptable_rate: 0.20; // 20% acceptance rate minimum
      review_period_days: 7;
      pause_threshold: 0.15; // Pause if rate drops to 15%
    };
    response_monitoring: {
      negative_response_keywords: ['not interested', 'remove me', 'spam', 'unsubscribe'];
      automatic_pause_on_negative: true;
      manual_review_required: true;
    };
  };
}
```

**Business Justification:** Protects user accounts from LinkedIn restrictions while maintaining authentic engagement patterns.

### **Lead Scoring & Qualification Rules**

#### **Campaign Engagement Scoring**

**Scoring Algorithm:**
```typescript
interface CampaignEngagementScoring {
  // Email engagement points
  email_scoring: {
    delivered: 1;
    opened: 5;
    clicked: 10;
    replied: 25;
    forwarded: 15;
    downloaded_attachment: 20;
    visited_website_from_email: 15;
    multiple_opens: 8; // Additional points for 2+ opens
  };

  // LinkedIn engagement points
  linkedin_scoring: {
    profile_viewed: 2;
    connection_accepted: 8;
    message_read: 3;
    message_replied: 20;
    post_engagement: 5;
    company_page_visit: 7;
    endorsed_skills: 3;
  };

  // WhatsApp engagement points
  whatsapp_scoring: {
    message_delivered: 1;
    message_read: 4;
    message_replied: 18;
    media_downloaded: 12;
    contact_shared: 30;
    voice_message_sent: 25;
  };

  // Behavioral indicators
  behavioral_scoring: {
    website_visit_depth: {
      single_page: 3;
      multiple_pages: 8;
      pricing_page: 20;
      demo_page: 25;
      contact_page: 15;
    };
    content_engagement: {
      blog_read: 5;
      whitepaper_download: 15;
      webinar_registration: 20;
      video_watched: 10;
      case_study_viewed: 12;
    };
  };

  // Time-based decay
  engagement_decay: {
    no_decay_days: 7; // Full points for first week
    linear_decay_days: 30; // Linear decay from day 7-30
    minimum_value_percentage: 0.1; // Minimum 10% value after decay
  };
}
```

**Lead Creation Thresholds:**
```typescript
interface LeadCreationRules {
  // Automatic lead creation triggers
  auto_creation_triggers: {
    score_threshold: 75; // Total engagement score >75 points
    high_intent_actions: [
      'pricing_page_visit',
      'demo_request',
      'trial_signup',
      'contact_form_submission',
      'calendar_booking'
    ];
    multiple_touchpoint_engagement: {
      channels_required: 2; // Engagement across 2+ channels
      timeframe_days: 14; // Within 14 days
      minimum_total_score: 50;
    };
  };

  // Lead qualification levels
  qualification_tiers: {
    marketing_qualified_lead: {
      score_range: [75, 124];
      required_data: ['email', 'company', 'role'];
      sales_priority: 'medium';
    };
    sales_qualified_lead: {
      score_range: [125, 199];
      required_data: ['email', 'company', 'role', 'phone'];
      sales_priority: 'high';
      auto_assign_to_sales: true;
    };
    opportunity: {
      score_range: [200, 300];
      required_triggers: ['direct_conversation', 'demo_completed', 'proposal_requested'];
      sales_priority: 'urgent';
      executive_notification: true;
    };
  };
}
```

**Business Justification:** Scoring algorithm balances engagement quality with quantity, ensuring sales teams receive properly qualified leads.

### **Campaign Performance & Budget Rules**

#### **Budget Management**

**Budget Controls:**
```typescript
interface BudgetManagementRules {
  // Budget approval workflows
  approval_requirements: {
    auto_approval_limit: 1000; // Up to $1K auto-approved
    manager_approval_limit: 5000; // $1K-$5K requires manager approval
    executive_approval_limit: 25000; // $5K-$25K requires executive approval
    board_approval_threshold: 25000; // >$25K requires board approval
  };

  // Spend monitoring
  spend_controls: {
    daily_spend_limits: {
      percentage_of_budget: 0.1; // Max 10% of total budget per day
      early_warning_threshold: 0.7; // Alert at 70% of daily limit
      pause_threshold: 0.95; // Pause at 95% of daily limit
    };
    cost_per_acquisition_monitoring: {
      target_cpa_threshold: 200; // Target CPA of $200
      pause_threshold_multiplier: 2.5; // Pause if CPA >2.5x target
      optimization_trigger_multiplier: 1.5; // Optimize if CPA >1.5x target
    };
  };

  // ROI requirements
  performance_standards: {
    minimum_roi_percentage: 200; // Minimum 200% ROI (3:1 return)
    roi_measurement_period_days: 90; // Measure ROI over 90 days
    underperformance_review_threshold: 150; // Review if ROI <150%
    campaign_termination_threshold: 100; // Terminate if ROI <100%
  };
}
```

**Business Justification:** Budget controls prevent overspending while performance standards ensure campaigns deliver measurable business value.

---

## 🔗 **Integration Requirements**

### **CRM Integration**

**Salesforce Integration:**
```typescript
interface SalesforceIntegration {
  // Data synchronization
  sync_requirements: {
    real_time_sync: ['lead_creation', 'opportunity_updates', 'contact_updates'];
    batch_sync: ['campaign_analytics', 'engagement_history', 'attribution_data'];
    sync_frequency: {
      real_time_max_delay_seconds: 30;
      batch_sync_interval_minutes: 15;
      full_sync_interval_hours: 24;
    };
  };

  // Field mapping
  field_mapping: {
    bidirectional_fields: [
      'email', 'phone', 'company', 'job_title', 'industry',
      'lead_status', 'lead_source', 'assigned_owner'
    ];
    yuzu_to_salesforce_only: [
      'engagement_score', 'campaign_attribution', 'channel_preferences',
      'optimal_contact_time', 'content_preferences'
    ];
    custom_field_mapping: {
      configurable: true;
      field_type_validation: true;
      data_transformation_rules: true;
    };
  };

  // Workflow integration
  trigger_configuration: {
    salesforce_to_yuzu: {
      lead_status_changes: true;
      contact_updates: true;
      opportunity_stage_changes: true;
      account_changes: true;
    };
    yuzu_to_salesforce: {
      campaign_engagement: true;
      lead_scoring_updates: true;
      new_lead_creation: true;
      unsubscribe_events: true;
    };
  };
}
```

### **Email Service Provider Integration**

**Unipile Integration (Primary):**
```typescript
interface UnipileIntegration {
  // Multi-provider support
  email_providers: {
    primary: 'unipile';
    fallback_providers: ['sendgrid', 'aws_ses', 'mailgun'];
    provider_selection_logic: {
      volume_based: true;
      deliverability_based: true;
      cost_optimization: true;
      geographic_optimization: true;
    };
  };

  // Webhook management
  webhook_handling: {
    events_supported: [
      'delivered', 'opened', 'clicked', 'bounced', 'complained',
      'unsubscribed', 'replied', 'deferred'
    ];
    reliability_requirements: {
      retry_attempts: 5;
      retry_backoff: 'exponential';
      dead_letter_queue: true;
      event_deduplication: true;
    };
    security: {
      signature_verification: true;
      ip_whitelist: true;
      rate_limiting: true;
    };
  };

  // Deliverability optimization
  deliverability_features: {
    domain_authentication: {
      spf_validation: true;
      dkim_signing: true;
      dmarc_monitoring: true;
    };
    reputation_management: {
      bounce_suppression: true;
      complaint_suppression: true;
      engagement_tracking: true;
      sender_score_monitoring: true;
    };
  };
}
```

### **Analytics & Reporting Integration**

**Business Intelligence Integration:**
```typescript
interface BIIntegration {
  // Data warehouse connectivity
  data_export: {
    destinations: ['snowflake', 'redshift', 'bigquery', 'databricks'];
    export_formats: ['parquet', 'csv', 'json', 'avro'];
    schedule_options: ['real_time', 'hourly', 'daily', 'weekly'];
    data_retention: {
      detailed_events: '2_years';
      aggregated_metrics: '7_years';
      pii_data: '3_years_with_consent';
    };
  };

  // Dashboard integration
  dashboard_connectors: {
    tableau: {
      live_connection: true;
      extract_refresh: true;
      row_level_security: true;
    };
    power_bi: {
      directquery: true;
      dataset_refresh: true;
      rls_configuration: true;
    };
    looker: {
      api_integration: true;
      scheduled_delivery: true;
      embed_dashboards: true;
    };
  };

  // Custom reporting
  api_access: {
    rest_api: {
      real_time_metrics: true;
      historical_data: true;
      aggregation_functions: true;
      filtering_capabilities: true;
    };
    graphql_api: {
      flexible_queries: true;
      nested_data_access: true;
      subscription_support: true;
    };
  };
}
```

---

## 🔒 **Compliance & Security Requirements**

### **Data Privacy Compliance**

**GDPR Compliance Framework:**
```typescript
interface GDPRCompliance {
  // Lawful basis for processing
  processing_basis: {
    consent: {
      explicit_consent_required: true;
      consent_withdrawal_mechanism: true;
      consent_record_keeping: true;
      granular_consent_options: ['email', 'phone', 'social_media', 'analytics'];
    };
    legitimate_interest: {
      legitimate_interest_assessment: true;
      balancing_test_documentation: true;
      easy_opt_out_mechanism: true;
      regular_assessment_review: true;
    };
  };

  // Individual rights
  data_subject_rights: {
    right_to_access: {
      response_time_days: 30;
      data_export_format: ['json', 'csv', 'pdf'];
      identity_verification_required: true;
    };
    right_to_rectification: {
      correction_mechanism: true;
      automated_correction_propagation: true;
      correction_audit_trail: true;
    };
    right_to_erasure: {
      complete_data_deletion: true;
      deletion_verification: true;
      legal_hold_exceptions: true;
    };
    right_to_portability: {
      structured_data_export: true;
      machine_readable_format: true;
      direct_transfer_capability: true;
    };
  };

  // Data protection by design
  privacy_by_design: {
    data_minimization: {
      purpose_limitation: true;
      retention_limits: true;
      automated_deletion: true;
    };
    pseudonymization: {
      personal_identifier_separation: true;
      encryption_key_management: true;
      re_identification_prevention: true;
    };
  };
}
```

### **Security Requirements**

**Application Security:**
```typescript
interface SecurityRequirements {
  // Authentication & Authorization
  access_control: {
    multi_factor_authentication: {
      required_for_admin: true;
      sms_codes: true;
      authenticator_apps: true;
      hardware_tokens: true;
    };
    role_based_access: {
      granular_permissions: true;
      principle_of_least_privilege: true;
      regular_access_reviews: true;
      automated_deprovisioning: true;
    };
    session_management: {
      session_timeout_minutes: 30;
      concurrent_session_limits: 5;
      suspicious_activity_detection: true;
    };
  };

  // Data security
  encryption: {
    data_at_rest: {
      encryption_standard: 'AES-256';
      key_rotation_days: 90;
      key_escrow: true;
    };
    data_in_transit: {
      tls_version: '1.3';
      certificate_pinning: true;
      hsts_enforcement: true;
    };
    application_level: {
      field_level_encryption: true;
      tokenization: true;
      secure_key_storage: true;
    };
  };

  // Infrastructure security
  infrastructure: {
    network_security: {
      vpc_isolation: true;
      network_segmentation: true;
      ddos_protection: true;
      intrusion_detection: true;
    };
    container_security: {
      image_scanning: true;
      runtime_protection: true;
      least_privilege_containers: true;
    };
  };
}
```

**Deze comprehensive business requirements vormen de foundation voor een enterprise-grade campaign management systeem dat voldoet aan de hoogste standaarden voor functionaliteit, gebruiksvriendelijkheid, compliance en beveiliging.**

---

## 📊 **Success Metrics & KPIs**

### **Business Impact Metrics**

**Primary Success Indicators:**
```typescript
interface PrimaryKPIs {
  // Revenue impact
  revenue_metrics: {
    marketing_sourced_revenue: {
      target: 5000000; // $5M annually
      measurement_period: 'quarterly';
      attribution_model: 'multi_touch';
    };
    campaign_roi: {
      target_percentage: 400; // 4:1 return on investment
      minimum_threshold: 200; // 2:1 minimum acceptable
      measurement_window_days: 90;
    };
    cost_per_acquisition: {
      target_cpa: 150; // $150 per acquired customer
      benchmark_comparison: 'industry_average';
      optimization_threshold: 200; // Optimize if CPA >$200
    };
  };

  // Lead quality metrics
  lead_metrics: {
    mql_to_sql_conversion: {
      target_percentage: 60; // 60% of MQLs become SQLs
      current_baseline: 35; // Current state
      measurement_methodology: 'lead_scoring_validation';
    };
    lead_response_time: {
      target_minutes: 30; // Respond to leads within 30 minutes
      current_baseline: 4320; // Current: 3 days
      automation_percentage: 80; // 80% automated response
    };
    lead_volume: {
      target_monthly: 500; // 500 qualified leads per month
      growth_rate: 0.15; // 15% month-over-month growth
      quality_threshold: 75; // Minimum lead score
    };
  };

  // Operational efficiency
  efficiency_metrics: {
    campaign_creation_time: {
      target_minutes: 15; // Create campaign in 15 minutes
      current_baseline: 180; // Current: 3 hours
      user_experience_score: 4.5; // Out of 5
    };
    time_to_value: {
      target_days: 7; // See ROI within 7 days
      onboarding_completion: 3; // Complete onboarding in 3 days
      first_campaign_launch: 1; // Launch first campaign in 1 day
    };
  };
}
```

**Technical Performance KPIs:**
```typescript
interface TechnicalKPIs {
  // System performance
  performance_metrics: {
    api_response_time: {
      target_p95_ms: 200; // 95th percentile under 200ms
      target_p99_ms: 500; // 99th percentile under 500ms
      error_rate_threshold: 0.01; // <1% error rate
    };
    email_deliverability: {
      target_delivery_rate: 0.98; // 98% delivery rate
      inbox_placement_rate: 0.85; // 85% inbox placement
      bounce_rate_threshold: 0.05; // <5% bounce rate
    };
    system_availability: {
      uptime_target: 0.999; // 99.9% uptime
      planned_maintenance_hours: 4; // 4 hours monthly
      mttr_minutes: 30; // Mean time to recovery
    };
  };

  // Scalability metrics
  scalability_targets: {
    concurrent_users: 1000; // Support 1000 concurrent users
    campaigns_per_day: 10000; // Process 10K campaigns daily
    emails_per_hour: 1000000; // Send 1M emails per hour
    data_processing_latency: 300; // Process events within 5 minutes
  };
}
```

### **User Adoption & Satisfaction Metrics**

**Adoption Tracking:**
```typescript
interface AdoptionMetrics {
  // User engagement
  engagement_metrics: {
    daily_active_users: {
      target_percentage: 0.8; // 80% of users active daily
      feature_adoption_rate: 0.7; // 70% using core features
      power_user_percentage: 0.3; // 30% advanced feature users
    };
    feature_utilization: {
      multi_channel_campaigns: 0.6; // 60% using multi-channel
      ai_content_generation: 0.5; // 50% using AI features
      automated_optimization: 0.4; // 40% using automation
    };
  };

  // User satisfaction
  satisfaction_metrics: {
    net_promoter_score: {
      target_score: 50; // NPS >50
      measurement_frequency: 'quarterly';
      response_rate_target: 0.6; // 60% response rate
    };
    customer_satisfaction: {
      target_score: 4.5; // 4.5/5 CSAT score
      support_ticket_resolution: 24; // Resolve within 24 hours
      feature_request_implementation: 30; // Implement within 30 days
    };
  };
}
```

**Competitive Positioning:**
```typescript
interface CompetitiveMetrics {
  // Market position
  market_metrics: {
    feature_completeness: {
      vs_hubspot: 1.2; // 20% more features than HubSpot
      vs_marketo: 1.1; // 10% more features than Marketo
      vs_pardot: 1.3; // 30% more features than Pardot
    };
    pricing_competitiveness: {
      cost_per_feature: 0.8; // 20% lower cost per feature
      total_cost_of_ownership: 0.7; // 30% lower TCO
      time_to_value: 0.5; // 50% faster time to value
    };
  };

  // Innovation metrics
  innovation_tracking: {
    ai_feature_adoption: 0.6; // 60% using AI features
    automation_percentage: 0.8; // 80% of tasks automated
    integration_coverage: 0.9; // 90% of needed integrations
  };
}
```

---

## 🎯 **Implementation Success Criteria**

### **Go-Live Readiness Checklist**

**Technical Readiness:**
- [ ] All core features functional and tested
- [ ] Performance benchmarks met in production environment
- [ ] Security audit completed and vulnerabilities addressed
- [ ] Data migration completed and validated
- [ ] Integration testing with all connected systems passed
- [ ] Disaster recovery procedures tested and documented
- [ ] Monitoring and alerting systems operational

**Business Readiness:**
- [ ] User training completed for all user types
- [ ] Support documentation and help resources available
- [ ] Customer success team trained on new features
- [ ] Sales team enabled to sell and demo new capabilities
- [ ] Marketing campaigns prepared for feature announcement
- [ ] Success metrics dashboard configured and accessible

**Compliance Readiness:**
- [ ] GDPR compliance validated by legal team
- [ ] Security controls audited and approved
- [ ] Data privacy policies updated and published
- [ ] Vendor agreements and data processing agreements signed
- [ ] Compliance monitoring tools configured

### **Post-Launch Success Validation**

**30-Day Success Criteria:**
- User adoption rate >70% of target users
- System performance meets all SLA requirements
- Zero critical bugs or security incidents
- Customer satisfaction score >4.0/5
- Campaign creation time reduced by >50%

**90-Day Success Criteria:**
- Lead generation volume increased by >40%
- Marketing ROI improved by >25%
- User engagement with advanced features >50%
- Customer renewal rate maintained or improved
- Technical debt backlog managed and prioritized

**1-Year Success Criteria:**
- All primary KPIs met or exceeded
- Platform scales to support 10x user growth
- Competitive feature parity or advantage maintained
- Customer expansion revenue from new features >20%
- Team productivity improved by >60%

---

*This comprehensive business requirements document provides the foundation for building a world-class campaign management system that delivers measurable business value while maintaining the highest standards for user experience, security, and compliance.*

---

## 🗄️ **Legacy Database Schema Reference**
```sql
CREATE TABLE campaigns (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  company_id VARCHAR(36) NOT NULL,

  -- Campaign basics
  name VARCHAR(255) NOT NULL,
  description TEXT,
  type ENUM('outreach', 'email', 'linkedin', 'whatsapp', 'retargeting', 'nurture', 'ai_chat') NOT NULL,
  status ENUM('draft', 'active', 'paused', 'completed', 'archived') DEFAULT 'draft',

  -- Targeting & segmentation
  target_criteria JSON, -- Audience targeting rules
  audience_size INT,
  exclusion_rules JSON, -- Who to exclude

  -- Campaign content
  content_template JSON, -- Email/message templates
  ai_personality VARCHAR(50), -- For AI conversations
  conversation_goals JSON,
  personalization_tokens JSON, -- [firstName], [company], etc.

  -- Timing & scheduling
  start_date DATETIME,
  end_date DATETIME,
  sending_schedule JSON, -- When to send messages
  timezone VARCHAR(50) DEFAULT 'Europe/Amsterdam',

  -- Campaign settings
  daily_send_limit INT DEFAULT 100,
  auto_create_leads BOOLEAN DEFAULT true,
  auto_assign_to VARCHAR(36), -- Sales rep ID
  lead_score_threshold INT DEFAULT 50,

  -- Budget & tracking
  budget DECIMAL(10,2),
  cost_per_contact DECIMAL(6,4),
  expected_leads INT,
  actual_leads INT DEFAULT 0,
  conversion_rate DECIMAL(5,2),
  roi DECIMAL(8,2),

  -- Compliance
  gdpr_compliant BOOLEAN DEFAULT true,
  opt_in_required BOOLEAN DEFAULT true,
  unsubscribe_link BOOLEAN DEFAULT true,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_user_id (user_id),
  INDEX idx_company_id (company_id),
  INDEX idx_status (status),
  INDEX idx_type (type)
);
```

### **Company Profiles Table**
```sql
CREATE TABLE company_profiles (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,

  -- Bedrijfs informatie
  company_name VARCHAR(255) NOT NULL,
  industry VARCHAR(100),
  website VARCHAR(255),
  logo_url VARCHAR(500),
  employee_count_range VARCHAR(50), -- "1-10", "11-50", etc.

  -- Contact informatie
  primary_email VARCHAR(255),
  phone VARCHAR(50),
  address JSON, -- Full address object
  social_media JSON, -- LinkedIn, Twitter, etc.

  -- Producten & diensten
  products_services JSON, -- Array van producten met beschrijvingen
  value_propositions JSON, -- Key selling points
  pricing_tiers JSON, -- Pricing informatie
  competitive_advantages JSON, -- Wat maakt ons uniek?

  -- Brand voice & messaging
  brand_voice ENUM('professional', 'friendly', 'technical', 'casual', 'consultative') DEFAULT 'professional',
  tone_of_voice JSON, -- Detailed voice guidelines
  key_messages JSON, -- Belangrijkste boodschappen
  pain_points_we_solve JSON, -- Welke problemen lossen we op?
  success_stories JSON, -- Case studies & testimonials

  -- Sales & marketing info
  target_industries JSON, -- Which industries do we target?
  ideal_customer_profile JSON, -- ICP details
  buyer_personas JSON, -- Different buyer types
  sales_process_stages JSON, -- Our sales methodology
  typical_sales_cycle_days INT, -- Average sales cycle length
  average_deal_size DECIMAL(10,2),

  -- Campaign preferences
  default_campaign_settings JSON,
  preferred_communication_channels JSON,
  campaign_approval_required BOOLEAN DEFAULT false,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  UNIQUE KEY unique_user_company (user_id, company_name)
);
```

### **Campaign Recipients Table**
```sql
CREATE TABLE campaign_recipients (
  id VARCHAR(36) PRIMARY KEY,
  campaign_id VARCHAR(36) NOT NULL,
  contact_id VARCHAR(36) NOT NULL,

  -- Status tracking
  status ENUM('pending', 'sent', 'delivered', 'opened', 'clicked', 'replied', 'bounced', 'failed', 'unsubscribed') DEFAULT 'pending',
  send_date DATETIME,
  delivery_date DATETIME,
  open_date DATETIME,
  click_date DATETIME,
  reply_date DATETIME,

  -- Personalization data
  personalized_content JSON, -- The actual content sent
  personalization_data JSON, -- Data used for personalization

  -- Lead progression tracking
  lead_score_before INT,
  lead_score_after INT,
  progressed_to_lead BOOLEAN DEFAULT false,
  progression_date DATETIME,

  -- Analytics
  email_client VARCHAR(100),
  device_type VARCHAR(50),
  location VARCHAR(100),
  engagement_score INT, -- 0-100

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  INDEX idx_campaign_id (campaign_id),
  INDEX idx_contact_id (contact_id),
  INDEX idx_status (status)
);
```

### **Campaign Analytics Table**
```sql
CREATE TABLE campaign_analytics (
  id VARCHAR(36) PRIMARY KEY,
  campaign_id VARCHAR(36) NOT NULL,
  date DATE NOT NULL,

  -- Daily metrics
  emails_sent INT DEFAULT 0,
  emails_delivered INT DEFAULT 0,
  emails_opened INT DEFAULT 0,
  emails_clicked INT DEFAULT 0,
  emails_replied INT DEFAULT 0,
  emails_bounced INT DEFAULT 0,
  unsubscribes INT DEFAULT 0,

  -- Lead metrics
  new_leads_created INT DEFAULT 0,
  leads_progressed INT DEFAULT 0,
  opportunities_created INT DEFAULT 0,

  -- Financial metrics
  spend DECIMAL(10,2) DEFAULT 0,
  revenue_attributed DECIMAL(10,2) DEFAULT 0,
  cost_per_lead DECIMAL(8,2),
  cost_per_opportunity DECIMAL(8,2),
  roi_percentage DECIMAL(5,2),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  UNIQUE KEY unique_campaign_date (campaign_id, date),
  INDEX idx_date (date)
);
```

---

## 📧 **Campaign Types**

### **1. Email Campaigns**

#### **Configuratie**
```typescript
interface EmailCampaignConfig {
  // Content settings
  subject_line: string;
  preheader_text?: string;
  email_template: string; // HTML template
  plaintext_version: string;

  // Personalization
  personalization_tokens: string[]; // [firstName], [company], [painPoint], etc.
  dynamic_content_rules: Array<{
    condition: string; // "industry === 'healthcare'"
    content: string;
  }>;

  // Sender settings
  sender_name: string;
  sender_email: string;
  reply_to: string;
  organization_name: string;

  // Delivery settings
  send_immediately: boolean;
  scheduled_time?: Date;
  time_zone: string;
  respect_recipient_timezone: boolean;

  // Tracking & analytics
  track_opens: boolean;
  track_clicks: boolean;
  track_replies: boolean;
  track_forwards: boolean;
  track_downloads: boolean;

  // Deliverability
  spam_check_required: boolean;
  authentication_required: boolean; // SPF, DKIM, DMARC

  // Follow-up settings
  auto_follow_up: boolean;
  follow_up_delay_days: number;
  follow_up_conditions: string[]; // "not_opened", "opened_but_not_clicked"
}
```

#### **Email Templates**
```html
<!-- Example template with personalization -->
<!DOCTYPE html>
<html>
<head>
  <title>{{subject_line}}</title>
</head>
<body>
  <h1>Hi {{firstName}},</h1>

  <p>I noticed {{company}} is in the {{industry}} industry.
     Many companies like yours struggle with {{common_pain_point}}.</p>

  <p>Our solution has helped similar companies:</p>
  <ul>
    {{#success_stories}}
    <li>{{company}} - {{result}}</li>
    {{/success_stories}}
  </ul>

  <a href="{{calendar_link}}" class="cta-button">Schedule a 15-min chat</a>

  <p>Best regards,<br>{{sender_name}}</p>

  <!-- Tracking pixel -->
  <img src="{{tracking_pixel_url}}" width="1" height="1" />
</body>
</html>
```

### **2. LinkedIn Outreach Campaigns**

#### **Configuratie**
```typescript
interface LinkedInCampaignConfig {
  // Targeting criteria
  target_job_titles: string[];
  target_companies: string[];
  target_locations: string[];
  company_size_range: [number, number]; // [min, max employees]
  seniority_levels: string[]; // "director", "vp", "c-level"
  industries: string[];
  keywords_in_profile: string[];

  // Connection strategy
  send_connection_request: boolean;
  connection_request_message: string;
  connection_note_personalized: boolean;

  // Message sequence
  messages: Array<{
    delay_days: number;
    message_type: 'connection_request' | 'follow_up' | 'value_add' | 'direct_ask';
    message_template: string;
    conditions?: string[]; // "connection_accepted", "profile_viewed"
  }>;

  // LinkedIn limits (safety)
  daily_connection_limit: number; // Max 20-50/dag
  daily_message_limit: number; // Max 100/dag
  weekly_profile_views: number; // Max 1000/week

  // Personalization
  use_mutual_connections: boolean;
  use_recent_activity: boolean; // Posts, job changes, etc.
  use_company_news: boolean;

  // Content variations
  message_variations: Array<{
    message_template: string;
    weight: number; // For A/B testing
  }>;
}
```

#### **LinkedIn Message Templates**
```typescript
const linkedInTemplates = {
  connection_request: `Hi {{firstName}},
I see you're leading {{department}} at {{company}}.
I work with {{industry}} companies on {{pain_point_solution}}.
Would love to connect and share some insights that might be relevant.`,

  follow_up_after_connection: `Thanks for connecting, {{firstName}}!
I saw {{company}} recently {{recent_news}}.
We've helped similar {{industry}} companies {{specific_result}}.
Would you be open to a brief call to discuss how this might apply to {{company}}?`,

  value_add_message: `Hi {{firstName}},
Thought you might find this interesting: {{resource_link}}
It's about {{topic}} which I know is relevant for {{industry}} leaders like yourself.
Happy to discuss how {{company}} could benefit from similar strategies.`
};
```

### **3. WhatsApp Business Campaigns**

#### **Configuratie**
```typescript
interface WhatsAppCampaignConfig {
  // Message content
  message_template: string;
  message_type: 'text' | 'template' | 'interactive';

  // Media attachments
  media_attachments?: Array<{
    type: 'image' | 'document' | 'video' | 'audio';
    url: string;
    caption?: string;
    filename?: string;
  }>;

  // Interactive elements
  quick_replies?: string[];
  call_to_action_buttons?: Array<{
    type: 'url' | 'phone' | 'quick_reply';
    title: string;
    payload: string;
  }>;

  // Timing & delivery
  business_hours_only: boolean;
  preferred_time_range: [string, string]; // ["09:00", "17:00"]
  respect_do_not_disturb: boolean;

  // Compliance & permissions
  opt_in_required: boolean;
  gdpr_compliant: boolean;
  consent_message: string;

  // WhatsApp Business specific
  business_profile: {
    business_name: string;
    business_category: string;
    business_description: string;
    website?: string;
    email?: string;
  };

  // Auto-responses
  auto_reply_enabled: boolean;
  auto_reply_message: string;
  handover_to_human: boolean;
  handover_keywords: string[]; // "speak to human", "agent", etc.
}
```

### **4. AI Conversation Campaigns**

#### **Configuratie**
```typescript
interface AICampaignConfig {
  // AI Agent setup
  ai_personality: 'professional' | 'friendly' | 'consultative' | 'technical' | 'casual';
  conversation_style: 'spin_selling' | 'challenger' | 'solution_selling' | 'consultative';

  // Conversation goals
  primary_goal: 'lead_qualification' | 'demo_booking' | 'information_gathering' | 'nurturing';
  conversation_goals: string[];
  qualification_framework: 'BANT' | 'MEDDIC' | 'CHAMP' | 'FAINT';

  // Qualification criteria
  qualification_criteria: {
    budget_range: [number, number];
    timeline_urgency: 'immediate' | 'this_quarter' | 'next_quarter' | 'exploring';
    decision_maker_level: string[];
    required_pain_points: string[];
  };

  // AI behavior
  conversation_length_target: number; // Minutes
  questions_to_ask: string[];
  topics_to_cover: string[];
  objection_handling: Record<string, string>;

  // Lead progression
  auto_create_lead: boolean;
  lead_score_threshold: number;
  auto_assign_to: string; // Sales rep ID
  notification_triggers: string[];

  // Integration settings
  crm_sync_enabled: boolean;
  calendar_integration: boolean;
  document_sharing: boolean;

  // Conversation flow
  opening_message: string;
  conversation_starters: string[];
  closing_messages: Array<{
    condition: string; // "qualified", "not_qualified", "follow_up_needed"
    message: string;
  }>;
}
```

---

## 🏢 **Bedrijfsdata Management**

### **Company Profile Setup**

#### **Onboarding Flow**
```typescript
interface CompanyOnboardingFlow {
  // Step 1: Basic Company Info
  basicInfo: {
    company_name: string;
    industry: string;
    website: string;
    employee_count: string;
    primary_contact_email: string;
  };

  // Step 2: Products & Services
  offerings: {
    products_services: Array<{
      name: string;
      description: string;
      target_market: string;
      price_range: string;
    }>;
    value_propositions: string[];
    competitive_advantages: string[];
  };

  // Step 3: Target Market
  targetMarket: {
    ideal_customer_profile: {
      company_size: string[];
      industries: string[];
      job_titles: string[];
      geographic_focus: string[];
    };
    buyer_personas: Array<{
      name: string;
      job_title: string;
      responsibilities: string[];
      pain_points: string[];
      buying_criteria: string[];
    }>;
  };

  // Step 4: Brand Voice
  brandVoice: {
    tone: string;
    style_guidelines: string[];
    key_messages: string[];
    do_not_mention: string[];
  };

  // Step 5: Sales Process
  salesProcess: {
    typical_sales_cycle_days: number;
    average_deal_size: number;
    sales_stages: string[];
    qualification_criteria: Record<string, any>;
  };
}
```

#### **Dynamic Content Generation**
```typescript
interface ContentPersonalization {
  // Company-specific templates
  generateEmailTemplate(
    targetPersona: string,
    painPoint: string,
    industry: string
  ): string;

  // Industry-specific messaging
  getIndustryMessages(industry: string): {
    pain_points: string[];
    solutions: string[];
    case_studies: Array<{
      company: string;
      challenge: string;
      solution: string;
      result: string;
    }>;
  };

  // Competitive positioning
  getCompetitiveAdvantages(
    competitor?: string
  ): string[];

  // ROI calculations
  calculateROI(
    customer_industry: string,
    company_size: string,
    pain_point: string
  ): {
    potential_savings: number;
    implementation_cost: number;
    payback_period_months: number;
    roi_percentage: number;
  };
}
```

---

## 🔧 **Campaign Builder**

### **Step-by-Step Campaign Creation**

#### **Step 1: Campaign Type Selection**
```typescript
interface CampaignTypeSelector {
  type: 'email' | 'linkedin' | 'whatsapp' | 'ai_chat' | 'multi_channel';

  // Multi-channel campaigns
  channels?: Array<{
    channel: string;
    sequence_order: number;
    delay_between_channels: number; // hours
    conditions: string[]; // "no_response_email", "opened_but_not_clicked"
  }>;

  // Campaign objectives
  primary_objective: 'lead_generation' | 'nurturing' | 'reactivation' | 'upsell' | 'event_promotion';
  success_metrics: string[];
  target_kpis: Record<string, number>;
}
```

#### **Step 2: Audience Targeting**
```typescript
interface AudienceTargeting {
  // Basic filters
  segment_name: string;
  segment_description: string;

  // Demographic filters
  filters: {
    // Company data
    industries?: string[];
    company_size?: [number, number];
    locations?: string[];
    revenue_range?: [number, number];

    // Contact data
    job_titles?: string[];
    seniority_levels?: string[];
    departments?: string[];

    // Behavioral data
    lead_status?: string[];
    engagement_level?: 'cold' | 'warm' | 'hot';
    last_interaction_days?: number;
    email_engagement_score?: [number, number];
    website_activity?: 'high' | 'medium' | 'low' | 'none';

    // Custom fields
    custom_filters?: Array<{
      field: string;
      operator: 'equals' | 'contains' | 'greater_than' | 'less_than';
      value: any;
    }>;
  };

  // Exclusion rules
  exclusions: {
    already_contacted_days?: number;
    unsubscribed?: boolean;
    existing_customers?: boolean;
    competitors?: boolean;
    bounced_emails?: boolean;
    specific_contacts?: string[]; // Contact IDs to exclude
  };

  // Lookalike audiences
  lookalike_source?: {
    source_type: 'best_customers' | 'recent_leads' | 'high_engagement';
    similarity_percentage: number; // 1-10%
  };

  // Estimated audience size
  estimated_size?: number;
  size_breakdown?: Record<string, number>;
}
```

#### **Step 3: Content Creation**
```typescript
interface ContentCreation {
  // Content generation method
  creation_method: 'template' | 'ai_generated' | 'custom' | 'import';

  // AI-powered content generation
  ai_generation?: {
    use_company_profile: boolean;
    target_persona: string;
    primary_pain_point: string;
    call_to_action: string;
    tone_of_voice: string;
    content_length: 'short' | 'medium' | 'long';
    include_social_proof: boolean;
    include_urgency: boolean;
  };

  // A/B testing
  ab_testing?: {
    enabled: boolean;
    test_elements: Array<'subject_line' | 'sender_name' | 'content' | 'cta_button' | 'send_time'>;
    traffic_split: number; // Percentage for variant B
    test_duration_days: number;
    success_metric: string;
  };

  // Content approval
  approval_workflow?: {
    required: boolean;
    approvers: string[]; // User IDs
    approval_deadline_hours: number;
  };

  // Compliance checking
  compliance_check: {
    spam_score_check: boolean;
    legal_review_required: boolean;
    brand_guidelines_check: boolean;
    competitor_mention_check: boolean;
  };
}
```

#### **Step 4: Scheduling & Launch**
```typescript
interface SchedulingAndLaunch {
  // Launch settings
  launch_type: 'immediate' | 'scheduled' | 'triggered';

  // Scheduled launch
  scheduled_launch?: {
    start_date: Date;
    start_time: string;
    timezone: string;
    respect_business_hours: boolean;
    business_hours: [string, string]; // ["09:00", "17:00"]
  };

  // Triggered launch
  triggered_launch?: {
    trigger_event: 'contact_created' | 'lead_scored' | 'website_visit' | 'email_opened';
    trigger_conditions: Record<string, any>;
    delay_after_trigger: number; // minutes
  };

  // Sending controls
  sending_controls: {
    daily_send_limit: number;
    hourly_send_limit: number;
    pause_on_high_bounces: boolean;
    bounce_threshold_percentage: number;
    pause_on_unsubscribe_spike: boolean;
    unsubscribe_threshold_percentage: number;
  };

  // Budget & limits
  budget_settings: {
    total_budget?: number;
    cost_per_contact?: number;
    daily_budget_limit?: number;
    stop_when_budget_reached: boolean;
  };

  // Success criteria
  success_metrics: Array<{
    metric: string;
    target_value: number;
    target_date?: Date;
  }>;

  // Notifications
  notifications: {
    campaign_started: boolean;
    daily_summary: boolean;
    milestone_reached: boolean;
    budget_threshold: boolean;
    performance_alerts: boolean;
    campaign_completed: boolean;
  };
}
```

---

## 🔗 **Lead Lifecycle Integratie**

### **Automatische Lead Progressie**

#### **Campaign-Triggered Lead Scoring**
```typescript
interface CampaignLeadScoring {
  // Engagement scoring
  calculateEngagementScore(
    recipientId: string,
    campaignId: string
  ): {
    email_opens: number; // +5 points per open
    email_clicks: number; // +10 points per click
    replies: number; // +25 points per reply
    website_visits: number; // +15 points per visit
    document_downloads: number; // +20 points per download
    total_engagement_score: number;
  };

  // Intent scoring
  calculateIntentScore(
    actions: Array<{
      action: string;
      timestamp: Date;
      context: Record<string, any>;
    }>
  ): {
    demo_requests: number; // +50 points
    pricing_inquiries: number; // +40 points
    trial_signups: number; // +45 points
    calendar_bookings: number; // +60 points
    total_intent_score: number;
  };

  // Progressive profiling
  updateContactProfile(
    contactId: string,
    campaignData: Record<string, any>
  ): {
    new_data_points: string[];
    profile_completion_percentage: number;
    qualification_level: 'cold' | 'warm' | 'hot' | 'qualified';
  };
}
```

#### **Auto Lead Creation Rules**
```typescript
interface AutoLeadCreationRules {
  // Email campaign rules
  email_rules: {
    multiple_opens: { threshold: 3, score_boost: 15 };
    clicked_multiple_links: { threshold: 2, score_boost: 20 };
    forwarded_email: { score_boost: 25 };
    replied_to_email: { score_boost: 40, auto_create_lead: true };
    visited_pricing_page: { score_boost: 35, auto_create_lead: true };
  };

  // LinkedIn campaign rules
  linkedin_rules: {
    accepted_connection: { score_boost: 10 };
    viewed_profile: { score_boost: 5 };
    replied_to_message: { score_boost: 30, auto_create_lead: true };
    visited_company_page: { score_boost: 15 };
  };

  // WhatsApp campaign rules
  whatsapp_rules: {
    read_message: { score_boost: 5 };
    replied_to_message: { score_boost: 25, auto_create_lead: true };
    shared_contact: { score_boost: 40, auto_create_lead: true };
  };

  // AI conversation rules
  ai_conversation_rules: {
    engaged_conversation: { min_messages: 3, score_boost: 20 };
    qualified_conversation: { score_boost: 50, auto_create_lead: true };
    booked_meeting: { score_boost: 75, auto_create_opportunity: true };
  };

  // Combined threshold
  overall_threshold: {
    lead_creation_score: 75;
    opportunity_creation_score: 125;
  };
}
```

### **Attribution Tracking**
```typescript
interface CampaignAttribution {
  // First-touch attribution
  first_touch: {
    campaign_id: string;
    campaign_type: string;
    touchpoint_date: Date;
    channel: string;
  };

  // Last-touch attribution
  last_touch: {
    campaign_id: string;
    campaign_type: string;
    touchpoint_date: Date;
    channel: string;
  };

  // Multi-touch attribution
  all_touchpoints: Array<{
    campaign_id: string;
    campaign_type: string;
    touchpoint_date: Date;
    channel: string;
    attribution_weight: number; // Based on position in journey
    contribution_score: number;
  }>;

  // Revenue attribution
  revenue_attribution: {
    total_attributed_revenue: number;
    first_touch_percentage: number;
    last_touch_percentage: number;
    multi_touch_distribution: Record<string, number>;
  };
}
```

---

## 📊 **Analytics & Tracking**

### **Real-time Campaign Dashboard**
```typescript
interface CampaignDashboard {
  // Overview metrics
  overview: {
    total_campaigns: number;
    active_campaigns: number;
    total_contacts_reached: number;
    total_leads_generated: number;
    overall_roi: number;
  };

  // Performance metrics per campaign
  campaigns: Array<{
    campaign_id: string;
    campaign_name: string;
    type: string;
    status: string;

    // Reach metrics
    total_recipients: number;
    successfully_delivered: number;
    bounce_rate: number;

    // Engagement metrics
    open_rate: number;
    click_rate: number;
    reply_rate: number;
    unsubscribe_rate: number;

    // Conversion metrics
    leads_generated: number;
    opportunities_created: number;
    conversion_rate: number;

    // Financial metrics
    total_spend: number;
    cost_per_lead: number;
    cost_per_opportunity: number;
    attributed_revenue: number;
    roi_percentage: number;

    // Timing metrics
    avg_time_to_respond: number; // hours
    avg_time_to_convert: number; // days
  }>;

  // Comparative analysis
  benchmarks: {
    industry_average_open_rate: number;
    industry_average_click_rate: number;
    your_performance_vs_industry: number; // percentage difference
  };
}
```

### **Advanced Analytics**
```typescript
interface AdvancedAnalytics {
  // Cohort analysis
  cohortAnalysis: {
    period: 'weekly' | 'monthly';
    cohorts: Array<{
      cohort_date: Date;
      initial_size: number;
      retention_rates: number[]; // Retention over time periods
      conversion_rates: number[]; // Conversion over time periods
      revenue_per_cohort: number[];
    }>;
  };

  // A/B test results
  abTestResults: Array<{
    test_name: string;
    variant_a: {
      recipients: number;
      open_rate: number;
      click_rate: number;
      conversion_rate: number;
    };
    variant_b: {
      recipients: number;
      open_rate: number;
      click_rate: number;
      conversion_rate: number;
    };
    statistical_significance: number;
    winning_variant: 'A' | 'B' | 'inconclusive';
    confidence_level: number;
  }>;

  // Segment performance
  segmentPerformance: Array<{
    segment_name: string;
    segment_size: number;
    engagement_score: number;
    conversion_rate: number;
    revenue_per_contact: number;
    recommended_actions: string[];
  }>;

  // Predictive analytics
  predictions: {
    likelihood_to_convert: Array<{
      contact_id: string;
      probability: number;
      recommended_action: string;
    }>;
    optimal_send_times: Array<{
      day_of_week: string;
      hour: number;
      expected_open_rate: number;
    }>;
    churn_risk: Array<{
      contact_id: string;
      churn_probability: number;
      retention_strategy: string;
    }>;
  };
}
```

---

## 🔌 **API Specificaties**

### **Campaign Management API**

#### **Create Campaign**
```typescript
POST /api/campaigns
{
  "name": "Q4 Enterprise Outreach",
  "type": "email",
  "company_id": "company-123",
  "target_criteria": {
    "industries": ["healthcare", "finance"],
    "company_size": [500, 5000],
    "job_titles": ["CTO", "VP Engineering"]
  },
  "content_template": {
    "subject_line": "Streamline your {{industry}} compliance",
    "email_body": "Hi {{firstName}}...",
    "personalization_tokens": ["firstName", "company", "industry"]
  },
  "scheduling": {
    "start_date": "2024-01-15T09:00:00Z",
    "business_hours_only": true,
    "daily_send_limit": 100
  },
  "auto_create_leads": true,
  "lead_score_threshold": 75
}
```

#### **Get Campaign Analytics**
```typescript
GET /api/campaigns/{campaignId}/analytics?period=30d

Response:
{
  "campaign_id": "campaign-456",
  "period": "30d",
  "metrics": {
    "total_recipients": 1250,
    "delivered": 1198,
    "opened": 359,
    "clicked": 89,
    "replied": 23,
    "leads_generated": 12,
    "opportunities_created": 3
  },
  "rates": {
    "delivery_rate": 95.8,
    "open_rate": 29.9,
    "click_rate": 7.4,
    "reply_rate": 1.9,
    "conversion_rate": 0.96
  },
  "financial": {
    "total_spend": 625.00,
    "cost_per_lead": 52.08,
    "attributed_revenue": 15000.00,
    "roi_percentage": 2300
  }
}
```

#### **Update Campaign Status**
```typescript
PATCH /api/campaigns/{campaignId}/status
{
  "status": "paused",
  "reason": "High bounce rate detected",
  "auto_resume": true,
  "resume_condition": "bounce_rate < 5%"
}
```

### **Lead Integration API**

#### **Campaign Lead Creation Webhook**
```typescript
POST /api/webhooks/campaign/lead-created
{
  "event": "lead_created_from_campaign",
  "timestamp": "2024-01-15T14:30:00Z",
  "data": {
    "campaign_id": "campaign-456",
    "contact_id": "contact-789",
    "lead_id": "lead-101",
    "trigger_action": "email_replied",
    "lead_score": 82,
    "attribution": {
      "first_touch_campaign": "campaign-123",
      "last_touch_campaign": "campaign-456",
      "total_touchpoints": 3
    },
    "qualification_data": {
      "pain_points": ["compliance", "efficiency"],
      "budget_range": [50000, 100000],
      "timeline": "Q1 2024",
      "decision_maker": true
    }
  }
}
```

---

## 🚀 **Implementatie Roadmap**

### **Phase 1: Foundation (Month 1-2)**
- ✅ Database schema implementatie
- ✅ Campaign management core API
- ✅ Basic email campaign functionality
- ✅ Company profile management
- ✅ Lead lifecycle integration
- ✅ Basic analytics dashboard

### **Phase 2: Multi-Channel (Month 3-4)**
- 🔄 LinkedIn integration
- 🔄 WhatsApp Business API
- 🔄 AI conversation campaigns
- 🔄 Advanced targeting & segmentation
- 🔄 A/B testing framework
- 🔄 Real-time notifications

### **Phase 3: Intelligence (Month 5-6)**
- 📋 AI-powered content generation
- 📋 Predictive analytics
- 📋 Advanced lead scoring
- 📋 Automated optimization
- 📋 Cross-campaign attribution
- 📋 Performance benchmarking

### **Phase 4: Enterprise (Month 7-8)**
- 📋 Multi-user collaboration
- 📋 Advanced approval workflows
- 📋 Custom field mapping
- 📋 API rate limiting & scaling
- 📋 Enterprise security features
- 📋 White-label capabilities

### **Phase 5: AI & Automation (Month 9-12)**
- 📋 Full marketing automation
- 📋 Dynamic content optimization
- 📋 Intelligent send-time optimization
- 📋 Automated campaign optimization
- 📋 Advanced conversation AI
- 📋 Predictive lead scoring

---

## 🎯 **Success Metrics**

### **Technical KPIs**
- **System Performance**: <200ms API response time
- **Deliverability**: >98% email delivery rate
- **Uptime**: 99.9% system availability
- **Scalability**: Support 10M+ contacts per tenant

### **Business KPIs**
- **Lead Quality**: 60%+ MQL to SQL conversion
- **Campaign ROI**: 300%+ average ROI
- **User Adoption**: 80%+ daily active users
- **Customer Satisfaction**: 4.5+ NPS score

### **Platform Goals**
- **Multi-Channel Integration**: 5+ communication channels
- **AI Automation**: 70%+ tasks automated
- **Real-time Processing**: <1 minute data latency
- **Compliance**: 100% GDPR/CAN-SPAM compliance

---

## 🔮 **Toekomst Visie**

Het Campaign Management System evolueert naar een **volledig autonome marketing AI** die:

- **Zelf campaigns ontwerpt** gebaseerd op marktdata
- **Automatisch content optimaliseert** via machine learning
- **Predictief doelgroepen identificeert** met lookalike modeling
- **Real-time campagne optimalisatie** met AI-driven bidding
- **Cross-platform orchestratie** met unified customer journeys

**Het eindresultaat**: Een marketing systeem dat **zelfstandig groei realiseert** terwijl sales teams zich focussen op **relationship building** en **deal closing**.

---

*Document versie: 2.0 | Laatste update: December 2024 | Business Requirements Complete*