# API Specifications & Workflows

**Complete API design voor campaign management systeem**

**Version:** 1.0
**Focus:** RESTful API met event-driven workflows
**Integration:** Unipile + Lead lifecycle + Real-time updates

---

## 🎯 API Design Philosophy

### **Design Principles & Reasoning**

**1. RESTful Design met Resource-Based URLs**
```
GET    /api/campaigns              # List campaigns
POST   /api/campaigns              # Create campaign
GET    /api/campaigns/{id}         # Get specific campaign
PUT    /api/campaigns/{id}         # Update campaign
DELETE /api/campaigns/{id}         # Delete campaign
```

**Waarom deze keuze:**
- **Intuïtief**: Developers snappen direct wat elk endpoint doet
- **Standaard HTTP verbs**: GET voor lezen, POST voor creëren, PUT voor updaten
- **Nested resources**: `/campaigns/{id}/recipients` voor gerelateerde data
- **Consistent**: Dezelfde patronen door hele API heen

**2. Event-Driven Architecture**
```typescript
// Elke actie triggert events voor loosely coupled services
POST /api/campaigns/{id}/launch
→ Campaign.Launched event
→ Sequence.Started event
→ Recipients.Added event
```

**Waarom event-driven:**
- **Scalability**: Services kunnen onafhankelijk schalen
- **Reliability**: Events kunnen worden geretried als services down zijn
- **Auditability**: Volledige audit trail van alle acties
- **Integration**: Makkelijk om nieuwe services toe te voegen

**3. Asynchronous Operations voor Long-Running Tasks**
```typescript
POST /api/campaigns/{id}/launch
→ Returns: { "status": "processing", "job_id": "job_123" }

GET /api/jobs/{job_id}
→ Returns: { "status": "completed", "result": {...} }
```

**Waarom async:**
- **User experience**: UI blijft responsive tijdens lange operaties
- **Resource management**: Server resources worden efficiënt gebruikt
- **Error handling**: Betere error recovery voor complexe operaties
- **Monitoring**: Duidelijk inzicht in job status en performance

---

## 📧 Campaign Management API

### **Campaign CRUD Operations**

#### **Create Campaign**

```typescript
POST /api/campaigns
Content-Type: application/json
Authorization: Bearer {token}

{
  "name": "Q4 SaaS Outreach",
  "description": "Target enterprise SaaS companies for our new feature",
  "type": "email",
  "primary_objective": "lead_generation",

  // Target criteria - we maken dit expliciet en uitgebreid
  "target_criteria": {
    "industries": ["software", "technology", "saas"],
    "company_size": ["51-200", "201-500"],
    "job_titles": ["CTO", "VP Engineering", "Director of Engineering"],
    "locations": ["Netherlands", "Germany", "United Kingdom"],
    "exclude_existing_customers": true,
    "exclude_recent_contacts": 30 // days
  },

  // Email sequence configuration
  "email_sequence": {
    "sender_account_id": "unipile_acc_123",
    "sequence_template_id": "template_saas_demo",
    "personalization_level": "high",
    "business_hours_only": true,
    "optimal_send_times": true
  },

  // Campaign goals & KPIs
  "target_kpis": {
    "leads": 50,
    "opportunities": 10,
    "target_roi": 300
  },

  // AI & automation settings
  "ai_settings": {
    "personality": "consultative",
    "auto_create_leads": true,
    "handover_triggers": ["email_reply", "pricing_visit"],
    "qualification_threshold": 70
  }
}
```

**API Response Design Rationale:**

```typescript
HTTP 201 Created
{
  "success": true,
  "data": {
    "campaign": {
      "id": "camp_456",
      "name": "Q4 SaaS Outreach",
      "status": "draft",
      "estimated_audience_size": 1247,
      "created_at": "2024-01-15T10:30:00Z"
    },
    "next_steps": [
      {
        "action": "review_audience",
        "description": "Review the 1,247 contacts that match your criteria",
        "url": "/api/campaigns/camp_456/audience/preview"
      },
      {
        "action": "customize_sequence",
        "description": "Customize email sequence templates",
        "url": "/api/campaigns/camp_456/sequence"
      }
    ]
  },
  "meta": {
    "processing_time_ms": 245,
    "request_id": "req_789"
  }
}
```

