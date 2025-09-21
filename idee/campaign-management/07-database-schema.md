# Campaign Database Schema

**Complete database schema voor campaign management systeem**

**Version:** 1.0
**Focus:** Email campaigns, sequences, AI handover & analytics
**Integration:** Lead lifecycle + Unipile accounts

---

## 🗄️ Schema Overview

### **Core Campaign Tables**

```mermaid
erDiagram
    Users ||--o{ Campaigns : creates
    Users ||--o{ ConnectedAccounts : owns
    Campaigns ||--o{ CampaignRecipients : targets
    Campaigns ||--o{ EmailSequences : contains
    CampaignRecipients ||--o{ EmailEvents : generates
    CampaignRecipients ||--o{ AIHandovers : triggers
    EmailSequences ||--o{ SequenceSteps : contains
    Contacts ||--o{ CampaignRecipients : receives
    Contacts ||--o{ AIHandovers : participates
    AIHandovers ||--o{ Conversations : creates
    EmailEvents ||--o{ CampaignAnalytics : aggregates
```

---

## 📧 Campaign Core Tables

### **Campaigns Table**

```sql
CREATE TABLE campaigns (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,

  -- Basic campaign info
  name VARCHAR(255) NOT NULL,
  description TEXT,
  type ENUM('email', 'linkedin', 'whatsapp', 'multi_channel') DEFAULT 'email',
  status ENUM('draft', 'active', 'paused', 'completed', 'archived') DEFAULT 'draft',

  -- Campaign objectives
  primary_objective ENUM('lead_generation', 'nurturing', 'reactivation', 'upsell', 'event_promotion') NOT NULL,
  target_kpis JSON, -- {"leads": 100, "opportunities": 20, "roi": 300}

  -- Targeting & audience
  target_criteria JSON NOT NULL, -- Audience targeting rules
  audience_size INT DEFAULT 0,
  exclusion_rules JSON, -- Who to exclude

  -- Campaign settings
  sender_account_id VARCHAR(255), -- Unipile account ID
  sender_name VARCHAR(255),
  sender_email VARCHAR(255),

  -- Business context
  company_profile_id VARCHAR(36),
  value_propositions JSON,
  target_pain_points JSON,
  competitive_advantages JSON,

  -- Timing & scheduling
  start_date DATETIME,
  end_date DATETIME,
  timezone VARCHAR(50) DEFAULT 'Europe/Amsterdam',
  business_hours_only BOOLEAN DEFAULT true,
  business_hours JSON DEFAULT '["09:00", "17:00"]',

  -- Campaign limits
  daily_send_limit INT DEFAULT 100,
  total_send_limit INT,
  budget DECIMAL(10,2),
  cost_per_contact DECIMAL(6,4),

  -- AI & automation settings
  ai_personality ENUM('professional', 'friendly', 'consultative', 'technical', 'casual') DEFAULT 'professional',
  auto_create_leads BOOLEAN DEFAULT true,
  auto_assign_to VARCHAR(36), -- Sales rep user ID
  lead_score_threshold INT DEFAULT 50,

  -- Performance tracking
  actual_leads INT DEFAULT 0,
  actual_opportunities INT DEFAULT 0,
  actual_revenue DECIMAL(12,2) DEFAULT 0,
  conversion_rate DECIMAL(5,2),
  roi DECIMAL(8,2),

  -- Compliance
  gdpr_compliant BOOLEAN DEFAULT true,
  opt_in_required BOOLEAN DEFAULT true,
  unsubscribe_link BOOLEAN DEFAULT true,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_type (type),
  INDEX idx_start_date (start_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_account_id) REFERENCES connected_accounts(unipile_account_id) ON DELETE SET NULL
);
```

### **Email Sequences Table**

