# CLI Interface Specification: CRM Lead Lifecycle Management

**Version**: 1.0.0
**Purpose**: Command-line interface for CRM lead lifecycle operations following constitutional CLI requirements

## Overview

The CRM CLI provides text-based access to all lead lifecycle functionality, enabling automation, testing, and integration with external systems. All commands follow the constitutional requirements:
- Text input (stdin, arguments, files)
- Text output (stdout for data, stderr for errors)
- JSON and human-readable formats
- Testing and debugging capabilities

## Global Options

```bash
# Available for all commands
--tenant-id <uuid>      # Required: Tenant identifier
--format <json|table>   # Output format (default: table)
--verbose              # Enable verbose output
--help                 # Show command help
--config <file>        # Configuration file path
```

## Configuration File

```yaml
# ~/.yuzu-crm/config.yaml
default_tenant_id: "550e8400-e29b-41d4-a716-446655440000"
api_base_url: "https://api.yuzu.com/v1"
api_key: "${YUZU_API_KEY}"
default_format: "table"
```

## Contact Management Commands

### List Contacts

```bash
yuzu-crm contacts list [OPTIONS]

# Options:
--source <website|ai_conversation|referral|campaign|manual>
--min-score <0-100>      # Minimum qualification score
--limit <number>         # Records per page (default: 20)
--offset <number>        # Pagination offset (default: 0)

# Examples:
yuzu-crm contacts list --tenant-id 550e8400-e29b-41d4-a716-446655440000
yuzu-crm contacts list --source ai_conversation --min-score 60 --format json
```

**Output (table format)**:
```
ID                                   Email              Company    Score  Source         Created
550e8400-e29b-41d4-a716-446655440001 sarah@techcorp.com TechCorp   75     ai_conversation 2025-09-21T10:00:00Z
550e8400-e29b-41d4-a716-446655440002 john@startup.io    StartupIO  45     website         2025-09-21T11:00:00Z
```

**Output (JSON format)**:
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "email": "sarah@techcorp.com",
      "company": "TechCorp",
      "qualification_score": 75,
      "source": "ai_conversation",
      "created_at": "2025-09-21T10:00:00Z"
    }
  ],
  "pagination": {
    "total": 150,
    "limit": 20,
    "offset": 0,
    "has_more": true
  }
}
```

### Create Contact

```bash
yuzu-crm contacts create [OPTIONS]

# Options:
--email <email>          # Required: Contact email
--first-name <string>    # First name
--last-name <string>     # Last name
--company <string>       # Company name
--phone <string>         # Phone number
--source <enum>          # Discovery source (required)
--from-file <path>       # Create from JSON file

# Examples:
yuzu-crm contacts create \
  --tenant-id 550e8400-e29b-41d4-a716-446655440000 \
  --email "new@example.com" \
  --company "Example Corp" \
  --source "manual"

# From file:
yuzu-crm contacts create --from-file contact.json
```

**Input file format (contact.json)**:
```json
{
  "email": "new@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "company": "Example Corp",
  "source": "manual"
}
```

### Get Contact Details

```bash
yuzu-crm contacts get <contact-id> [OPTIONS]

# Example:
yuzu-crm contacts get 550e8400-e29b-41d4-a716-446655440001 --format json
```

## Lead Management Commands

### List Leads

```bash
yuzu-crm leads list [OPTIONS]

# Options:
--status <new|qualified|nurturing|hot|converted|disqualified>
--min-bant-score <0-100>
--limit <number>
--offset <number>

# Examples:
yuzu-crm leads list --status hot --min-bant-score 70
yuzu-crm leads list --format json | jq '.data[] | select(.bant_score >= 80)'
```

### Get Lead Details

```bash
yuzu-crm leads get <lead-id> [OPTIONS]

# Example:
yuzu-crm leads get 550e8400-e29b-41d4-a716-446655440001 \
  --format json | jq '.pain_points'
```

### Update Lead

```bash
yuzu-crm leads update <lead-id> [OPTIONS]

# Options:
--status <enum>          # Update lead status
--business-intent <string>
--from-file <path>       # Update from JSON file

# Example:
yuzu-crm leads update 550e8400-e29b-41d4-a716-446655440001 --status qualified
```

## Opportunity Management Commands

### List Opportunities

```bash
yuzu-crm opportunities list [OPTIONS]

# Options:
--stage <discovery|qualification|proposal|negotiation|closed_won|closed_lost>
--min-value <number>     # Minimum estimated value
--limit <number>
--offset <number>

# Examples:
yuzu-crm opportunities list --stage proposal --min-value 10000
```

### Get Opportunity Details

```bash
yuzu-crm opportunities get <opportunity-id> [OPTIONS]