**Waarom deze response structuur:**
- **Success flag**: Duidelijk onderscheid tussen success/error responses
- **Nested data**: Scheiding tussen payload en metadata
- **Next steps**: Guided user experience - vertelt gebruiker wat te doen
- **Meta information**: Debug info en performance metrics
- **Request ID**: Voor support en debugging

#### **Get Campaign Details**

```typescript
GET /api/campaigns/{id}?include=sequence,recipients,analytics

// Include parameter reasoning:
// - Vermijdt over-fetching van data die niet nodig is
// - Client kan specificeren welke gerelateerde data nodig is
// - Performance: kleinere responses, snellere loading
```

**Response Structure met uitgebreide context:**

```typescript
{
  "success": true,
  "data": {
    "campaign": {
      "id": "camp_456",
      "name": "Q4 SaaS Outreach",
      "status": "active",
      "progress": {
        "recipients_added": 1247,
        "emails_sent": 856,
        "responses_received": 23,
        "leads_generated": 8,
        "completion_percentage": 68.7
      }
    },

    // Conditional includes based on ?include parameter
    "sequence": {
      "id": "seq_789",
      "email_count": 5,
      "current_step_distribution": {
        "step_0": 234,
        "step_1": 189,
        "step_2": 156,
        "step_3": 98,
        "step_4": 45,
        "completed": 67,
        "ai_handover": 23
      }
    },

    "analytics": {
      "email_metrics": {
        "delivery_rate": 98.2,
        "open_rate": 24.6,
        "click_rate": 6.8,
        "reply_rate": 2.7
      },
      "roi_metrics": {
        "spend": 425.50,
        "attributed_revenue": 1275.00,
        "roi_percentage": 199.8
      }
    }
  }
}
```

**Design reasoning voor nested data:**
- **Progressive disclosure**: Basis info eerst, details op verzoek
- **Performance optimization**: Alleen load wat nodig is
- **Client flexibility**: Different UI components need different data depth

### **Campaign Lifecycle Operations**

#### **Launch Campaign**

```typescript
POST /api/campaigns/{id}/launch
{
  "launch_options": {
    "start_immediately": false,
    "scheduled_start": "2024-01-20T09:00:00Z",
    "batch_size": 100, // Recipients per batch
    "batch_interval_hours": 24,
    "test_send_percentage": 5 // Send to 5% first as test
  },
  "final_review": {
    "audience_approved": true,
    "content_approved": true,
    "compliance_confirmed": true
  }
}
```

**Waarom deze launch approach:**
- **Safety first**: Multiple confirmation steps prevent accidental sends
- **Gradual rollout**: Test with small percentage first
- **Batch processing**: Prevents overwhelming email servers
- **Compliance**: Explicit confirmation of legal requirements

**Launch Response - Async Job Pattern:**

```typescript
HTTP 202 Accepted
{
  "success": true,
  "data": {
    "job": {
      "id": "job_launch_456",
      "status": "processing",
      "progress": {
        "current_step": "validating_audience",
        "steps_completed": 1,
        "total_steps": 6,
        "estimated_completion": "2024-01-15T10:45:00Z"
      }
    },
    "campaign": {
      "id": "camp_456",
      "status": "launching"
    }
  },
  "links": {
    "monitor_progress": "/api/jobs/job_launch_456",
    "cancel_launch": "/api/campaigns/camp_456/cancel-launch",
    "live_dashboard": "/api/campaigns/camp_456/dashboard"
  }
}
```

**Reasoning voor async pattern:**
- **Non-blocking**: UI stays responsive during launch process
- **Progress tracking**: Users can see what's happening
- **Cancellation**: Ability to stop launch if needed
- **Links**: HATEOAS principle - API tells client what actions are possible

#### **Monitor Campaign Job Progress**

