# Quickstart Guide: CRM Lead Lifecycle Management System

**Version**: 1.0.0
**Estimated Time**: 15 minutes
**Prerequisites**: Node.js 18+, PostgreSQL 14+, pnpm 9.0+

## Overview

This quickstart demonstrates the complete CRM lead lifecycle flow from initial contact through opportunity creation using AI conversation analysis. You'll see how the system automatically progresses contacts based on business intelligence and BANT qualification.

## Quick Setup

### 1. Environment Setup

```bash
# Clone repository and install dependencies
git clone https://github.com/yuzu/crm-lifecycle.git
cd crm-lifecycle
pnpm install

# Setup environment variables
cp .env.example .env.local
```

**Required Environment Variables (.env.local)**:
```env
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/yuzu_crm"
DATABASE_SSL=false

# API Configuration
API_PORT=3001
API_HOST=localhost
API_KEY_SECRET="your-secret-key-here"

# Tenant Configuration
DEFAULT_TENANT_ID="550e8400-e29b-41d4-a716-446655440000"

# Company Enrichment (optional)
ENRICHMENT_API_KEY="your-enrichment-api-key"
ENRICHMENT_PROVIDER="clearbit"  # or "apollo", "zoominfo"
```

### 2. Database Setup

```bash
# Start PostgreSQL (if using Docker)
docker run --name yuzu-postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:14

# Run migrations and seed data
pnpm db:migrate
pnpm db:seed
```

### 3. Start Services

```bash
# Start all services in development mode
pnpm dev

# Or start individual apps/packages
pnpm --filter api dev              # Next.js API app
pnpm --filter @yuzu/crm-core dev   # Core library
```

**Services will be available at**:
- Next.js API: `http://localhost:3000/api`
- CLI: `pnpm yuzu-crm --help`

## Scenario 1: Basic Lead Progression Flow

### Step 1: Create Initial Contact

```bash
# Create a contact from website inquiry
pnpm yuzu-crm contacts create \
  --tenant-id "550e8400-e29b-41d4-a716-446655440000" \
  --email "sarah.chen@techcorp.com" \
  --first-name "Sarah" \
  --last-name "Chen" \
  --company "TechCorp Solutions" \
  --source "website" \
  --format json
```

**Expected Output**:
```json
{
  "id": "contact-001",
  "email": "sarah.chen@techcorp.com",
  "company": "TechCorp Solutions",
  "qualification_score": 25,
  "source": "website",
  "created_at": "2025-09-21T10:00:00Z"
}
```

### Step 2: Simulate AI Conversation Analysis

Create a conversation analysis file that represents what an AI agent would extract from a sales conversation:

```bash
# Create conversation analysis file
cat > analysis.json << EOF
{
  "intent": "pricing_inquiry",
  "pain_points": [
    {
      "category": "cost",
      "severity": "high",
      "description": "Current CRM system too expensive for growing team",
      "confidence": 90
    },
    {
      "category": "efficiency",
      "severity": "medium",
      "description": "Manual lead tracking taking too much time",
      "confidence": 85
    }
  ],
  "lead_data": {
    "company": "TechCorp Solutions",
    "budget": "50000",
    "timeline": "Q1_2025",
    "decision_maker": true
  },
  "company_enrichment": {
    "employee_range": "medium",
    "annual_revenue": 15000000,
    "intent_signals": [
      {
        "type": "hiring",
        "description": "Posted 3 sales positions last month",
        "confidence": 95,
        "detected_at": "2025-09-20T14:30:00Z"
      }
    ],
    "funding_info": {
      "stage": "series_b",
      "total_raised": 25000000
    }
  },
  "confidence": 88,
  "conversation_length": 7
}
EOF
```

### Step 3: Analyze Progression Potential

```bash
# Analyze if contact should progress to lead
pnpm yuzu-crm progression analyze contact-001 \
  --analysis-file analysis.json \
  --format json
```

**Expected Output**:
```json
{
  "should_progress_to_lead": true,
  "should_progress_to_opportunity": false,
  "qualification_score": 78,
  "bant_score": 65,
  "reasoning": [
    "Strong business interest: pricing_inquiry (+25 points)",
    "High severity pain point identified (+15 points)",
    "Decision maker confirmed (+20 points)",
    "Company size fits target market (+12 points)",
    "Recent hiring activity indicates growth (+6 points)"
  ],
  "confidence": 88
}
```

### Step 4: Execute Automatic Progression

```bash
# Progress contact to lead
pnpm yuzu-crm progression execute contact-001 \
  --entity-type contact \
  --analysis-file analysis.json \
  --format json
```