```sql
CREATE TABLE email_sequences (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id VARCHAR(36) NOT NULL,

  -- Sequence configuration
  name VARCHAR(255) NOT NULL,
  description TEXT,
  email_count INT NOT NULL,
  delays_between_emails JSON NOT NULL, -- [0, 3, 7, 14, 30] days

  -- Content & personalization
  personalization_tokens JSON, -- ["firstName", "company", "painPoint"]
  fallback_values JSON, -- Default values for tokens

  -- Stop conditions
  stop_conditions JSON NOT NULL,
  /* Example stop_conditions:
  {
    "email_reply": true,
    "email_forward": true,
    "unsubscribe": true,
    "link_click_threshold": 3,
    "specific_link_clicks": ["/pricing", "/demo"],
    "engagement_score_threshold": 75,
    "max_sequence_duration_days": 30,
    "lead_progression": true,
    "opportunity_created": true
  }
  */

  -- AI handover triggers
  ai_handover_triggers JSON NOT NULL,
  /* Example ai_handover_triggers:
  {
    "immediate_reply": true,
    "calendar_booking": true,
    "demo_request": true,
    "multiple_opens": 3,
    "multiple_clicks": 2,
    "high_engagement_score": 60,
    "pricing_page_visit": true,
    "specific_url_visits": ["/pricing", "/demo"],
    "quick_response_minutes": 60
  }
  */

  -- Sequence status
  status ENUM('draft', 'active', 'paused', 'completed') DEFAULT 'draft',

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  INDEX idx_campaign_id (campaign_id),
  INDEX idx_status (status)
);
```

### **Sequence Steps Table**

```sql
CREATE TABLE sequence_steps (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  sequence_id VARCHAR(36) NOT NULL,

  -- Step configuration
  step_number INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  delay_days INT NOT NULL DEFAULT 0,

  -- Email content
  subject_line VARCHAR(255) NOT NULL,
  content_template TEXT NOT NULL,
  personalization_tokens JSON,

  -- Call to action
  cta_text VARCHAR(255),
  cta_url VARCHAR(500),
  track_cta_clicks BOOLEAN DEFAULT true,

  -- Conditional logic
  send_conditions JSON, -- Conditions to send this email
  skip_conditions JSON, -- Conditions to skip this email

  -- Tracking settings
  track_opens BOOLEAN DEFAULT true,
  track_clicks BOOLEAN DEFAULT true,
  track_replies BOOLEAN DEFAULT true,

  -- A/B testing
  ab_test_enabled BOOLEAN DEFAULT false,
  ab_test_variants JSON, -- Alternative versions for testing

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (sequence_id) REFERENCES email_sequences(id) ON DELETE CASCADE,
  INDEX idx_sequence_id (sequence_id),
  INDEX idx_step_number (step_number),
  UNIQUE KEY unique_sequence_step (sequence_id, step_number)
);
```

### **Campaign Recipients Table**

```sql
CREATE TABLE campaign_recipients (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id VARCHAR(36) NOT NULL,
  contact_id VARCHAR(36) NOT NULL,

  -- Recipient status
  status ENUM('pending', 'active', 'completed', 'stopped', 'failed', 'unsubscribed') DEFAULT 'pending',
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  -- Sequence tracking
  sequence_id VARCHAR(36),
  current_sequence_step INT DEFAULT 0,
  sequence_status ENUM('scheduled', 'active', 'completed', 'stopped', 'ai_handover') DEFAULT 'scheduled',
  next_email_scheduled_for TIMESTAMP NULL,
  sequence_started_at TIMESTAMP NULL,
  sequence_completed_at TIMESTAMP NULL,
  sequence_stopped_at TIMESTAMP NULL,
  stop_reason VARCHAR(100), -- 'email_reply', 'ai_handover', 'unsubscribe', etc.

  -- Personalization data
  personalization_data JSON, -- Data used for personalizing content

  -- AI handover
  ai_handover_triggered BOOLEAN DEFAULT false,
  ai_handover_at TIMESTAMP NULL,
  ai_handover_trigger VARCHAR(100), -- 'email_reply', 'pricing_visit', etc.
  conversation_id VARCHAR(36) NULL,

  -- Lead progression tracking
  lead_created BOOLEAN DEFAULT false,
  lead_created_at TIMESTAMP NULL,
  lead_id VARCHAR(36) NULL,
  opportunity_created BOOLEAN DEFAULT false,
  opportunity_created_at TIMESTAMP NULL,
  opportunity_id VARCHAR(36) NULL,

  -- Performance metrics
  emails_sent INT DEFAULT 0,
  emails_opened INT DEFAULT 0,
  emails_clicked INT DEFAULT 0,
  emails_replied INT DEFAULT 0,
  engagement_score INT DEFAULT 0,
  lead_score_before INT DEFAULT 0,
  lead_score_after INT DEFAULT 0,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (sequence_id) REFERENCES email_sequences(id) ON DELETE SET NULL,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE SET NULL,
  FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE SET NULL,

  UNIQUE KEY unique_campaign_contact (campaign_id, contact_id),
  INDEX idx_campaign_id (campaign_id),
  INDEX idx_contact_id (contact_id),
  INDEX idx_status (status),
  INDEX idx_sequence_status (sequence_status),
  INDEX idx_next_scheduled (next_email_scheduled_for),
  INDEX idx_ai_handover (ai_handover_triggered)
);
```