```typescript
GET /api/jobs/{job_id}

{
  "success": true,
  "data": {
    "job": {
      "id": "job_launch_456",
      "status": "in_progress",
      "progress": {
        "current_step": "scheduling_emails",
        "steps_completed": 4,
        "total_steps": 6,
        "completion_percentage": 66.7,
        "estimated_completion": "2024-01-15T10:43:00Z"
      },
      "results": {
        "audience_validated": 1247,
        "emails_scheduled": 847,
        "failed_validations": 0
      },
      "logs": [
        {
          "timestamp": "2024-01-15T10:35:12Z",
          "level": "info",
          "message": "Audience validation completed: 1,247 valid recipients"
        },
        {
          "timestamp": "2024-01-15T10:36:45Z",
          "level": "info",
          "message": "Email scheduling in progress: 847/1247 scheduled"
        }
      ]
    }
  }
}
```

**Waarom detailed job tracking:**
- **Transparency**: Users see exactly what's happening
- **Debugging**: Logs help troubleshoot issues
- **Confidence**: Progress indicators reduce anxiety
- **Control**: Users can make informed decisions about canceling

---

## 🔄 Sequence Management API

### **Email Sequence Operations**

#### **Create Email Sequence**

```typescript
POST /api/campaigns/{campaign_id}/sequence
{
  "name": "SaaS Demo Sequence",
  "description": "5-email sequence for SaaS product demos",

  // Sequence timing configuration
  "timing": {
    "delays_between_emails": [0, 3, 7, 14, 30], // days
    "business_hours_only": true,
    "business_hours": ["09:00", "17:00"],
    "timezone": "Europe/Amsterdam",
    "respect_recipient_timezone": true,
    "optimal_send_time_ai": true // Use AI to optimize send times
  },

  // Email step definitions
  "emails": [
    {
      "step": 0,
      "name": "Initial Outreach",
      "subject_line": "{{firstName}}, solve {{painPoint}} in 15 minutes",
      "content_template": "email_template_intro_v2",

      // Personalization configuration
      "personalization": {
        "tokens": ["firstName", "company", "painPoint", "industry"],
        "ai_enhancement": true, // Use AI to enhance personalization
        "fallback_values": {
          "firstName": "there",
          "painPoint": "your challenges"
        }
      },

      // Call to action
      "cta": {
        "text": "Book 15-min Demo",
        "url": "{{calendar_link}}",
        "track_clicks": true,
        "high_intent_indicator": true // Clicking this = high intent
      }
    }
    // ... more emails
  ],

  // Stop conditions - when to stop the sequence
  "stop_conditions": {
    "email_reply": true,
    "calendar_booking": true,
    "specific_link_clicks": ["{{calendar_link}}", "{{demo_link}}"],
    "engagement_score_threshold": 75,
    "lead_progression": true
  },

  // AI handover triggers
  "ai_handover_triggers": {
    "immediate_reply": true,
    "pricing_page_visit": true,
    "multiple_high_engagement": {
      "opens": 3,
      "clicks": 2,
      "timeframe_hours": 48
    }
  }
}
```

**Design rationale voor sequence configuration:**
- **Granular control**: Elke aspect van timing kan worden geconfigureerd
- **AI enhancement**: AI verbetert personalization en timing automatically
- **Smart triggers**: Duidelijke regels wanneer sequence moet stoppen
- **Behavioral targeting**: Different triggers for different user behaviors

#### **Sequence Analytics & Optimization**