# Example:
yuzu-crm opportunities get 550e8400-e29b-41d4-a716-446655440001
```

## Progression Commands

### Analyze Progression Potential

```bash
yuzu-crm progression analyze <contact-id> [OPTIONS]

# Options:
--analysis-file <path>   # ConversationAnalysis JSON file (required)
--profile-id <uuid>     # Scoring profile to use

# Example:
yuzu-crm progression analyze 550e8400-e29b-41d4-a716-446655440001 \
  --analysis-file conversation.json \
  --format json
```

**Input file format (conversation.json)**:
```json
{
  "intent": "pricing_inquiry",
  "pain_points": [
    {
      "category": "cost",
      "severity": "high",
      "description": "Current solution too expensive",
      "confidence": 85
    }
  ],
  "lead_data": {
    "company": "TechCorp",
    "budget": "50000",
    "timeline": "Q1_2025",
    "decision_maker": true
  },
  "company_enrichment": {
    "employee_range": "large",
    "annual_revenue": 150000000,
    "funding_stage": "series_c"
  },
  "confidence": 85,
  "conversation_length": 5
}
```

**Output**:
```json
{
  "should_progress_to_lead": true,
  "should_progress_to_opportunity": false,
  "qualification_score": 78,
  "bant_score": 65,
  "reasoning": [
    "Business interest detected: pricing_inquiry",
    "High severity pain point identified",
    "Decision maker confirmed",
    "Company size indicates good fit"
  ],
  "confidence": 85
}
```

### Execute Progression

```bash
yuzu-crm progression execute <entity-id> [OPTIONS]

# Options:
--entity-type <contact|lead>
--analysis-file <path>   # ConversationAnalysis JSON file
--force                 # Force progression even if criteria not met
--manual-override       # Mark as manual override
--user-id <uuid>        # User ID for manual overrides

# Examples:
yuzu-crm progression execute 550e8400-e29b-41d4-a716-446655440001 \
  --entity-type contact \
  --analysis-file conversation.json

# Manual override:
yuzu-crm progression execute 550e8400-e29b-41d4-a716-446655440001 \
  --entity-type lead \
  --analysis-file conversation.json \
  --manual-override \
  --user-id 550e8400-e29b-41d4-a716-446655440000
```

## Scoring Commands

### List Scoring Profiles

```bash
yuzu-crm scoring profiles list [OPTIONS]

# Example:
yuzu-crm scoring profiles list --format json
```

### Create Scoring Profile

```bash
yuzu-crm scoring profiles create [OPTIONS]

# Options:
--name <string>          # Required: Profile name
--description <string>   # Description
--from-file <path>       # Create from JSON file

# Example:
yuzu-crm scoring profiles create \
  --name "Healthcare Enterprise" \
  --description "Scoring for large healthcare organizations" \
  --from-file healthcare-profile.json
```

**Input file format (healthcare-profile.json)**:
```json
{
  "name": "Healthcare Enterprise",
  "description": "Scoring optimized for large healthcare organizations",
  "target_company_size": ["large", "enterprise"],
  "target_industries": ["healthcare", "medical_devices"],
  "target_funding_stages": ["series_c", "series_d_plus", "ipo"],
  "company_size_weight": 30,
  "funding_stage_weight": 20,
  "intent_signals_weight": 25,
  "pain_point_weight": 15,
  "engagement_weight": 10,
  "lead_qualification_threshold": 65,
  "opportunity_threshold": 80,
  "base_opportunity_value": 75000,
  "is_default": false
}
```

### Calculate Scores

```bash
yuzu-crm scoring calculate [OPTIONS]

# Options:
--analysis-file <path>   # ConversationAnalysis JSON file (required)
--profile-id <uuid>     # Scoring profile (uses default if not specified)

# Example:
yuzu-crm scoring calculate \
  --analysis-file conversation.json \
  --profile-id 550e8400-e29b-41d4-a716-446655440001 \
  --format json
```

**Output**:
```json
{
  "qualification_score": 78,
  "bant_score": 65,
  "budget_score": 20,
  "authority_score": 25,
  "need_score": 15,
  "timeline_score": 5,
  "breakdown": {
    "company_size_points": 25,
    "funding_stage_points": 15,
    "intent_signals_points": 20,
    "pain_point_points": 12,
    "engagement_points": 6
  },
  "estimated_opportunity_value": 125000,
  "reasoning": [
    "Large company size (+25 points)",
    "Series C funding stage (+15 points)",
    "Strong buying intent signals (+20 points)",
    "High severity pain points (+12 points)",
    "Good engagement level (+6 points)"
  ]
}
```

## Activity Tracking Commands

### List Activities

```bash
yuzu-crm activities list [OPTIONS]