---

## 📧 Email Tracking Tables

### **Email Events Table**

```sql
CREATE TABLE email_events (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id VARCHAR(36) NOT NULL,
  recipient_id VARCHAR(36) NOT NULL,
  contact_id VARCHAR(36) NOT NULL,

  -- Email identification
  unipile_message_id VARCHAR(255) NOT NULL,
  sequence_id VARCHAR(36),
  sequence_step INT,

  -- Event details
  event_type ENUM('sent', 'delivered', 'opened', 'clicked', 'replied', 'bounced', 'spam', 'unsubscribed') NOT NULL,
  event_data JSON, -- Additional event data from Unipile
  occurred_at TIMESTAMP NOT NULL,

  -- Email content reference
  subject_line VARCHAR(255),
  email_content_hash VARCHAR(64), -- For A/B testing correlation

  -- Tracking details (for opens/clicks)
  user_agent VARCHAR(500),
  ip_address VARCHAR(45),
  device_type VARCHAR(100),
  location VARCHAR(100),

  -- Click-specific data
  clicked_url VARCHAR(1000),
  click_position INT, -- Position of link in email

  -- Reply-specific data
  reply_content TEXT,
  reply_sentiment ENUM('positive', 'neutral', 'negative'),
  reply_intent ENUM('interested', 'not_interested', 'objection', 'question', 'out_of_office'),

  -- Attribution tracking
  attribution_weight DECIMAL(3,2) DEFAULT 1.0,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (recipient_id) REFERENCES campaign_recipients(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (sequence_id) REFERENCES email_sequences(id) ON DELETE SET NULL,

  INDEX idx_campaign_id (campaign_id),
  INDEX idx_recipient_id (recipient_id),
  INDEX idx_contact_id (contact_id),
  INDEX idx_event_type (event_type),
  INDEX idx_occurred_at (occurred_at),
  INDEX idx_unipile_message (unipile_message_id),
  INDEX idx_sequence_step (sequence_id, sequence_step)
);
```

### **Email Content Templates Table**

```sql
CREATE TABLE email_content_templates (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id VARCHAR(36) NOT NULL,
  sequence_step_id VARCHAR(36),

  -- Template metadata
  name VARCHAR(255) NOT NULL,
  description TEXT,
  template_type ENUM('email', 'subject', 'snippet') DEFAULT 'email',

  -- Content
  subject_template VARCHAR(255),
  html_template TEXT,
  text_template TEXT,
  personalization_schema JSON, -- Required tokens and their types

  -- A/B testing
  is_variant BOOLEAN DEFAULT false,
  parent_template_id VARCHAR(36), -- For A/B test variants
  variant_name VARCHAR(100),
  variant_weight DECIMAL(3,2) DEFAULT 1.0,

  -- Performance tracking
  usage_count INT DEFAULT 0,
  performance_score DECIMAL(5,2),

  -- Status
  status ENUM('draft', 'active', 'archived') DEFAULT 'draft',

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (sequence_step_id) REFERENCES sequence_steps(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_template_id) REFERENCES email_content_templates(id) ON DELETE CASCADE,

  INDEX idx_campaign_id (campaign_id),
  INDEX idx_sequence_step_id (sequence_step_id),
  INDEX idx_status (status),
  INDEX idx_is_variant (is_variant)
);
```