```typescript
GET /api/campaigns/{campaign_id}/sequence/{sequence_id}/analytics

{
  "success": true,
  "data": {
    "sequence_performance": {
      "recipients_started": 1247,
      "recipients_completed": 234,
      "recipients_ai_handover": 89,
      "average_completion_rate": 18.8,
      "average_handover_rate": 7.1
    },

    // Step-by-step breakdown
    "step_performance": [
      {
        "step": 0,
        "name": "Initial Outreach",
        "sent": 1247,
        "delivered": 1198,
        "opened": 359,
        "clicked": 89,
        "replied": 23,
        "rates": {
          "delivery_rate": 96.1,
          "open_rate": 30.0,
          "click_rate": 7.4,
          "reply_rate": 1.9
        },
        "ai_handovers": 12,
        "leads_generated": 8
      }
      // ... more steps
    ],

    // Optimization recommendations
    "recommendations": [
      {
        "type": "subject_line_optimization",
        "priority": "high",
        "current_open_rate": 30.0,
        "potential_improvement": "+15%",
        "suggestion": "Consider A/B testing subject lines with urgency keywords",
        "confidence": 85
      },
      {
        "type": "timing_optimization",
        "priority": "medium",
        "suggestion": "Best performing send time is Tuesday 10:00 AM",
        "data": {
          "current_send_distribution": "Random",
          "optimal_send_time": "Tuesday 10:00",
          "potential_open_rate_lift": "+8%"
        }
      }
    ],

    // Sequence funnel analysis
    "funnel_analysis": {
      "sequence_completion_funnel": [
        {"step": "Email 1", "recipients": 1247, "drop_off_rate": 0},
        {"step": "Email 2", "recipients": 983, "drop_off_rate": 21.2},
        {"step": "Email 3", "recipients": 756, "drop_off_rate": 23.1},
        {"step": "Email 4", "recipients": 523, "drop_off_rate": 30.8},
        {"step": "Email 5", "recipients": 234, "drop_off_rate": 55.3}
      ],
      "insights": [
        "High drop-off after email 3 suggests content may not be resonating",
        "Recipients who reach email 4 have 45% higher conversion rate"
      ]
    }
  }
}
```

**Reasoning voor detailed analytics:**
- **Actionable insights**: Niet alleen data, maar ook wat ermee te doen
- **Funnel analysis**: Inzicht in waar mensen afhaken
- **AI recommendations**: Machine learning suggests optimizations
- **Performance context**: Vergelijking met benchmarks en best practices

---

## 🤖 AI Handover API

### **Handover Management**

#### **Trigger AI Handover**

```typescript
POST /api/campaigns/{campaign_id}/recipients/{recipient_id}/handover
{
  "trigger": {
    "type": "email_reply",
    "confidence": 0.95,
    "trigger_data": {
      "unipile_message_id": "msg_123",
      "reply_content": "Hi, I'm interested in learning more about your solution...",
      "reply_timestamp": "2024-01-15T11:30:00Z"
    }
  },

  // Handover configuration
  "handover_config": {
    "handover_type": "immediate", // or "delayed"
    "delay_minutes": 0,
    "ai_personality": "consultative", // matches responder's tone
    "conversation_goals": [
      "acknowledge_interest",
      "qualify_bant_criteria",
      "schedule_demo"
    ]
  },

  // Context for AI
  "conversation_context": {
    "campaign_context": {
      "emails_sent": 2,
      "previous_opens": 3,
      "previous_clicks": 1,
      "engagement_score": 67
    },
    "contact_context": {
      "job_title": "CTO",
      "company_size": "51-200",
      "industry": "SaaS"
    },
    "business_context": {
      "our_value_proposition": "Reduce manual processes by 60%",
      "relevant_case_studies": ["TechCorp reduced costs by 40%"],
      "typical_objections": ["price", "implementation_time"]
    }
  }
}
```

**Design philosophy voor AI handover:**
- **Rich context**: AI krijgt alle beschikbare context for intelligent response
- **Configurable personality**: AI past zich aan aan situatie en contact
- **Goal-oriented**: Duidelijke doelen voor what AI should accomplish
- **Immediate action**: Fast response tijd om momentum te behouden

**Handover Response:**

```typescript
HTTP 201 Created
{
  "success": true,
  "data": {
    "handover": {
      "id": "handover_789",
      "status": "processing",
      "conversation_id": "conv_456",
      "estimated_response_time": "< 2 minutes"
    },
    "sequence_action": {
      "sequence_stopped": true,
      "stopped_at_step": 2,
      "future_emails_cancelled": 3
    },
    "ai_action": {
      "initial_response_queued": true,
      "response_strategy": "acknowledge_and_qualify",
      "personality_selected": "consultative"
    }
  },
  "links": {
    "monitor_conversation": "/api/conversations/conv_456",
    "handover_details": "/api/handovers/handover_789"
  }
}
```