**Expected Output**:
```json
{
  "success": true,
  "progression_type": "contact_to_lead",
  "new_entity_id": "lead-001",
  "activities_created": ["activity-001", "activity-002"],
  "reasoning": [
    "Qualification score (78) exceeded threshold (60)",
    "High confidence level (88%) meets requirements",
    "Business intent clearly established"
  ]
}
```

### Step 5: Verify Lead Creation

```bash
# Get the newly created lead
pnpm yuzu-crm leads get lead-001 --format json
```

**Expected Output**:
```json
{
  "id": "lead-001",
  "contact_id": "contact-001",
  "stage": "qualification",
  "status": "qualified",
  "score": 78,
  "budget_score": 20,
  "authority_score": 25,
  "need_score": 15,
  "timeline_score": 5,
  "channel": "website",
  "pain_points": [
    {
      "category": "cost",
      "description": "Current CRM system too expensive for growing team",
      "severity": "high",
      "discovered_at": "2025-09-21T10:00:00Z",
      "confidence": 90
    }
  ],
  "buying_signals": [
    {
      "type": "pricing_inquiry",
      "description": "Requested detailed pricing information",
      "strength": "strong",
      "discovered_at": "2025-09-21T10:00:00Z",
      "confidence": 88
    }
  ],
  "budget_information": {
    "budget_range": "50000",
    "budget_approval_process": "I decide",
    "budget_cycle": "Q1"
  },
  "engagement_level": "very_engaged",
  "created_at": "2025-09-21T10:05:00Z"
}
```

## Scenario 2: Advanced BANT Qualification to Opportunity

### Step 1: Update Lead with Enhanced BANT Data

Create enhanced analysis for opportunity progression:

```bash
cat > enhanced-analysis.json << EOF
{
  "intent": "demo_request",
  "pain_points": [
    {
      "category": "cost",
      "severity": "critical",
      "description": "Current system costs 40% more than budget allows",
      "confidence": 95
    },
    {
      "category": "compliance",
      "severity": "high",
      "description": "Need SOC2 compliance for enterprise clients",
      "confidence": 90
    }
  ],
  "lead_data": {
    "company": "TechCorp Solutions",
    "budget": "75000",
    "timeline": "within_60_days",
    "decision_maker": true
  },
  "company_enrichment": {
    "employee_range": "medium",
    "annual_revenue": 15000000,
    "intent_signals": [
      {
        "type": "technology_search",
        "description": "Researching CRM solutions on G2 and Capterra",
        "confidence": 85,
        "detected_at": "2025-09-21T09:00:00Z"
      }
    ],
    "funding_info": {
      "stage": "series_b",
      "total_raised": 25000000
    }
  },
  "confidence": 95,
  "conversation_length": 12
}
EOF
```

### Step 2: Analyze for Opportunity Progression

```bash
# Analyze lead for opportunity progression
pnpm yuzu-crm progression analyze lead-001 \
  --analysis-file enhanced-analysis.json \
  --format json
```

**Expected Output**:
```json
{
  "should_progress_to_lead": false,
  "should_progress_to_opportunity": true,
  "qualification_score": 85,
  "bant_score": 82,
  "reasoning": [
    "BANT score (82) exceeded opportunity threshold (75)",
    "Critical pain points with high confidence",
    "Clear budget and timeline established",
    "Decision maker confirmed",
    "Active technology research indicates buying intent"
  ],
  "confidence": 95
}
```

### Step 3: Execute Opportunity Creation

```bash
# Progress lead to opportunity
pnpm yuzu-crm progression execute lead-001 \
  --entity-type lead \
  --analysis-file enhanced-analysis.json \
  --format json
```

**Expected Output**:
```json
{
  "success": true,
  "progression_type": "lead_to_opportunity",
  "new_entity_id": "opportunity-001",
  "activities_created": ["activity-003", "activity-004"],
  "reasoning": [
    "BANT score exceeded opportunity threshold",
    "High confidence in analysis (95%)",
    "Urgent timeline indicates hot opportunity"
  ]
}
```

### Step 4: View Complete Activity Trail

```bash
# Get all activities for the contact to see progression history
pnpm yuzu-crm activities list \
  --entity-type contact \
  --entity-id contact-001 \
  --format json
```

**Expected Output**:
```json
{
  "data": [
    {
      "id": "activity-001",
      "type": "progression",
      "title": "Contact progressed to Lead",
      "progression_event": "contact_to_lead",
      "confidence_score": 88,
      "triggered_by": "ai_agent",
      "reasoning": ["Qualification score exceeded threshold", "Business interest confirmed"],
      "created_at": "2025-09-21T10:05:00Z"
    },
    {
      "id": "activity-003",
      "type": "progression",
      "title": "Lead progressed to Opportunity",
      "progression_event": "lead_to_opportunity",
      "confidence_score": 95,
      "triggered_by": "ai_agent",
      "reasoning": ["BANT criteria fully met", "High urgency timeline"],
      "created_at": "2025-09-21T10:15:00Z"
    }
  ]
}
```