---

## 🤖 AI Handover Tables

### **AI Handovers Table**

```sql
CREATE TABLE ai_handovers (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id VARCHAR(36) NOT NULL,
  recipient_id VARCHAR(36) NOT NULL,
  contact_id VARCHAR(36) NOT NULL,

  -- Handover trigger
  trigger_type ENUM('email_reply', 'calendar_booking', 'demo_request', 'pricing_inquiry',
                    'multiple_engagement', 'quick_response', 'specific_link_click',
                    'form_submission', 'phone_call_request', 'urgent_keywords') NOT NULL,
  trigger_reason TEXT,
  trigger_confidence DECIMAL(3,2),
  trigger_data JSON, -- Specific data that caused the trigger

  -- Sequence context
  sequence_id VARCHAR(36),
  sequence_step_reached INT,
  emails_sent_before_handover INT,
  engagement_score_at_handover INT,

  -- AI conversation
  conversation_id VARCHAR(36),
  ai_personality ENUM('professional', 'friendly', 'consultative', 'technical', 'casual'),
  conversation_goals JSON, -- ['qualify_lead', 'book_demo', 'assess_needs']

  -- Handover execution
  handover_type ENUM('immediate', 'delayed') DEFAULT 'immediate',
  handover_delay_minutes INT DEFAULT 0,
  handover_executed_at TIMESTAMP,
  initial_ai_response_sent BOOLEAN DEFAULT false,

  -- Progression tracking
  lead_created_from_handover BOOLEAN DEFAULT false,
  opportunity_created_from_handover BOOLEAN DEFAULT false,
  qualification_completed BOOLEAN DEFAULT false,
  qualification_score INT,

  -- Context data
  conversation_context JSON, -- Context passed to AI
  handover_summary TEXT, -- Summary for sales team

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (recipient_id) REFERENCES campaign_recipients(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (sequence_id) REFERENCES email_sequences(id) ON DELETE SET NULL,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE SET NULL,

  INDEX idx_campaign_id (campaign_id),
  INDEX idx_contact_id (contact_id),
  INDEX idx_trigger_type (trigger_type),
  INDEX idx_handover_executed_at (handover_executed_at),
  INDEX idx_conversation_id (conversation_id)
);
```

### **Handover Context Table**

```sql
CREATE TABLE handover_context (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  handover_id VARCHAR(36) NOT NULL,

  -- Context categories
  context_type ENUM('contact', 'campaign', 'sequence', 'engagement', 'business', 'trigger') NOT NULL,
  context_data JSON NOT NULL,

  -- Context metadata
  context_source VARCHAR(100), -- Where this context came from
  context_confidence DECIMAL(3,2) DEFAULT 1.0,
  context_importance ENUM('critical', 'high', 'medium', 'low') DEFAULT 'medium',

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (handover_id) REFERENCES ai_handovers(id) ON DELETE CASCADE,

  INDEX idx_handover_id (handover_id),
  INDEX idx_context_type (context_type),
  INDEX idx_context_importance (context_importance)
);
```

---

## 📊 Campaign Analytics Tables

### **Campaign Analytics Daily Table**