#### **Monitor AI Conversation Progress**

```typescript
GET /api/conversations/{conversation_id}

{
  "success": true,
  "data": {
    "conversation": {
      "id": "conv_456",
      "status": "active",
      "stage": "qualification",
      "message_count": 6,
      "ai_confidence": 0.87,

      // Real-time qualification progress
      "qualification_progress": {
        "overall_score": 72,
        "bant_assessment": {
          "budget": {"score": 60, "confidence": 0.7, "status": "partially_identified"},
          "authority": {"score": 85, "confidence": 0.9, "status": "confirmed"},
          "need": {"score": 90, "confidence": 0.95, "status": "strong_fit"},
          "timeline": {"score": 45, "confidence": 0.6, "status": "exploring"}
        }
      },

      // Key insights extracted by AI
      "insights": {
        "pain_points_identified": [
          "manual data entry taking 20 hours/week",
          "lack of real-time reporting",
          "team struggling with current tool complexity"
        ],
        "buying_signals": [
          "mentioned budget approval process",
          "asked about implementation timeline",
          "requested demo for team"
        ],
        "concerns_raised": [
          "integration with existing CRM",
          "user adoption challenges"
        ]
      },

      // Recommended next actions
      "recommended_actions": [
        {
          "action": "schedule_demo",
          "priority": "high",
          "reasoning": "Strong need identified, authority confirmed, timeline interest",
          "confidence": 0.85
        },
        {
          "action": "send_case_study",
          "priority": "medium",
          "reasoning": "Address integration concerns with similar company example",
          "confidence": 0.72
        }
      ]
    },

    // Recent messages for context
    "recent_messages": [
      {
        "id": "msg_1",
        "direction": "inbound",
        "content": "That sounds interesting. What would implementation look like for a 50-person team?",
        "timestamp": "2024-01-15T14:23:00Z",
        "ai_analysis": {
          "intent": "implementation_inquiry",
          "sentiment": "positive",
          "qualification_signals": ["timeline_interest", "team_size_indication"]
        }
      }
    ]
  }
}
```

**Reasoning voor detailed conversation tracking:**
- **Real-time insights**: Sales team ziet live wat AI discovered
- **Qualification transparency**: Duidelijk hoe BANT scores worden berekend
- **Action guidance**: AI suggereert next steps based on conversation
- **Context preservation**: Volledige conversation history for handover to human

---

## 📊 Analytics & Reporting API

### **Campaign Performance Dashboard**

```typescript
GET /api/campaigns/{campaign_id}/dashboard?period=30d

{
  "success": true,
  "data": {
    "campaign": {
      "id": "camp_456",
      "name": "Q4 SaaS Outreach",
      "status": "active",
      "days_running": 15
    },

    // High-level KPIs
    "kpis": {
      "leads_generated": {
        "current": 23,
        "target": 50,
        "progress_percentage": 46,
        "trend": "+18% vs last week"
      },
      "roi": {
        "current": 287.5,
        "target": 300,
        "progress_percentage": 95.8,
        "trend": "+12% vs last week"
      },
      "conversion_rate": {
        "current": 1.8,
        "benchmark": 2.1,
        "performance": "below_benchmark"
      }
    },

    // Funnel analysis
    "conversion_funnel": {
      "recipients_targeted": 1247,
      "emails_delivered": 1198,
      "emails_opened": 359,
      "emails_clicked": 89,
      "emails_replied": 23,
      "ai_conversations": 19,
      "leads_qualified": 15,
      "opportunities_created": 4,
      "deals_closed": 1
    },

    // Channel performance
    "channel_performance": {
      "email": {
        "delivery_rate": 96.1,
        "open_rate": 30.0,
        "click_rate": 7.4,
        "reply_rate": 1.9,
        "leads_generated": 15,
        "cost_per_lead": 28.30
      },
      "ai_conversations": {
        "handover_rate": 1.5,
        "qualification_rate": 78.9,
        "opportunity_rate": 21.1,
        "average_conversation_length": 8.5
      }
    },

    // Time-based performance
    "performance_timeline": [
      {
        "date": "2024-01-01",
        "emails_sent": 124,
        "opens": 37,
        "clicks": 9,
        "replies": 2,
        "leads": 1
      }
      // ... daily data points
    ],

    // Recommendations for optimization
    "optimization_opportunities": [
      {
        "area": "email_timing",
        "impact": "medium",
        "effort": "low",
        "description": "Send emails on Tuesday-Thursday for 23% better open rates",
        "potential_improvement": "+8% open rate"
      },
      {
        "area": "subject_lines",
        "impact": "high",
        "effort": "medium",
        "description": "A/B test subject lines with questions vs statements",
        "potential_improvement": "+15% open rate"
      }
    ]
  }
}
```

