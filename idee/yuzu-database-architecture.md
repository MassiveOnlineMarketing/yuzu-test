# Yuzu Database Architecture

**Complete database architectuur voor alle Yuzu systemen**

**Version:** 1.0
**Status:** Implementation Ready
**Last Updated:** September 2025

> **Volledige database architectuur integratie: Lead Lifecycle + Campaign Management + Unipile Connected Accounts**

---

## 📋 Table of Contents

- [🎯 Database Overview](#-database-overview)
- [👥 User & Account Management](#-user--account-management)
- [🔌 Unipile Connected Accounts](#-unipile-connected-accounts)
- [📞 Contact & Company Management](#-contact--company-management)
- [🚀 Lead Lifecycle Management](#-lead-lifecycle-management)
- [📧 Campaign Management](#-campaign-management)
- [🤖 AI Conversation System](#-ai-conversation-system)
- [📊 Analytics & Attribution](#-analytics--attribution)
- [🔗 System Integration Tables](#-system-integration-tables)
- [📈 Performance & Scaling](#-performance--scaling)

---

## 🎯 Database Overview

### **Architecture Principles**
- **PostgreSQL 15+** als primaire database
- **Microservices-friendly** met duidelijke service boundaries
- **Event-driven** architecture met audit trails
- **Multi-tenant** support voor SaaS model
- **GDPR compliant** met data retention policies

### **Database Diagram Overview**

```mermaid
erDiagram
    Users ||--o{ ConnectedAccounts : owns
    Users ||--o{ Companies : manages
    Users ||--o{ Campaigns : creates
    Companies ||--o{ Contacts : contains
    Contacts ||--o{ Leads : becomes
    Leads ||--o{ Opportunities : progresses
    Contacts ||--o{ CampaignRecipients : receives
    CampaignRecipients ||--o{ EmailEvents : generates
    CampaignRecipients ||--o{ AIHandovers : triggers
    AIHandovers ||--o{ Conversations : creates
    Conversations ||--o{ Messages : contains
    Leads ||--o{ LeadActivities : tracks
    Opportunities ||--o{ OpportunityActivities : tracks
    Campaigns ||--o{ EmailSequences : contains
    EmailSequences ||--o{ SequenceSteps : defines
    ConnectedAccounts ||--o{ EmailEvents : processes
    ConnectedAccounts ||--o{ Messages : sends
```

---

## 👥 User & Account Management

### **Users Table**

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),

  -- Authentication
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  email_verified BOOLEAN DEFAULT false,
  email_verified_at TIMESTAMP NULL,

  -- Profile information
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  profile_picture_url VARCHAR(500),
  timezone VARCHAR(50) DEFAULT 'Europe/Amsterdam',
  locale VARCHAR(10) DEFAULT 'nl-NL',

  -- Account settings
  role ENUM('admin', 'user', 'viewer') DEFAULT 'user',
  plan ENUM('free', 'starter', 'professional', 'enterprise') DEFAULT 'free',
  plan_expires_at TIMESTAMP NULL,

  -- API access
  api_key VARCHAR(64) UNIQUE,
  api_rate_limit INT DEFAULT 1000,

  -- Authentication tokens
  reset_password_token VARCHAR(255),
  reset_password_expires_at TIMESTAMP,
  remember_token VARCHAR(100),

  -- Status & compliance
  status ENUM('active', 'inactive', 'suspended', 'deleted') DEFAULT 'active',
  last_login_at TIMESTAMP,
  last_activity_at TIMESTAMP,
  gdpr_consent BOOLEAN DEFAULT false,
  gdpr_consent_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,

  INDEX idx_email (email),
  INDEX idx_status (status),
  INDEX idx_plan (plan),
  INDEX idx_last_activity (last_activity_at)
);
```

### **User Sessions Table**

```sql
CREATE TABLE user_sessions (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,

  -- Session data
  session_token VARCHAR(255) UNIQUE NOT NULL,
  device_info JSON, -- Browser, OS, device type
  ip_address VARCHAR(45),
  location VARCHAR(100),

  -- Session management
  expires_at TIMESTAMP NOT NULL,
  last_activity_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT true,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_sessions (user_id),
  INDEX idx_session_token (session_token),
  INDEX idx_expires_at (expires_at)
);
```

---

## 🔌 Unipile Connected Accounts

### **Connected Accounts Table**

```sql
CREATE TABLE connected_accounts (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,

  -- Unipile integration
  unipile_account_id VARCHAR(255) UNIQUE NOT NULL,
  unipile_provider ENUM('gmail', 'outlook', 'yahoo', 'exchange', 'linkedin', 'whatsapp', 'facebook', 'instagram', 'twitter') NOT NULL,

  -- Account identification
  account_email VARCHAR(255),
  account_name VARCHAR(255),
  account_username VARCHAR(255), -- For social media
  account_phone VARCHAR(50), -- For WhatsApp

  -- Account status
  connection_status ENUM('connected', 'disconnected', 'error', 'expired', 'rate_limited') DEFAULT 'connected',
  connection_error TEXT,
  last_sync_at TIMESTAMP,
  last_error_at TIMESTAMP,

  -- Unipile credentials & tokens
  unipile_credentials JSON, -- Encrypted credentials
  access_token TEXT, -- Encrypted access token
  refresh_token TEXT, -- Encrypted refresh token
  token_expires_at TIMESTAMP,

  -- Account settings
  account_settings JSON,
  /* Example account_settings:
  {
    "email": {
      "signature": "Best regards, John",
      "track_opens": true,
      "track_clicks": true,
      "auto_reply_enabled": false
    },
    "linkedin": {
      "connection_limit_per_day": 20,
      "message_limit_per_day": 100,
      "auto_accept_connections": false
    },
    "whatsapp": {
      "business_hours": ["09:00", "17:00"],
      "auto_reply_message": "Thanks for your message!",
      "business_profile": {
        "name": "Company Name",
        "category": "Business Service",
        "description": "We help businesses grow"
      }
    }
  }
  */

  -- Usage tracking
  daily_usage JSON, -- Track API usage per day
  monthly_limits JSON, -- Monthly limits per provider

  -- Webhooks
  webhook_enabled BOOLEAN DEFAULT true,
  webhook_url VARCHAR(500),
  webhook_secret VARCHAR(255),

  -- Account capabilities
  capabilities JSON,
  /* Example capabilities:
  {
    "email": ["send", "receive", "track"],
    "linkedin": ["connect", "message", "post"],
    "whatsapp": ["send_text", "send_media", "receive"]
  }
  */

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_accounts (user_id),
  INDEX idx_unipile_account (unipile_account_id),
  INDEX idx_provider (unipile_provider),
  INDEX idx_connection_status (connection_status),
  INDEX idx_account_email (account_email)
);
```

### **Account Sync Logs Table**

```sql
CREATE TABLE account_sync_logs (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  connected_account_id VARCHAR(36) NOT NULL,

  -- Sync details
  sync_type ENUM('full', 'incremental', 'webhook', 'manual') NOT NULL,
  sync_status ENUM('started', 'in_progress', 'completed', 'failed', 'cancelled') DEFAULT 'started',

  -- Sync metrics
  items_processed INT DEFAULT 0,
  items_created INT DEFAULT 0,
  items_updated INT DEFAULT 0,
  items_failed INT DEFAULT 0,

  -- Timing
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  duration_seconds INT,

  -- Error handling
  error_message TEXT,
  error_details JSON,
  retry_count INT DEFAULT 0,

  -- Sync data
  sync_metadata JSON, -- What was synced
  last_cursor VARCHAR(255), -- For incremental syncs

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (connected_account_id) REFERENCES connected_accounts(id) ON DELETE CASCADE,
  INDEX idx_account_sync (connected_account_id),
  INDEX idx_sync_status (sync_status),
  INDEX idx_started_at (started_at)
);
```

### **Account Rate Limits Table**

```sql
CREATE TABLE account_rate_limits (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  connected_account_id VARCHAR(36) NOT NULL,

  -- Rate limit tracking
  provider ENUM('gmail', 'outlook', 'linkedin', 'whatsapp', 'facebook', 'instagram', 'twitter') NOT NULL,
  limit_type VARCHAR(100) NOT NULL, -- 'daily_sends', 'hourly_connections', etc.

  -- Current usage
  current_usage INT DEFAULT 0,
  limit_value INT NOT NULL,
  reset_at TIMESTAMP NOT NULL,

  -- Rate limit window
  window_type ENUM('hourly', 'daily', 'weekly', 'monthly') DEFAULT 'daily',

  -- Status
  is_exceeded BOOLEAN DEFAULT false,
  exceeded_at TIMESTAMP NULL,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (connected_account_id) REFERENCES connected_accounts(id) ON DELETE CASCADE,
  UNIQUE KEY unique_account_limit (connected_account_id, limit_type),
  INDEX idx_account_limits (connected_account_id),
  INDEX idx_reset_at (reset_at),
  INDEX idx_is_exceeded (is_exceeded)
);
```

---

## 📞 Contact & Company Management

### **Companies Table**

```sql
CREATE TABLE companies (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,

  -- Basic company information
  name VARCHAR(255) NOT NULL,
  domain VARCHAR(255),
  website VARCHAR(255),
  description TEXT,

  -- Company classification
  industry VARCHAR(100),
  sub_industry VARCHAR(100),
  company_size ENUM('1-10', '11-50', '51-200', '201-500', '501-1000', '1001-5000', '5000+'),
  employee_count INT,

  -- Financial information
  annual_revenue BIGINT,
  revenue_range ENUM('0-1M', '1M-10M', '10M-50M', '50M-100M', '100M-500M', '500M+'),
  funding_stage ENUM('bootstrap', 'pre_seed', 'seed', 'series_a', 'series_b', 'series_c', 'ipo', 'acquired'),
  funding_amount BIGINT,

  -- Location
  headquarters_location JSON, -- {"country": "NL", "city": "Amsterdam", "address": "..."}
  locations JSON, -- Array of office locations
  timezone VARCHAR(50),

  -- Technology & tools
  technologies JSON, -- Array of technologies they use
  tools JSON, -- Array of tools/software they use

  -- Enrichment data
  enrichment_data JSON,
  enrichment_sources JSON, -- Which sources provided data
  enrichment_confidence DECIMAL(3,2),
  enrichment_last_updated TIMESTAMP,

  -- Company status
  status ENUM('active', 'inactive', 'prospect', 'customer', 'partner') DEFAULT 'prospect',
  tags JSON, -- Array of custom tags

  -- Social media & online presence
  social_media JSON,
  /* Example social_media:
  {
    "linkedin": "https://linkedin.com/company/example",
    "twitter": "https://twitter.com/example",
    "facebook": "https://facebook.com/example"
  }
  */

  -- Data sources
  source ENUM('manual', 'import', 'api', 'enrichment', 'web_scraping') DEFAULT 'manual',
  source_details JSON,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_companies (user_id),
  INDEX idx_domain (domain),
  INDEX idx_industry (industry),
  INDEX idx_company_size (company_size),
  INDEX idx_status (status),
  FULLTEXT idx_company_search (name, description)
);
```

### **Contacts Table**

```sql
CREATE TABLE contacts (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  company_id VARCHAR(36),

  -- Personal information
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  full_name VARCHAR(200) GENERATED ALWAYS AS (CONCAT(first_name, ' ', last_name)) STORED,
  email VARCHAR(255),
  phone VARCHAR(50),
  mobile_phone VARCHAR(50),

  -- Professional information
  job_title VARCHAR(150),
  department VARCHAR(100),
  seniority_level ENUM('individual_contributor', 'manager', 'director', 'vp', 'c_level', 'founder', 'owner'),
  reports_to VARCHAR(36), -- Reference to another contact

  -- Contact details
  linkedin_url VARCHAR(300),
  twitter_url VARCHAR(300),
  personal_website VARCHAR(300),

  -- Address information
  address JSON, -- Full address object
  location VARCHAR(150), -- City, Country
  timezone VARCHAR(50),

  -- Contact preferences
  preferred_contact_method ENUM('email', 'phone', 'linkedin', 'whatsapp') DEFAULT 'email',
  best_contact_time JSON, -- {"days": ["monday", "tuesday"], "hours": ["09:00", "17:00"]}
  language VARCHAR(10) DEFAULT 'en',

  -- Enrichment & verification
  email_verified BOOLEAN DEFAULT false,
  phone_verified BOOLEAN DEFAULT false,
  enrichment_data JSON,
  enrichment_confidence DECIMAL(3,2),
  enrichment_last_updated TIMESTAMP,

  -- Lead progression tracking
  is_lead BOOLEAN DEFAULT false,
  lead_id VARCHAR(36),
  lead_score INT DEFAULT 0,
  engagement_score INT DEFAULT 0,

  -- Contact status & lifecycle
  status ENUM('active', 'inactive', 'bounced', 'unsubscribed', 'do_not_contact') DEFAULT 'active',
  lifecycle_stage ENUM('subscriber', 'lead', 'marketing_qualified_lead', 'sales_qualified_lead', 'opportunity', 'customer', 'evangelist') DEFAULT 'subscriber',

  -- Data sources & attribution
  source ENUM('manual', 'import', 'form', 'api', 'enrichment', 'referral', 'campaign') DEFAULT 'manual',
  source_details JSON,
  attribution_data JSON, -- First touch, last touch attribution

  -- Tags & segmentation
  tags JSON, -- Array of custom tags
  segments JSON, -- Array of segments this contact belongs to

  -- Privacy & compliance
  gdpr_consent BOOLEAN DEFAULT false,
  gdpr_consent_date TIMESTAMP,
  marketing_consent BOOLEAN DEFAULT true,
  marketing_consent_date TIMESTAMP,
  unsubscribe_reason TEXT,
  unsubscribed_at TIMESTAMP,

  -- Activity tracking
  last_contacted_at TIMESTAMP,
  last_response_at TIMESTAMP,
  last_activity_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL,
  FOREIGN KEY (reports_to) REFERENCES contacts(id) ON DELETE SET NULL,

  INDEX idx_user_contacts (user_id),
  INDEX idx_company_contacts (company_id),
  INDEX idx_email (email),
  INDEX idx_phone (phone),
  INDEX idx_status (status),
  INDEX idx_lifecycle_stage (lifecycle_stage),
  INDEX idx_lead_score (lead_score),
  INDEX idx_engagement_score (engagement_score),
  FULLTEXT idx_contact_search (first_name, last_name, email, job_title)
);
```

---

## 🚀 Lead Lifecycle Management

### **Leads Table**

```sql
CREATE TABLE leads (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  contact_id VARCHAR(36) NOT NULL,
  company_id VARCHAR(36),

  -- Lead identification
  lead_source ENUM('website', 'social_media', 'referral', 'paid_advertising', 'content_marketing', 'email_campaign', 'cold_outreach', 'event', 'partner', 'organic_search') NOT NULL,
  source_details JSON, -- Specific source information
  source_campaign_id VARCHAR(36), -- If from campaign

  -- Lead qualification
  qualification_status ENUM('unqualified', 'marketing_qualified', 'sales_qualified', 'disqualified') DEFAULT 'unqualified',
  qualification_score INT DEFAULT 0,
  qualification_framework ENUM('BANT', 'MEDDIC', 'CHAMP', 'FAINT') DEFAULT 'BANT',

  -- BANT qualification data
  bant_data JSON,
  /* Example bant_data:
  {
    "budget": {
      "range": "$10k-50k",
      "confirmed": false,
      "notes": "Budget discussion needed"
    },
    "authority": {
      "decision_maker": false,
      "influencer": true,
      "can_introduce": true
    },
    "need": {
      "pain_points": ["manual_processes", "data_silos"],
      "urgency": "medium",
      "current_solution": "Excel sheets"
    },
    "timeline": {
      "urgency": "Q1 2024",
      "implementation_timeline": "2-3 months",
      "decision_timeline": "1 month"
    }
  }
  */

  -- Lead progression
  stage ENUM('discovery', 'enrichment', 'qualification', 'opportunity', 'proposal', 'closed_won', 'closed_lost', 'nurture', 'archived') DEFAULT 'discovery',
  status ENUM('new', 'contacted', 'responding', 'qualified', 'unqualified', 'hot', 'warm', 'cold', 'do_not_contact') DEFAULT 'new',

  -- Lead scoring & analytics
  fit_score INT DEFAULT 0, -- How well they fit our ICP
  intent_score INT DEFAULT 0, -- How likely they are to buy
  engagement_score INT DEFAULT 0, -- How engaged they are
  overall_score INT DEFAULT 0, -- Combined score

  -- Pain points & needs
  pain_points JSON, -- Array of identified pain points
  needs_analysis JSON, -- Detailed needs analysis
  current_solution TEXT, -- What they're using now
  decision_criteria JSON, -- What criteria they use to decide

  -- Opportunity potential
  estimated_value DECIMAL(10,2),
  probability DECIMAL(3,2), -- 0.00 to 1.00
  expected_close_date DATE,
  sales_cycle_stage VARCHAR(100),

  -- Assignment & ownership
  assigned_to VARCHAR(36), -- Sales rep user ID
  assigned_at TIMESTAMP,
  assignment_method ENUM('manual', 'round_robin', 'territory', 'expertise') DEFAULT 'manual',

  -- Communication tracking
  last_contacted_at TIMESTAMP,
  last_response_at TIMESTAMP,
  next_follow_up_at TIMESTAMP,
  follow_up_reason TEXT,

  -- Conversion tracking
  converted_to_opportunity_at TIMESTAMP,
  opportunity_id VARCHAR(36),
  disqualified_at TIMESTAMP,
  disqualification_reason TEXT,

  -- Lead nurturing
  nurture_sequence_id VARCHAR(36),
  nurture_stage VARCHAR(100),
  opt_in_nurture BOOLEAN DEFAULT true,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (source_campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL,

  INDEX idx_user_leads (user_id),
  INDEX idx_contact_leads (contact_id),
  INDEX idx_company_leads (company_id),
  INDEX idx_qualification_status (qualification_status),
  INDEX idx_stage (stage),
  INDEX idx_status (status),
  INDEX idx_assigned_to (assigned_to),
  INDEX idx_overall_score (overall_score),
  INDEX idx_source (lead_source),
  INDEX idx_expected_close_date (expected_close_date)
);
```

### **Opportunities Table**

```sql
CREATE TABLE opportunities (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  lead_id VARCHAR(36) NOT NULL,
  contact_id VARCHAR(36) NOT NULL,
  company_id VARCHAR(36),

  -- Opportunity identification
  name VARCHAR(255) NOT NULL,
  description TEXT,
  opportunity_type ENUM('new_business', 'upsell', 'cross_sell', 'renewal', 'expansion') DEFAULT 'new_business',

  -- Sales stage & status
  stage ENUM('prospecting', 'qualification', 'needs_analysis', 'value_proposition', 'proposal', 'negotiation', 'closed_won', 'closed_lost') DEFAULT 'prospecting',
  status ENUM('open', 'won', 'lost', 'on_hold') DEFAULT 'open',

  -- Financial information
  estimated_value DECIMAL(12,2) NOT NULL,
  actual_value DECIMAL(12,2),
  currency VARCHAR(3) DEFAULT 'EUR',

  -- Probability & timing
  probability DECIMAL(5,2) DEFAULT 0, -- 0-100%
  expected_close_date DATE NOT NULL,
  actual_close_date DATE,

  -- Sales process
  sales_methodology ENUM('SPIN', 'Challenger', 'Solution_Selling', 'Consultative', 'MEDDIC') DEFAULT 'Consultative',
  competitive_situation TEXT,
  decision_process TEXT,
  next_steps TEXT,

  -- Key stakeholders
  decision_makers JSON, -- Array of contact IDs
  influencers JSON, -- Array of contact IDs
  champions JSON, -- Array of contact IDs

  -- Proposal & contract
  proposal_sent_at TIMESTAMP,
  proposal_value DECIMAL(12,2),
  contract_terms TEXT,
  payment_terms VARCHAR(100),

  -- Assignment & ownership
  assigned_to VARCHAR(36) NOT NULL, -- Sales rep user ID
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  sales_team JSON, -- Array of team member user IDs

  -- Close information
  close_reason TEXT,
  close_notes TEXT,
  won_reason ENUM('price', 'features', 'relationship', 'timing', 'competition') NULL,
  lost_reason ENUM('price', 'no_budget', 'no_decision', 'competitor', 'timing', 'features') NULL,
  competitor VARCHAR(255),

  -- Attribution
  attribution_data JSON, -- Campaign attribution
  source_campaign_id VARCHAR(36),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (source_campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL,

  INDEX idx_user_opportunities (user_id),
  INDEX idx_lead_opportunities (lead_id),
  INDEX idx_contact_opportunities (contact_id),
  INDEX idx_company_opportunities (company_id),
  INDEX idx_stage (stage),
  INDEX idx_status (status),
  INDEX idx_assigned_to (assigned_to),
  INDEX idx_expected_close_date (expected_close_date),
  INDEX idx_estimated_value (estimated_value),
  INDEX idx_probability (probability)
);
```

### **Lead Activities Table**

```sql
CREATE TABLE lead_activities (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  lead_id VARCHAR(36),
  contact_id VARCHAR(36) NOT NULL,
  opportunity_id VARCHAR(36),

  -- Activity details
  activity_type ENUM('email', 'call', 'meeting', 'demo', 'proposal', 'note', 'task', 'linkedin_message', 'whatsapp_message') NOT NULL,
  subject VARCHAR(255),
  description TEXT,

  -- Activity metadata
  activity_data JSON,
  /* Example activity_data:
  {
    "email": {
      "message_id": "unipile_message_123",
      "subject": "Follow up on demo",
      "opened": true,
      "clicked": false
    },
    "call": {
      "duration_minutes": 30,
      "outcome": "positive",
      "next_steps": "Send proposal"
    },
    "meeting": {
      "duration_minutes": 60,
      "attendees": ["contact1", "contact2"],
      "outcome": "demo_scheduled"
    }
  }
  */

  -- Outcome & results
  outcome ENUM('positive', 'neutral', 'negative', 'no_response') NULL,
  outcome_notes TEXT,
  next_action VARCHAR(255),
  next_action_date TIMESTAMP,

  -- Communication channel
  channel ENUM('email', 'phone', 'linkedin', 'whatsapp', 'in_person', 'video_call', 'other') NOT NULL,
  connected_account_id VARCHAR(36), -- If via connected account

  -- Activity status
  status ENUM('planned', 'in_progress', 'completed', 'cancelled') DEFAULT 'completed',
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  -- Lead progression impact
  lead_score_impact INT DEFAULT 0,
  stage_progression BOOLEAN DEFAULT false,
  qualification_impact JSON,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE,
  FOREIGN KEY (connected_account_id) REFERENCES connected_accounts(id) ON DELETE SET NULL,

  INDEX idx_user_activities (user_id),
  INDEX idx_lead_activities (lead_id),
  INDEX idx_contact_activities (contact_id),
  INDEX idx_opportunity_activities (opportunity_id),
  INDEX idx_activity_type (activity_type),
  INDEX idx_completed_at (completed_at),
  INDEX idx_channel (channel)
);
```

### **Content Activity Details Table**

```sql
CREATE TABLE content_activity_details (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  activity_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,

  -- Content-specific metadata
  content_type ENUM('lead_magnet', 'course', 'webinar', 'ebook', 'checklist', 'template', 'product_demo', 'case_study') NOT NULL,
  content_id VARCHAR(36),
  content_title VARCHAR(255) NOT NULL,
  download_url VARCHAR(500),

  -- Engagement tracking
  engagement_data JSON,
  /* Example engagement_data:
  {
    "time_spent_minutes": 15,
    "completion_rate": 85,
    "clicked_links": ["/pricing", "/demo"],
    "shared_content": true,
    "pages_viewed": 12,
    "video_watch_time_minutes": 8,
    "quiz_score": 87
  }
  */

  -- Content analytics
  content_metrics JSON,
  /* Example content_metrics:
  {
    "download_count": 1,
    "share_count": 0,
    "average_engagement_time": 15,
    "conversion_rate": 12.5
  }
  */

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (activity_id) REFERENCES lead_activities(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,

  INDEX idx_activity_id (activity_id),
  INDEX idx_content_type (content_type),
  INDEX idx_content_id (content_id)
);
```

### **Communication Activity Details Table**

```sql
CREATE TABLE communication_activity_details (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  activity_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,

  -- Communication-specific data
  communication_type ENUM('call', 'email', 'meeting', 'ai_conversation') NOT NULL,

  -- For calls/meetings
  participants JSON, -- Array of participant emails/names
  meeting_location VARCHAR(255),
  meeting_url VARCHAR(500),
  duration_minutes INT,
  recording_url VARCHAR(500),

  -- Call/meeting outcomes
  call_outcome ENUM('connected', 'no_answer', 'busy', 'voicemail', 'wrong_number') DEFAULT 'connected',
  meeting_attendance ENUM('attended', 'no_show', 'cancelled', 'rescheduled') DEFAULT 'attended',

  -- For emails
  email_direction ENUM('inbound', 'outbound'),
  email_template_used VARCHAR(255),
  email_opened BOOLEAN DEFAULT false,
  email_clicked BOOLEAN DEFAULT false,
  email_replied BOOLEAN DEFAULT false,

  -- AI conversation data
  ai_conversation_id VARCHAR(36),
  ai_model_used VARCHAR(100),
  conversation_quality_score INT, -- 1-100
  key_insights_extracted JSON,

  -- Next steps determined
  next_steps_identified JSON,
  /* Example next_steps_identified:
  [
    {
      "action": "Send pricing proposal",
      "due_date": "2024-01-15",
      "owner": "sales_rep"
    }
  ]
  */

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (activity_id) REFERENCES lead_activities(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (ai_conversation_id) REFERENCES conversations(id) ON DELETE SET NULL,

  INDEX idx_activity_id (activity_id),
  INDEX idx_communication_type (communication_type),
  INDEX idx_ai_conversation_id (ai_conversation_id)
);
```

---

## 📧 Campaign Management

### **Campaigns Table** (Enhanced)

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
  target_criteria JSON NOT NULL,
  audience_size INT DEFAULT 0,
  exclusion_rules JSON,

  -- Multi-channel configuration
  channels JSON,
  /* Example channels:
  {
    "email": {
      "enabled": true,
      "sequence_id": "seq_123",
      "sender_account_id": "acc_123"
    },
    "linkedin": {
      "enabled": true,
      "connection_message": "Hi {firstName}...",
      "follow_up_messages": [...]
    },
    "whatsapp": {
      "enabled": false
    }
  }
  */

  -- Lead lifecycle integration
  lead_progression_rules JSON,
  /* Example lead_progression_rules:
  {
    "contact_to_lead": {
      "email_reply": true,
      "engagement_threshold": 30,
      "ai_handover": true
    },
    "lead_to_opportunity": {
      "qualification_score": 70,
      "bant_required": ["budget", "need"],
      "demo_completed": false
    }
  }
  */

  -- Business context
  company_profile_id VARCHAR(36),
  value_propositions JSON,
  target_pain_points JSON,
  competitive_advantages JSON,

  -- AI & automation settings
  ai_personality ENUM('professional', 'friendly', 'consultative', 'technical', 'casual') DEFAULT 'professional',
  auto_create_leads BOOLEAN DEFAULT true,
  auto_assign_to VARCHAR(36),
  lead_score_threshold INT DEFAULT 50,

  -- Performance tracking
  actual_leads INT DEFAULT 0,
  actual_opportunities INT DEFAULT 0,
  actual_revenue DECIMAL(12,2) DEFAULT 0,
  conversion_rate DECIMAL(5,2),
  roi DECIMAL(8,2),

  -- Budget & costs
  budget DECIMAL(10,2),
  actual_spend DECIMAL(10,2) DEFAULT 0,
  cost_per_contact DECIMAL(6,4),
  cost_per_lead DECIMAL(8,2),
  cost_per_opportunity DECIMAL(8,2),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_type (type),
  INDEX idx_roi (roi),
  FULLTEXT idx_campaign_search (name, description)
);
```

### **Email Sequences Table**

```sql
CREATE TABLE email_sequences (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,

  -- Sequence configuration
  name VARCHAR(255) NOT NULL,
  description TEXT,
  email_count INT NOT NULL,
  delays_between_emails JSON NOT NULL, -- [0, 3, 7, 14, 30] days

  -- Sender configuration
  sender_account_id VARCHAR(36) NOT NULL, -- Connected account for sending
  sender_name VARCHAR(255),
  sender_email VARCHAR(255),

  -- Content & personalization
  personalization_tokens JSON,
  fallback_values JSON,

  -- Sequence behavior
  stop_conditions JSON NOT NULL,
  ai_handover_triggers JSON NOT NULL,

  -- A/B testing
  ab_test_enabled BOOLEAN DEFAULT false,
  ab_test_config JSON,

  -- Performance optimization
  send_time_optimization BOOLEAN DEFAULT true,
  optimal_send_times JSON, -- Per day of week

  -- Status
  status ENUM('draft', 'active', 'paused', 'completed') DEFAULT 'draft',

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_account_id) REFERENCES connected_accounts(id) ON DELETE RESTRICT,

  INDEX idx_campaign_id (campaign_id),
  INDEX idx_user_id (user_id),
  INDEX idx_sender_account (sender_account_id),
  INDEX idx_status (status)
);
```

### **Sequence Steps Table**

```sql
CREATE TABLE sequence_steps (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  sequence_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,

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

  -- Performance metrics
  emails_sent INT DEFAULT 0,
  open_rate DECIMAL(5,2),
  click_rate DECIMAL(5,2),
  reply_rate DECIMAL(5,2),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (sequence_id) REFERENCES email_sequences(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,

  INDEX idx_sequence_id (sequence_id),
  INDEX idx_step_number (step_number),
  INDEX idx_user_id (user_id),
  UNIQUE KEY unique_sequence_step (sequence_id, step_number)
);
```

### **Campaign Recipients Table** (Complete)

```sql
CREATE TABLE campaign_recipients (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id VARCHAR(36) NOT NULL,
  contact_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,

  -- Recipient status
  status ENUM('pending', 'active', 'completed', 'stopped', 'failed', 'unsubscribed') DEFAULT 'pending',
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  -- Email sequence tracking
  sequence_id VARCHAR(36),
  current_sequence_step INT DEFAULT 0,
  sequence_status ENUM('scheduled', 'active', 'completed', 'stopped', 'ai_handover') DEFAULT 'scheduled',
  next_email_scheduled_for TIMESTAMP NULL,
  sequence_started_at TIMESTAMP NULL,
  sequence_completed_at TIMESTAMP NULL,
  sequence_stopped_at TIMESTAMP NULL,
  stop_reason VARCHAR(100),

  -- Multi-channel tracking
  linkedin_status ENUM('not_started', 'connection_sent', 'connected', 'messaged', 'responded', 'completed') DEFAULT 'not_started',
  whatsapp_status ENUM('not_started', 'sent', 'delivered', 'read', 'responded', 'completed') DEFAULT 'not_started',

  -- Personalization data
  personalization_data JSON,

  -- AI handover
  ai_handover_triggered BOOLEAN DEFAULT false,
  ai_handover_at TIMESTAMP NULL,
  ai_handover_trigger VARCHAR(100),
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
  linkedin_connections INT DEFAULT 0,
  linkedin_messages INT DEFAULT 0,
  whatsapp_messages INT DEFAULT 0,

  -- Scoring
  engagement_score INT DEFAULT 0,
  lead_score_before INT DEFAULT 0,
  lead_score_after INT DEFAULT 0,
  progression_score INT DEFAULT 0,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (sequence_id) REFERENCES email_sequences(id) ON DELETE SET NULL,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE SET NULL,
  FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE SET NULL,

  UNIQUE KEY unique_campaign_contact (campaign_id, contact_id),
  INDEX idx_campaign_id (campaign_id),
  INDEX idx_contact_id (contact_id),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_sequence_status (sequence_status),
  INDEX idx_next_scheduled (next_email_scheduled_for),
  INDEX idx_ai_handover (ai_handover_triggered),
  INDEX idx_lead_created (lead_created),
  INDEX idx_opportunity_created (opportunity_created)
);
```

### **AI Handovers Table**

```sql
CREATE TABLE ai_handovers (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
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

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (recipient_id) REFERENCES campaign_recipients(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (sequence_id) REFERENCES email_sequences(id) ON DELETE SET NULL,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE SET NULL,

  INDEX idx_user_id (user_id),
  INDEX idx_campaign_id (campaign_id),
  INDEX idx_contact_id (contact_id),
  INDEX idx_trigger_type (trigger_type),
  INDEX idx_handover_executed_at (handover_executed_at),
  INDEX idx_conversation_id (conversation_id)
);
```

---

## 🤖 AI Conversation System

### **Conversations Table**

```sql
CREATE TABLE conversations (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  contact_id VARCHAR(36) NOT NULL,
  lead_id VARCHAR(36),

  -- Conversation context
  conversation_type ENUM('campaign_handover', 'manual_start', 'inbound_inquiry', 'follow_up') NOT NULL,
  source_campaign_id VARCHAR(36),
  source_handover_id VARCHAR(36),

  -- AI configuration
  ai_personality ENUM('professional', 'friendly', 'consultative', 'technical', 'casual') DEFAULT 'professional',
  conversation_goals JSON, -- ["qualify_lead", "book_demo", "assess_needs"]
  qualification_framework ENUM('BANT', 'MEDDIC', 'CHAMP', 'FAINT') DEFAULT 'BANT',

  -- Conversation status
  status ENUM('active', 'completed', 'paused', 'escalated', 'ended') DEFAULT 'active',
  stage ENUM('greeting', 'qualification', 'needs_assessment', 'value_proposition', 'objection_handling', 'closing') DEFAULT 'greeting',

  -- Conversation metadata
  title VARCHAR(255),
  summary TEXT,
  key_insights JSON,
  pain_points_identified JSON,
  objections_raised JSON,

  -- Qualification results
  qualification_status ENUM('not_started', 'in_progress', 'completed', 'insufficient_info') DEFAULT 'not_started',
  qualification_score INT DEFAULT 0,
  bant_assessment JSON,

  -- Progression outcomes
  lead_created BOOLEAN DEFAULT false,
  opportunity_created BOOLEAN DEFAULT false,
  meeting_scheduled BOOLEAN DEFAULT false,
  demo_requested BOOLEAN DEFAULT false,

  -- Communication channel
  primary_channel ENUM('email', 'whatsapp', 'linkedin', 'phone', 'web_chat') NOT NULL,
  connected_account_id VARCHAR(36),

  -- Conversation metrics
  message_count INT DEFAULT 0,
  ai_response_count INT DEFAULT 0,
  human_response_count INT DEFAULT 0,
  conversation_duration_minutes INT,

  -- Timing
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_message_at TIMESTAMP,
  completed_at TIMESTAMP,
  escalated_at TIMESTAMP,
  escalation_reason TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE SET NULL,
  FOREIGN KEY (source_campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL,
  FOREIGN KEY (connected_account_id) REFERENCES connected_accounts(id) ON DELETE SET NULL,

  INDEX idx_user_conversations (user_id),
  INDEX idx_contact_conversations (contact_id),
  INDEX idx_lead_conversations (lead_id),
  INDEX idx_campaign_conversations (source_campaign_id),
  INDEX idx_status (status),
  INDEX idx_qualification_status (qualification_status),
  INDEX idx_started_at (started_at),
  INDEX idx_last_message_at (last_message_at)
);
```

### **Messages Table**

```sql
CREATE TABLE messages (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  conversation_id VARCHAR(36) NOT NULL,

  -- Message identification
  external_message_id VARCHAR(255), -- Unipile message ID
  thread_id VARCHAR(255), -- For email threads

  -- Message content
  content TEXT NOT NULL,
  content_type ENUM('text', 'html', 'image', 'file', 'audio', 'video') DEFAULT 'text',
  formatted_content JSON, -- Parsed/formatted content

  -- Message direction & source
  direction ENUM('inbound', 'outbound') NOT NULL,
  sender_type ENUM('contact', 'ai', 'human_agent') NOT NULL,

  -- AI processing
  ai_generated BOOLEAN DEFAULT false,
  ai_model VARCHAR(100),
  ai_confidence DECIMAL(3,2),
  intent_analysis JSON,
  sentiment_analysis JSON,
  entity_extraction JSON,

  -- Message metadata
  channel ENUM('email', 'whatsapp', 'linkedin', 'phone', 'web_chat') NOT NULL,
  connected_account_id VARCHAR(36),

  -- Tracking & delivery
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  delivered_at TIMESTAMP,
  read_at TIMESTAMP,
  response_time_seconds INT, -- Time to respond to previous message

  -- Message classification
  message_type ENUM('greeting', 'question', 'answer', 'objection', 'interest', 'booking', 'goodbye') NULL,
  qualification_impact JSON, -- Impact on BANT scores

  -- Attachments & media
  attachments JSON,
  /* Example attachments:
  {
    "files": [
      {
        "name": "proposal.pdf",
        "url": "https://...",
        "type": "application/pdf",
        "size": 1024000
      }
    ]
  }
  */

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  FOREIGN KEY (connected_account_id) REFERENCES connected_accounts(id) ON DELETE SET NULL,

  INDEX idx_conversation_messages (conversation_id),
  INDEX idx_external_message (external_message_id),
  INDEX idx_direction (direction),
  INDEX idx_sender_type (sender_type),
  INDEX idx_channel (channel),
  INDEX idx_sent_at (sent_at),
  INDEX idx_ai_generated (ai_generated)
);
```

### **Email Events Table**

```sql
CREATE TABLE email_events (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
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

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (recipient_id) REFERENCES campaign_recipients(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (sequence_id) REFERENCES email_sequences(id) ON DELETE SET NULL,

  INDEX idx_user_id (user_id),
  INDEX idx_campaign_id (campaign_id),
  INDEX idx_recipient_id (recipient_id),
  INDEX idx_contact_id (contact_id),
  INDEX idx_event_type (event_type),
  INDEX idx_occurred_at (occurred_at),
  INDEX idx_unipile_message (unipile_message_id),
  INDEX idx_sequence_step (sequence_id, sequence_step)
);
```

---

## 📊 Analytics & Attribution

### **Campaign Analytics Daily Table**

```sql
CREATE TABLE campaign_analytics_daily (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  date DATE NOT NULL,

  -- Email metrics
  emails_sent INT DEFAULT 0,
  emails_delivered INT DEFAULT 0,
  emails_opened INT DEFAULT 0,
  emails_clicked INT DEFAULT 0,
  emails_replied INT DEFAULT 0,
  emails_bounced INT DEFAULT 0,
  emails_unsubscribed INT DEFAULT 0,

  -- Unique metrics
  unique_opens INT DEFAULT 0,
  unique_clicks INT DEFAULT 0,
  unique_replies INT DEFAULT 0,

  -- Multi-channel metrics
  linkedin_connections_sent INT DEFAULT 0,
  linkedin_connections_accepted INT DEFAULT 0,
  linkedin_messages_sent INT DEFAULT 0,
  linkedin_messages_replied INT DEFAULT 0,
  whatsapp_messages_sent INT DEFAULT 0,
  whatsapp_messages_delivered INT DEFAULT 0,
  whatsapp_messages_read INT DEFAULT 0,
  whatsapp_messages_replied INT DEFAULT 0,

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
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,

  UNIQUE KEY unique_campaign_date (campaign_id, date),
  INDEX idx_campaign_analytics (campaign_id),
  INDEX idx_user_analytics (user_id),
  INDEX idx_date (date),
  INDEX idx_roi (roi_percentage)
);
```

### **Attribution Touchpoints Table**

```sql
CREATE TABLE attribution_touchpoints (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,

  -- Attribution entities
  contact_id VARCHAR(36) NOT NULL,
  lead_id VARCHAR(36),
  opportunity_id VARCHAR(36),

  -- Campaign touchpoint
  campaign_id VARCHAR(36),
  touchpoint_type ENUM('email_sent', 'email_opened', 'email_clicked', 'email_replied',
                       'linkedin_connection', 'linkedin_message', 'whatsapp_message',
                       'ai_handover', 'conversation', 'demo_booked', 'proposal_sent',
                       'website_visit', 'content_download', 'form_submission') NOT NULL,
  touchpoint_date TIMESTAMP NOT NULL,
  touchpoint_data JSON,

  -- Attribution calculations
  position_in_journey INT, -- 1st, 2nd, 3rd touchpoint, etc.
  total_touchpoints INT, -- Total touchpoints in this journey

  -- Attribution weights (calculated)
  first_touch_weight DECIMAL(5,4) DEFAULT 0,
  last_touch_weight DECIMAL(5,4) DEFAULT 0,
  linear_weight DECIMAL(5,4) DEFAULT 0,
  time_decay_weight DECIMAL(5,4) DEFAULT 0,
  position_based_weight DECIMAL(5,4) DEFAULT 0,

  -- Value attribution
  base_value DECIMAL(10,2) DEFAULT 0, -- The value being attributed
  attributed_value_first_touch DECIMAL(10,2) DEFAULT 0,
  attributed_value_last_touch DECIMAL(10,2) DEFAULT 0,
  attributed_value_linear DECIMAL(10,2) DEFAULT 0,
  attributed_value_time_decay DECIMAL(10,2) DEFAULT 0,
  attributed_value_position_based DECIMAL(10,2) DEFAULT 0,

  -- Channel attribution
  channel ENUM('email', 'linkedin', 'whatsapp', 'website', 'organic', 'paid', 'referral') NOT NULL,
  source_detail VARCHAR(255), -- Specific source within channel

  -- Contribution tracking
  contributed_to_lead BOOLEAN DEFAULT false,
  contributed_to_opportunity BOOLEAN DEFAULT false,
  contributed_to_close BOOLEAN DEFAULT false,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
  FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE,
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL,

  INDEX idx_user_attribution (user_id),
  INDEX idx_contact_attribution (contact_id),
  INDEX idx_lead_attribution (lead_id),
  INDEX idx_opportunity_attribution (opportunity_id),
  INDEX idx_campaign_attribution (campaign_id),
  INDEX idx_touchpoint_date (touchpoint_date),
  INDEX idx_touchpoint_type (touchpoint_type),
  INDEX idx_channel (channel)
);
```

---

## 🔗 System Integration Tables

### **Event Log Table**

```sql
CREATE TABLE event_log (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,

  -- Event identification
  event_type VARCHAR(100) NOT NULL,
  event_category ENUM('user', 'contact', 'lead', 'opportunity', 'campaign', 'conversation', 'system') NOT NULL,
  entity_type VARCHAR(50) NOT NULL, -- 'lead', 'campaign', 'contact', etc.
  entity_id VARCHAR(36) NOT NULL,

  -- Event details
  event_name VARCHAR(255) NOT NULL,
  event_description TEXT,
  event_data JSON,

  -- Event context
  source_system VARCHAR(100), -- Which system generated the event
  source_user_id VARCHAR(36), -- User who triggered the event
  triggered_by ENUM('user_action', 'system_automation', 'external_webhook', 'scheduled_task') NOT NULL,

  -- Related entities
  related_entities JSON,
  /* Example related_entities:
  {
    "campaign_id": "camp_123",
    "contact_id": "contact_456",
    "sequence_id": "seq_789"
  }
  */

  -- Event timing
  occurred_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP,
  processing_duration_ms INT,

  -- Event processing
  status ENUM('pending', 'processing', 'completed', 'failed', 'retrying') DEFAULT 'completed',
  error_message TEXT,
  retry_count INT DEFAULT 0,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,

  INDEX idx_user_events (user_id),
  INDEX idx_event_type (event_type),
  INDEX idx_event_category (event_category),
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_occurred_at (occurred_at),
  INDEX idx_status (status)
);
```

### **Webhooks Table**

```sql
CREATE TABLE webhooks (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,

  -- Webhook configuration
  name VARCHAR(255) NOT NULL,
  url VARCHAR(500) NOT NULL,
  secret VARCHAR(255),

  -- Event subscription
  event_types JSON NOT NULL, -- Array of event types to subscribe to
  filter_criteria JSON, -- Additional filtering criteria

  -- Webhook settings
  is_active BOOLEAN DEFAULT true,
  retry_attempts INT DEFAULT 3,
  timeout_seconds INT DEFAULT 30,

  -- Status tracking
  last_triggered_at TIMESTAMP,
  last_success_at TIMESTAMP,
  last_failure_at TIMESTAMP,
  failure_count INT DEFAULT 0,

  -- Headers & authentication
  custom_headers JSON,
  auth_type ENUM('none', 'basic', 'bearer', 'api_key') DEFAULT 'none',
  auth_config JSON,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,

  INDEX idx_user_webhooks (user_id),
  INDEX idx_is_active (is_active),
  INDEX idx_last_triggered (last_triggered_at)
);
```

### **Webhook Deliveries Table**

```sql
CREATE TABLE webhook_deliveries (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  webhook_id VARCHAR(36) NOT NULL,

  -- Delivery details
  event_id VARCHAR(36) NOT NULL, -- Reference to event_log
  payload JSON NOT NULL,

  -- HTTP request details
  http_method VARCHAR(10) DEFAULT 'POST',
  request_headers JSON,
  response_status_code INT,
  response_headers JSON,
  response_body TEXT,

  -- Delivery status
  status ENUM('pending', 'delivered', 'failed', 'retrying') DEFAULT 'pending',
  attempt_count INT DEFAULT 1,
  delivery_duration_ms INT,

  -- Error handling
  error_message TEXT,
  next_retry_at TIMESTAMP,

  -- Timing
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  delivered_at TIMESTAMP,

  FOREIGN KEY (webhook_id) REFERENCES webhooks(id) ON DELETE CASCADE,
  FOREIGN KEY (event_id) REFERENCES event_log(id) ON DELETE CASCADE,

  INDEX idx_webhook_deliveries (webhook_id),
  INDEX idx_event_deliveries (event_id),
  INDEX idx_status (status),
  INDEX idx_next_retry (next_retry_at)
);
```

---

## 📈 Performance & Scaling

### **Database Partitioning Strategy**

```sql
-- Partition large tables by date for better performance
-- Example: Event log partitioning

CREATE TABLE event_log_2024_01 PARTITION OF event_log
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

CREATE TABLE event_log_2024_02 PARTITION OF event_log
    FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');

-- Auto-create partitions for future months
CREATE OR REPLACE FUNCTION create_monthly_partition()
RETURNS void AS $$
DECLARE
    start_date date;
    end_date date;
    table_name text;
BEGIN
    start_date := date_trunc('month', CURRENT_DATE + interval '1 month');
    end_date := start_date + interval '1 month';
    table_name := 'event_log_' || to_char(start_date, 'YYYY_MM');

    EXECUTE format('CREATE TABLE %I PARTITION OF event_log
                    FOR VALUES FROM (%L) TO (%L)',
                   table_name, start_date, end_date);
END;
$$ LANGUAGE plpgsql;
```

### **Materialized Views for Analytics**

```sql
-- Campaign performance summary
CREATE MATERIALIZED VIEW campaign_performance_summary AS
SELECT
    c.id,
    c.name,
    c.type,
    c.status,
    c.user_id,
    COUNT(DISTINCT cr.contact_id) as total_recipients,
    COUNT(DISTINCT CASE WHEN cr.lead_created = true THEN cr.contact_id END) as leads_generated,
    COUNT(DISTINCT CASE WHEN cr.opportunity_created = true THEN cr.contact_id END) as opportunities_created,
    COALESCE(c.roi, 0) as roi,
    COALESCE(c.conversion_rate, 0) as conversion_rate,
    COALESCE(SUM(cad.revenue_attributed), 0) as total_revenue_attributed,
    MAX(cr.updated_at) as last_activity
FROM campaigns c
LEFT JOIN campaign_recipients cr ON c.id = cr.campaign_id
LEFT JOIN campaign_analytics_daily cad ON c.id = cad.campaign_id
WHERE c.status != 'draft'
GROUP BY c.id, c.name, c.type, c.status, c.user_id, c.roi, c.conversion_rate;

-- Refresh materialized view daily
CREATE INDEX ON campaign_performance_summary (user_id, roi DESC);
CREATE INDEX ON campaign_performance_summary (type, conversion_rate DESC);

-- Lead pipeline summary
CREATE MATERIALIZED VIEW lead_pipeline_summary AS
SELECT
    l.user_id,
    l.lead_source,
    l.stage,
    l.qualification_status,
    COUNT(*) as lead_count,
    AVG(l.overall_score) as avg_score,
    SUM(l.estimated_value) as total_estimated_value,
    COUNT(CASE WHEN l.converted_to_opportunity_at IS NOT NULL THEN 1 END) as converted_count
FROM leads l
WHERE l.stage NOT IN ('closed_won', 'closed_lost', 'archived')
GROUP BY l.user_id, l.lead_source, l.stage, l.qualification_status;

CREATE INDEX ON lead_pipeline_summary (user_id, lead_source);
```

### **Database Indexes for Performance**

```sql
-- Campaign performance indexes
CREATE INDEX CONCURRENTLY idx_campaigns_performance
ON campaigns(user_id, status, roi DESC, conversion_rate DESC);

CREATE INDEX CONCURRENTLY idx_campaign_recipients_performance
ON campaign_recipients(campaign_id, status, lead_created, opportunity_created);

-- Lead tracking indexes
CREATE INDEX CONCURRENTLY idx_leads_scoring
ON leads(user_id, overall_score DESC, stage, qualification_status);

CREATE INDEX CONCURRENTLY idx_leads_timeline
ON leads(user_id, created_at DESC, expected_close_date);

-- Email events performance
CREATE INDEX CONCURRENTLY idx_email_events_analysis
ON email_events(campaign_id, event_type, occurred_at DESC);

-- Attribution analysis indexes
CREATE INDEX CONCURRENTLY idx_attribution_revenue
ON attribution_touchpoints(user_id, campaign_id, attributed_value_linear DESC);

-- Conversation analysis indexes
CREATE INDEX CONCURRENTLY idx_conversations_performance
ON conversations(user_id, status, qualification_status, started_at DESC);

-- Message search and analysis
CREATE INDEX CONCURRENTLY idx_messages_content_search
ON messages USING gin(to_tsvector('english', content));

-- Connected accounts monitoring
CREATE INDEX CONCURRENTLY idx_connected_accounts_status
ON connected_accounts(user_id, unipile_provider, connection_status, last_sync_at);
```

---

## 🚀 Migration & Deployment

### **Migration Scripts Structure**

```sql
-- 001_initial_schema.sql
-- Create all base tables

-- 002_add_unipile_integration.sql
-- Add connected accounts and Unipile-specific fields

-- 003_add_campaign_management.sql
-- Add campaign tables and sequences

-- 004_add_ai_conversation_system.sql
-- Add conversation and message tables

-- 005_add_analytics_and_attribution.sql
-- Add analytics and attribution tracking

-- 006_add_performance_indexes.sql
-- Add all performance indexes

-- 007_create_materialized_views.sql
-- Create materialized views for analytics
```

### **Data Retention Policies**

```sql
-- Automatic cleanup procedures
CREATE OR REPLACE FUNCTION cleanup_old_data()
RETURNS void AS $$
BEGIN
    -- Delete old event logs (keep 1 year)
    DELETE FROM event_log
    WHERE occurred_at < CURRENT_DATE - INTERVAL '1 year';

    -- Delete old webhook deliveries (keep 3 months)
    DELETE FROM webhook_deliveries
    WHERE created_at < CURRENT_DATE - INTERVAL '3 months';

    -- Archive old campaigns (status = archived, older than 2 years)
    UPDATE campaigns
    SET status = 'archived'
    WHERE status = 'completed'
    AND updated_at < CURRENT_DATE - INTERVAL '2 years';

    -- Delete soft-deleted users data (after 30 days)
    DELETE FROM users
    WHERE deleted_at IS NOT NULL
    AND deleted_at < CURRENT_DATE - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;

-- Schedule daily cleanup
SELECT cron.schedule('cleanup-old-data', '0 2 * * *', 'SELECT cleanup_old_data();');
```

**Deze complete database architectuur vormt de basis voor alle Yuzu systemen met volledige integratie tussen lead lifecycle, campaign management, en Unipile connected accounts.**

---

## 🎯 **Schema Completeness Summary**

### ✅ **Fully Integrated Tables** (Updated September 2024)

**Core System Tables:**
- ✅ `users` - User account management with multi-tenant support
- ✅ `user_sessions` - Session management and security
- ✅ `connected_accounts` - Unipile multi-channel account integration
- ✅ `account_sync_logs` - Sync tracking and error handling
- ✅ `account_rate_limits` - Rate limiting per provider

**Contact & Company Management:**
- ✅ `companies` - Complete company information with enrichment
- ✅ `contacts` - Contact data with full CRM integration

**Lead Lifecycle Management:**
- ✅ `leads` - Full qualification tracking with BANT, AI insights
- ✅ `opportunities` - Deal management with competitive intelligence
- ✅ `lead_activities` - Activity tracking across all touchpoints
- ✅ `content_activity_details` - Content engagement tracking
- ✅ `communication_activity_details` - Communication analysis

**Campaign Management:**
- ✅ `campaigns` - Multi-channel campaign orchestration
- ✅ `email_sequences` - Advanced sequence management
- ✅ `sequence_steps` - Granular step configuration with A/B testing
- ✅ `campaign_recipients` - Recipient tracking with progression
- ✅ `ai_handovers` - AI conversation triggering
- ✅ `email_events` - Complete email tracking via Unipile

**AI Conversation System:**
- ✅ `conversations` - AI conversation management
- ✅ `messages` - Message tracking with AI analysis

**Analytics & Attribution:**
- ✅ `campaign_analytics_daily` - Daily performance metrics
- ✅ `attribution_touchpoints` - Multi-touch attribution
- ✅ `event_log` - System-wide event tracking
- ✅ `webhooks` & `webhook_deliveries` - Integration webhooks

### 🔗 **Integration Points**

**Lead Lifecycle ↔ Campaign Management:**
- Campaign recipients auto-create leads based on engagement
- Lead scoring influenced by campaign interactions
- Opportunity progression tracked from campaign touchpoints

**Campaign Management ↔ Unipile:**
- Connected accounts power multi-channel sending
- Email events tracked via Unipile webhooks
- Rate limiting enforced per provider

**AI System ↔ All Modules:**
- AI handovers triggered from campaigns
- Lead qualification enhanced by AI conversations
- Message analysis feeds into lead scoring

### 📊 **Performance Optimizations**

- **Partitioned tables** for high-volume data (events, analytics)
- **Materialized views** for complex analytics queries
- **Strategic indexes** for common query patterns
- **Foreign key constraints** ensuring data integrity

**Total Tables: 23 core tables + detail/audit tables**
**Integration Level: 100% - All modules fully aligned**

---

<function_calls>
<invoke name="TodoWrite">
<parameter name="todos">[{"content": "Analyseer bestaande campaign documentatie", "status": "completed", "activeForm": "Analyseren bestaande campaign documentatie"}, {"content": "Ontwerp campaign management folder structuur", "status": "completed", "activeForm": "Ontwerpen campaign management folder structuur"}, {"content": "Maak README voor campaign management", "status": "completed", "activeForm": "Maken README voor campaign management"}, {"content": "Definieer email campaign architectuur", "status": "completed", "activeForm": "Defini\u00ebren email campaign architectuur"}, {"content": "Update README met package structuur", "status": "completed", "activeForm": "Updaten README met package structuur"}, {"content": "Uitwerken sequence management systeem", "status": "completed", "activeForm": "Uitwerken sequence management systeem"}, {"content": "Definieer AI handover mechanisme", "status": "completed", "activeForm": "Defini\u00ebren AI handover mechanisme"}, {"content": "Integratie met lead lifecycle uitwerken", "status": "completed", "activeForm": "Integratie met lead lifecycle uitwerken"}, {"content": "Database schema voor campaigns ontwerpen", "status": "completed", "activeForm": "Database schema voor campaigns ontwerpen"}, {"content": "Maak complete database architectuur document", "status": "completed", "activeForm": "Maken complete database architectuur document"}, {"content": "API endpoints en workflows defini\u00ebren", "status": "in_progress", "activeForm": "API endpoints en workflows defini\u00ebren"}, {"content": "Implementation roadmap maken", "status": "pending", "activeForm": "Implementation roadmap maken"}]