```sql
CREATE TABLE campaign_analytics_daily (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id VARCHAR(36) NOT NULL,
  date DATE NOT NULL,

  -- Email metrics
  emails_sent INT DEFAULT 0,
  emails_delivered INT DEFAULT 0,
  emails_opened INT DEFAULT 0,
  emails_clicked INT DEFAULT 0,
  emails_replied INT DEFAULT 0,
  emails_bounced INT DEFAULT 0,
  emails_unsubscribed INT DEFAULT 0,

  -- Unique metrics (per recipient)
  unique_opens INT DEFAULT 0,
  unique_clicks INT DEFAULT 0,
  unique_replies INT DEFAULT 0,

  -- Sequence metrics
  sequences_started INT DEFAULT 0,
  sequences_completed INT DEFAULT 0,
  sequences_stopped INT DEFAULT 0,

  -- AI handover metrics
  ai_handovers_triggered INT DEFAULT 0,
  ai_conversations_started INT DEFAULT 0,
  ai_qualifications_completed INT DEFAULT 0,

  -- Lead progression metrics
  contacts_added INT DEFAULT 0,
  leads_created INT DEFAULT 0,
  opportunities_created INT DEFAULT 0,
  deals_closed INT DEFAULT 0,

  -- Financial metrics
  spend DECIMAL(10,2) DEFAULT 0,
  revenue_attributed DECIMAL(10,2) DEFAULT 0,
  cost_per_lead DECIMAL(8,2),
  cost_per_opportunity DECIMAL(8,2),
  roi_percentage DECIMAL(5,2),

  -- Calculated rates
  delivery_rate DECIMAL(5,2),
  open_rate DECIMAL(5,2),
  click_rate DECIMAL(5,2),
  reply_rate DECIMAL(5,2),
  unsubscribe_rate DECIMAL(5,2),
  lead_conversion_rate DECIMAL(5,2),
  opportunity_conversion_rate DECIMAL(5,2),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,

  UNIQUE KEY unique_campaign_date (campaign_id, date),
  INDEX idx_campaign_id (campaign_id),
  INDEX idx_date (date)
);
```

### **Campaign Attribution Table**

```sql
CREATE TABLE campaign_attribution (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),

  -- Attribution entities
  contact_id VARCHAR(36) NOT NULL,
  lead_id VARCHAR(36),
  opportunity_id VARCHAR(36),

  -- Campaign touchpoint
  campaign_id VARCHAR(36) NOT NULL,
  touchpoint_type ENUM('email_sent', 'email_opened', 'email_clicked', 'email_replied',
                       'ai_handover', 'conversation', 'demo_booked', 'proposal_sent') NOT NULL,
  touchpoint_date TIMESTAMP NOT NULL,
  touchpoint_data JSON,

  -- Attribution weights
  first_touch_weight DECIMAL(3,2) DEFAULT 0,
  last_touch_weight DECIMAL(3,2) DEFAULT 0,
  linear_weight DECIMAL(3,2) DEFAULT 0,
  time_decay_weight DECIMAL(3,2) DEFAULT 0,
  position_based_weight DECIMAL(3,2) DEFAULT 0,

  -- Value attribution
  attributed_value DECIMAL(10,2) DEFAULT 0,
  attribution_percentage DECIMAL(5,2) DEFAULT 0,

  -- Progression attribution
  contributed_to_lead BOOLEAN DEFAULT false,
  contributed_to_opportunity BOOLEAN DEFAULT false,
  contributed_to_close BOOLEAN DEFAULT false,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
  FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE,
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,

  INDEX idx_contact_id (contact_id),
  INDEX idx_lead_id (lead_id),
  INDEX idx_opportunity_id (opportunity_id),
  INDEX idx_campaign_id (campaign_id),
  INDEX idx_touchpoint_date (touchpoint_date),
  INDEX idx_touchpoint_type (touchpoint_type)
);
```

---

## 🔍 Indexes & Performance Optimization

### **Additional Performance Indexes**