**Design reasoning voor dashboard API:**
- **KPI focus**: Start with what matters most to business
- **Contextual data**: Trends, benchmarks, targets for context
- **Actionable insights**: Not just data, but what to do with it
- **Performance attribution**: Clear connection between activities and results

### **Attribution Analysis**

```typescript
GET /api/campaigns/{campaign_id}/attribution?model=multi_touch

{
  "success": true,
  "data": {
    "attribution_model": "multi_touch",
    "analysis_period": "campaign_lifetime",

    "attribution_summary": {
      "total_revenue_attributed": 125000.00,
      "total_pipeline_attributed": 485000.00,
      "attribution_confidence": 0.87
    },

    // Detailed attribution breakdown
    "attribution_breakdown": [
      {
        "touchpoint_type": "email_sent",
        "attributed_revenue": 15625.00,
        "attribution_percentage": 12.5,
        "lead_count": 8,
        "opportunity_count": 2
      },
      {
        "touchpoint_type": "email_opened",
        "attributed_revenue": 18750.00,
        "attribution_percentage": 15.0,
        "lead_count": 12,
        "opportunity_count": 3
      },
      {
        "touchpoint_type": "ai_conversation",
        "attributed_revenue": 75000.00,
        "attribution_percentage": 60.0,
        "lead_count": 15,
        "opportunity_count": 8
      }
    ],

    // Customer journey analysis
    "typical_customer_journey": {
      "average_touchpoints": 4.2,
      "average_time_to_lead": "6.5 days",
      "average_time_to_opportunity": "18.3 days",
      "most_effective_sequence": [
        "email_opened",
        "email_clicked",
        "ai_conversation",
        "demo_scheduled"
      ]
    },

    // ROI by attribution model
    "roi_comparison": {
      "first_touch": 245.8,
      "last_touch": 312.4,
      "linear": 287.5,
      "time_decay": 298.1,
      "position_based": 305.7
    }
  }
}
```

**Reasoning voor attribution complexity:**
- **Multiple models**: Different attribution models for different use cases
- **Journey insights**: Understanding the typical path to conversion
- **ROI clarity**: Clear financial impact of different touchpoints
- **Decision support**: Data to optimize channel investment

---

## 🔗 Integration APIs

### **Unipile Integration Endpoints**

#### **Connected Account Management**

```typescript
GET /api/connected-accounts

{
  "success": true,
  "data": {
    "connected_accounts": [
      {
        "id": "acc_123",
        "unipile_account_id": "unipile_456",
        "provider": "gmail",
        "account_email": "sales@company.com",
        "connection_status": "connected",
        "last_sync_at": "2024-01-15T09:30:00Z",

        // Account health monitoring
        "health": {
          "status": "healthy",
          "daily_send_limit": 500,
          "daily_sends_used": 47,
          "rate_limit_status": "ok",
          "deliverability_score": 94.2
        },

        // Usage statistics
        "usage_stats": {
          "emails_sent_today": 47,
          "emails_sent_this_month": 1247,
          "bounce_rate_30d": 2.1,
          "complaint_rate_30d": 0.3
        },

        // Capabilities
        "capabilities": {
          "can_send": true,
          "can_receive": true,
          "can_track_opens": true,
          "can_track_clicks": true,
          "webhook_enabled": true
        }
      }
    ]
  }
}
```