## Scenario 3: Custom Scoring Profile

### Step 1: Create Industry-Specific Scoring Profile

```bash
cat > healthcare-profile.json << EOF
{
  "name": "Healthcare Enterprise",
  "description": "Scoring optimized for large healthcare organizations",
  "target_company_size": ["large", "enterprise"],
  "target_industries": ["healthcare", "medical_devices"],
  "company_size_weight": 35,
  "funding_stage_weight": 15,
  "intent_signals_weight": 30,
  "pain_point_weight": 15,
  "engagement_weight": 5,
  "lead_qualification_threshold": 65,
  "opportunity_threshold": 80,
  "base_opportunity_value": 100000,
  "is_default": false
}
EOF

# Create the scoring profile
pnpm yuzu-crm scoring profiles create \
  --from-file healthcare-profile.json \
  --format json
```

### Step 2: Test Scoring with Custom Profile

```bash
# Calculate scores using the healthcare profile
pnpm yuzu-crm scoring calculate \
  --analysis-file analysis.json \
  --profile-id healthcare-profile-001 \
  --format json
```

**Expected Output**:
```json
{
  "qualification_score": 72,
  "bant_score": 65,
  "breakdown": {
    "company_size_points": 18,
    "funding_stage_points": 12,
    "intent_signals_points": 25,
    "pain_point_points": 12,
    "engagement_points": 5
  },
  "estimated_opportunity_value": 180000,
  "reasoning": [
    "Company size adjusted for healthcare focus (+18 points)",
    "Intent signals heavily weighted (+25 points)",
    "Opportunity value increased due to healthcare multiplier"
  ]
}
```

## API Integration Example

### Using the REST API

```bash
# Create contact via Next.js API
curl -X POST http://localhost:3000/api/contacts \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: 550e8400-e29b-41d4-a716-446655440000" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "email": "mike@healthcorp.com",
    "company": "HealthCorp",
    "source": "ai_conversation"
  }'

# Analyze progression via Next.js API
curl -X POST http://localhost:3000/api/progression/analyze \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: 550e8400-e29b-41d4-a716-446655440000" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "contact_id": "contact-002",
    "analysis": {
      "intent": "pricing_inquiry",
      "confidence": 85,
      "conversation_length": 5
    }
  }'
```

## Performance Validation

### Test System Performance

```bash
# Load test with concurrent progressions
pnpm test:load --scenarios progression --concurrent 100 --duration 60s

# Expected results:
# - Avg response time: <200ms
# - 95th percentile: <500ms
# - 0% error rate
# - Database connections stable
```

### Verify Constitutional Compliance

```bash
# Check all constitutional requirements
pnpm test:constitution

# Expected validation:
# ✅ Library-first architecture
# ✅ CLI interfaces functional
# ✅ Multi-tenant isolation
# ✅ Audit trail complete
# ✅ Performance targets met
```

## Troubleshooting

### Common Issues

**Database Connection Error**:
```bash
# Check database status
pnpm db:status
# Fix: Ensure PostgreSQL is running and DATABASE_URL is correct
```

**CLI Command Not Found**:
```bash
# Reinstall dependencies
pnpm install
# Or use direct path
./node_modules/.bin/yuzu-crm --help
```

**Progression Not Working**:
```bash
# Check scoring thresholds
pnpm yuzu-crm scoring profiles list --format json
# Verify analysis data meets confidence requirements (>70%)
```

### Debug Mode

```bash
# Enable debug logging
export DEBUG=yuzu-crm:*
pnpm yuzu-crm contacts list --verbose

# Check service logs
pnpm logs:api
pnpm logs:core
```

## Next Steps

1. **Integrate with AI Agents**: Connect your conversation AI to send ConversationAnalysis data
2. **Configure Company Enrichment**: Set up integrations with Clearbit, Apollo, or ZoomInfo
3. **Customize Scoring Profiles**: Create profiles for your specific business models
4. **Set up Monitoring**: Configure alerts for progression metrics and system health
5. **Scale Production**: Deploy with horizontal scaling and load balancing

## Success Metrics

After completing this quickstart, you should see:
- **Automatic lead progression** based on conversation analysis
- **BANT qualification scoring** with transparent reasoning
- **Complete audit trail** of all progression events
- **Configurable business rules** via scoring profiles
- **Performance under 200ms** for all API operations

The system is now ready for production integration with your AI conversation agents and sales workflow automation.

---

**Need Help?**
- Documentation: `/docs/README.md`
- API Reference: `/contracts/api-spec.yaml`
- CLI Reference: `/contracts/cli-spec.md`
- Support: Create issue in repository