# Options:
--entity-type <contact|lead|opportunity>
--entity-id <uuid>      # Filter by specific entity
--type <progression|score_update|conversation|manual_update|enrichment|system_event>
--limit <number>
--offset <number>

# Examples:
yuzu-crm activities list --entity-type lead --entity-id 550e8400-e29b-41d4-a716-446655440001
yuzu-crm activities list --type progression --format json
```

## Batch Operations

### Batch Contact Creation

```bash
# From CSV file
cat contacts.csv | yuzu-crm contacts create --from-csv --tenant-id <uuid>

# From JSON Lines
cat contacts.jsonl | yuzu-crm contacts create --from-jsonl --tenant-id <uuid>
```

### Batch Progression Analysis

```bash
# Analyze multiple contacts
yuzu-crm progression batch-analyze \
  --contacts-file contacts.json \
  --analysis-template analysis-template.json \
  --output results.json
```

## Pipeline Integration Examples

### Lead Qualification Pipeline

```bash
#!/bin/bash
# qualify-leads.sh - Process new contacts for lead qualification

TENANT_ID="550e8400-e29b-41d4-a716-446655440000"

# Get unqualified contacts
yuzu-crm contacts list \
  --tenant-id "$TENANT_ID" \
  --source ai_conversation \
  --format json > contacts.json

# Analyze each contact for progression
jq -r '.data[].id' contacts.json | while read contact_id; do
  if [ -f "analysis_${contact_id}.json" ]; then
    yuzu-crm progression analyze "$contact_id" \
      --tenant-id "$TENANT_ID" \
      --analysis-file "analysis_${contact_id}.json" \
      --format json > "result_${contact_id}.json"

    # Execute progression if criteria met
    if jq -e '.should_progress_to_lead' "result_${contact_id}.json" > /dev/null; then
      yuzu-crm progression execute "$contact_id" \
        --entity-type contact \
        --analysis-file "analysis_${contact_id}.json" \
        --tenant-id "$TENANT_ID"
      echo "Progressed contact $contact_id to lead"
    fi
  fi
done
```

### Reporting Pipeline

```bash
#!/bin/bash
# daily-report.sh - Generate daily progression metrics

TENANT_ID="550e8400-e29b-41d4-a716-446655440000"
DATE=$(date +%Y-%m-%d)

{
  echo "# CRM Daily Report - $DATE"
  echo ""

  echo "## New Contacts"
  yuzu-crm contacts list --tenant-id "$TENANT_ID" --format json | \
    jq --arg date "$DATE" '.data[] | select(.created_at | startswith($date)) | .email'

  echo ""
  echo "## Lead Progressions"
  yuzu-crm activities list \
    --tenant-id "$TENANT_ID" \
    --type progression \
    --format json | \
    jq --arg date "$DATE" '.data[] | select(.created_at | startswith($date))'

  echo ""
  echo "## Hot Leads"
  yuzu-crm leads list \
    --tenant-id "$TENANT_ID" \
    --status hot \
    --format json | \
    jq '.data[] | {email: .contact.email, bant_score: .bant_score}'

} > "report_${DATE}.md"
```

## Error Handling

### Exit Codes
- `0`: Success
- `1`: General error
- `2`: Invalid arguments
- `3`: Authentication/authorization error
- `4`: Resource not found
- `5`: Validation error
- `6`: Network/API error

### Error Output (stderr)
```bash
# Validation error example
yuzu-crm contacts create --email "invalid-email" --source manual
# stderr: Error: Invalid email format 'invalid-email'
# exit code: 5

# Authentication error example
yuzu-crm contacts list --tenant-id invalid-uuid
# stderr: Error: Invalid tenant ID format
# exit code: 3
```

## Testing Support

### Dry Run Mode

```bash
# Test commands without making changes
yuzu-crm progression execute <id> --dry-run --analysis-file analysis.json
```

### Mock Data Generation

```bash
# Generate test data
yuzu-crm dev generate-contacts --count 100 --tenant-id <uuid>
yuzu-crm dev generate-analysis --template enterprise --output analysis.json
```

### Validation Commands

```bash
# Validate JSON files
yuzu-crm validate contact --file contact.json
yuzu-crm validate analysis --file conversation.json
yuzu-crm validate scoring-profile --file profile.json
```

---

This CLI specification ensures constitutional compliance with text-based input/output, JSON support, and comprehensive testing capabilities while providing full access to the CRM lead lifecycle functionality.