**Design rationale voor account monitoring:**
- **Health tracking**: Proactive monitoring prevents campaign failures
- **Usage awareness**: Users understand their limits and usage
- **Deliverability focus**: Email reputation is critical for success
- **Capability transparency**: Clear what each account can/cannot do

#### **Webhook Event Processing**

```typescript
POST /api/webhooks/unipile/email-events
Content-Type: application/json
X-Unipile-Signature: sha256=...

{
  "event_type": "email.opened",
  "account_id": "unipile_456",
  "message_id": "msg_789",
  "timestamp": "2024-01-15T11:30:00Z",
  "data": {
    "recipient_email": "contact@targetcompany.com",
    "opened_at": "2024-01-15T11:30:00Z",
    "user_agent": "Mozilla/5.0...",
    "ip_address": "192.168.1.1",
    "location": "Amsterdam, NL",
    "custom_fields": {
      "campaign_id": "camp_456",
      "recipient_id": "recip_789",
      "sequence_step": "2"
    }
  }
}
```

**Webhook processing workflow:**

```typescript
// Internal webhook processing flow
1. Validate webhook signature (security)
2. Parse and validate event data
3. Identify campaign and recipient
4. Update email event tracking
5. Evaluate sequence progression rules
6. Check AI handover triggers
7. Update lead scoring
8. Send real-time updates to dashboard
9. Trigger any downstream automations
```

**Reasoning voor webhook architecture:**
- **Real-time updates**: Immediate response to email events
- **Security first**: Signature validation prevents fake events
- **Event-driven processing**: Scalable processing of high-volume events
- **Comprehensive tracking**: Every email interaction is captured

---

## ⚡ Real-Time Features

### **WebSocket API for Live Updates**

```typescript
// WebSocket connection for real-time campaign monitoring
wss://api.yuzu.app/campaigns/{campaign_id}/live

// Connection authentication
{
  "type": "auth",
  "token": "bearer_token_here"
}

// Real-time event examples
{
  "type": "email_sent",
  "timestamp": "2024-01-15T11:30:00Z",
  "data": {
    "recipient_id": "recip_123",
    "sequence_step": 2,
    "campaign_totals": {
      "emails_sent": 857,
      "emails_opened": 210
    }
  }
}

{
  "type": "ai_handover_triggered",
  "timestamp": "2024-01-15T11:32:00Z",
  "data": {
    "recipient_id": "recip_456",
    "trigger": "email_reply",
    "conversation_id": "conv_789",
    "campaign_totals": {
      "ai_handovers": 24,
      "active_conversations": 8
    }
  }
}

{
  "type": "lead_created",
  "timestamp": "2024-01-15T11:35:00Z",
  "data": {
    "lead_id": "lead_101",
    "contact_id": "contact_456",
    "qualification_score": 78,
    "source": "ai_conversation",
    "campaign_totals": {
      "leads_generated": 16,
      "conversion_rate": 1.9
    }
  }
}
```

**Reasoning voor WebSocket approach:**
- **Immediate feedback**: Users see results as they happen
- **Engagement**: Real-time updates keep users engaged with platform
- **Monitoring**: Live campaign monitoring for quick issue resolution
- **Celebration**: Seeing leads created in real-time creates positive UX

### **Server-Sent Events for Dashboard Updates**

```typescript
// Alternative to WebSocket for simpler dashboard updates
GET /api/campaigns/{campaign_id}/events
Accept: text/event-stream

// Stream response
data: {"type": "campaign_stats", "leads": 16, "roi": 287.5}

data: {"type": "new_reply", "recipient": "john@company.com", "preview": "Thanks for reaching out..."}

data: {"type": "ai_insight", "message": "High engagement detected from TechCorp contacts"}
```