```sql
-- Campaign performance queries
CREATE INDEX idx_campaigns_active_performance ON campaigns(status, start_date, actual_leads);
CREATE INDEX idx_campaigns_roi_analysis ON campaigns(roi, conversion_rate, status);

-- Email event performance queries
CREATE INDEX idx_email_events_campaign_performance ON email_events(campaign_id, event_type, occurred_at);
CREATE INDEX idx_email_events_recipient_timeline ON email_events(recipient_id, occurred_at, event_type);

-- Sequence tracking queries
CREATE INDEX idx_recipients_sequence_tracking ON campaign_recipients(sequence_status, next_email_scheduled_for);
CREATE INDEX idx_recipients_progression_tracking ON campaign_recipients(lead_created, opportunity_created, ai_handover_triggered);

-- Analytics performance queries
CREATE INDEX idx_analytics_campaign_period ON campaign_analytics_daily(campaign_id, date, roi_percentage);
CREATE INDEX idx_attribution_revenue_analysis ON campaign_attribution(campaign_id, attributed_value, touchpoint_date);

-- AI handover performance queries
CREATE INDEX idx_handovers_trigger_analysis ON ai_handovers(trigger_type, qualification_completed, created_at);
CREATE INDEX idx_handovers_conversation_tracking ON ai_handovers(conversation_id, qualification_score, handover_executed_at);
```

### **Materialized Views for Analytics**

```sql
-- Campaign performance summary view
CREATE VIEW campaign_performance_summary AS
SELECT
  c.id,
  c.name,
  c.status,
  COUNT(cr.id) as total_recipients,
  COUNT(CASE WHEN cr.lead_created = true THEN 1 END) as leads_generated,
  COUNT(CASE WHEN cr.opportunity_created = true THEN 1 END) as opportunities_created,
  COUNT(CASE WHEN cr.ai_handover_triggered = true THEN 1 END) as ai_handovers,
  COALESCE(c.roi, 0) as roi,
  COALESCE(c.conversion_rate, 0) as conversion_rate,
  COALESCE(SUM(cad.revenue_attributed), 0) as total_revenue
FROM campaigns c
LEFT JOIN campaign_recipients cr ON c.id = cr.campaign_id
LEFT JOIN campaign_analytics_daily cad ON c.id = cad.campaign_id
WHERE c.status != 'draft'
GROUP BY c.id, c.name, c.status, c.roi, c.conversion_rate;

-- Sequence performance view
CREATE VIEW sequence_performance_summary AS
SELECT
  es.id,
  es.name,
  es.campaign_id,
  es.email_count,
  COUNT(cr.id) as recipients_started,
  COUNT(CASE WHEN cr.sequence_status = 'completed' THEN 1 END) as sequences_completed,
  COUNT(CASE WHEN cr.sequence_status = 'ai_handover' THEN 1 END) as ai_handovers,
  COUNT(CASE WHEN cr.lead_created = true THEN 1 END) as leads_from_sequence,
  AVG(cr.engagement_score) as avg_engagement_score
FROM email_sequences es
LEFT JOIN campaign_recipients cr ON es.id = cr.sequence_id
GROUP BY es.id, es.name, es.campaign_id, es.email_count;
```

---

## 🚀 Migration Scripts

### **Migration Script Example**

```sql
-- Migration: Create campaign management tables
-- Version: 001_create_campaign_tables.sql

-- Enable UUID extension if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create campaigns table
CREATE TABLE campaigns (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  -- ... rest of campaigns table
);

-- Create email_sequences table
CREATE TABLE email_sequences (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id VARCHAR(36) NOT NULL,
  -- ... rest of email_sequences table
);

-- Add foreign key constraints
ALTER TABLE email_sequences
ADD CONSTRAINT fk_email_sequences_campaign
FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE;

-- Create indexes
CREATE INDEX idx_campaigns_user_status ON campaigns(user_id, status);
CREATE INDEX idx_sequences_campaign ON email_sequences(campaign_id);

-- Insert default data
INSERT INTO campaign_templates (name, type, template_data) VALUES
('SaaS Demo Sequence', 'email', '{"email_count": 5, "delays": [0,3,7,14,30]}'),
('Product Launch', 'email', '{"email_count": 3, "delays": [0,1,7]}');
```

**Next:** Complete database architectuur document met alle systemen gecombineerd.