**Waarom Server-Sent Events als alternative:**
- **Simpler implementation**: Easier than WebSocket for one-way updates
- **Automatic reconnection**: Built-in browser reconnection handling
- **HTTP-friendly**: Works through proxies and firewalls
- **Dashboard focused**: Perfect for dashboard-style real-time updates

---

## 🛡️ Error Handling & Recovery

### **Comprehensive Error Response Format**

```typescript
// Standardized error response structure
HTTP 400 Bad Request
{
  "success": false,
  "error": {
    "code": "INVALID_CAMPAIGN_CONFIGURATION",
    "message": "Campaign configuration contains validation errors",
    "details": "The target criteria contains invalid industry codes",

    // Detailed validation errors
    "validation_errors": [
      {
        "field": "target_criteria.industries",
        "message": "Industry code 'invalid_industry' is not recognized",
        "provided_value": "invalid_industry",
        "accepted_values": ["software", "technology", "healthcare", "finance"]
      }
    ],

    // Suggested fixes
    "suggestions": [
      "Use 'software' instead of 'invalid_industry'",
      "Check available industry codes at /api/reference/industries"
    ],

    // Recovery actions
    "recovery_actions": [
      {
        "action": "retry_with_fixes",
        "description": "Retry the request with corrected industry codes"
      },
      {
        "action": "get_industry_list",
        "url": "/api/reference/industries",
        "description": "Get list of valid industry codes"
      }
    ]
  },
  "meta": {
    "request_id": "req_789",
    "timestamp": "2024-01-15T11:30:00Z"
  }
}
```

**Error handling philosophy:**
- **Helpful errors**: Errors should teach, not just fail
- **Recovery guidance**: Tell users how to fix the problem
- **Context preservation**: Include enough context for debugging
- **Consistent format**: Same error structure across all endpoints

### **Rate Limiting & Throttling**

```typescript
// Rate limit headers in responses
HTTP 200 OK
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 847
X-RateLimit-Reset: 1705320600
X-RateLimit-Window: 3600

// Rate limit exceeded response
HTTP 429 Too Many Requests
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "API rate limit exceeded",
    "details": "You have exceeded the rate limit of 1000 requests per hour",
    "retry_after": 1800,
    "upgrade_options": {
      "current_plan": "starter",
      "recommended_plan": "professional",
      "rate_limit_increase": "5000 requests/hour"
    }
  }
}
```

**Rate limiting reasoning:**
- **Fair usage**: Prevent abuse while allowing legitimate usage
- **Transparent limits**: Users know their limits and usage
- **Business model**: Rate limits tied to pricing plans
- **Graceful degradation**: Clear guidance when limits are hit

---

## 🚀 API Implementation Roadmap

### **Phase 1: Core Campaign API (Week 1-2)**
- ✅ Campaign CRUD operations
- ✅ Basic authentication & authorization
- ✅ Email sequence management
- ✅ Recipient management
- ✅ Basic error handling

**Reasoning**: Start with core functionality to enable basic campaign creation and management.

### **Phase 2: Email Integration (Week 3)**
- 🔄 Unipile webhook processing
- 🔄 Email event tracking
- 🔄 Real-time sequence monitoring
- 🔄 Connected account management

**Reasoning**: Email functionality is critical for MVP and most complex integration point.

### **Phase 3: AI & Analytics (Week 4-5)**
- 📋 AI handover API
- 📋 Conversation monitoring
- 📋 Campaign analytics dashboard
- 📋 Attribution tracking

**Reasoning**: AI features differentiate the platform and analytics provide optimization insights.

### **Phase 4: Real-time & Advanced Features (Week 6)**
- 📋 WebSocket implementation
- 📋 Advanced error handling
- 📋 Rate limiting
- 📋 API optimization

**Reasoning**: Real-time features improve UX and advanced features prepare for scale.

**Deze API architectuur zorgt voor een schaalbare, betrouwbare en gebruiksvriendelijke interface voor het complete campaign management systeem.**