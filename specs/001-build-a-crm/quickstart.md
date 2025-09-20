# Quickstart Guide: CRM Foundation System

**Validation Scenarios** | **Date**: 2025-09-20

## Prerequisites

### Required Software
- Node.js 18+
- PostgreSQL 14+
- pnpm workspace setup
- TypeScript 5.2.2+

### Environment Setup
```bash
# Clone repository and install dependencies
git clone <repo-url>
cd yuzu
pnpm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Set up database
pnpm db:migrate
pnpm db:seed
```

## Validation Scenarios

### Scenario 1: Contact Import and Enrichment
**User Story**: Import a new contact and automatically enrich with company data

```bash
# Step 1: Create new contact via CLI
echo '{
  "firstName": "John",
  "lastName": "Smith",
  "email": "john.smith@acme.com",
  "title": "VP of Sales",
  "company": "Acme Corporation",
  "discoverySource": "website"
}' | crm-core score --profile enterprise --format human

# Expected Output:
# Contact Score: 72/100 (High Priority)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Company Size:     20/30 (Medium, 200+ employees)
# Industry Match:   18/25 (Technology - Good fit)
# Role Authority:   18/20 (VP level - High authority)
# Behavioral:       16/25 (Initial engagement)
#
# Progression: ✅ Eligible for Lead (threshold: 60)

# Step 2: Create contact via API
curl -X POST http://localhost:3000/api/v1/contacts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "firstName": "John",
    "lastName": "Smith",
    "email": "john.smith@acme.com",
    "title": "VP of Sales",
    "company": "Acme Corporation",
    "discoverySource": "website"
  }'

# Expected: HTTP 201 with contact object including calculated score

# Step 3: Verify enrichment triggered
curl http://localhost:3000/api/v1/contacts/{contactId}
# Expected: Contact with enrichment data populated

# Step 4: Check progression eligibility
crm-core progress contact {contactId} --check-only
# Expected: Eligible for lead progression with score >= 60
```

**Success Criteria**:
- [x] Contact created with valid UUID
- [x] Score calculated between 0-100
- [x] Enrichment data populated (or placeholder)
- [x] Progression eligibility evaluated correctly
- [x] All data stored with proper tenantId

### Scenario 2: Automatic Lead Progression
**User Story**: Contact automatically progresses to Lead when score reaches threshold

```bash
# Step 1: Create high-scoring contact
echo '{
  "firstName": "Sarah",
  "lastName": "Johnson",
  "email": "sarah.johnson@techcorp.com",
  "title": "CTO",
  "company": "TechCorp Solutions",
  "discoverySource": "email_campaign"
}' | crm-core score --profile enterprise

# Step 2: Execute progression if eligible
crm-core progress contact {contactId} --execute --reason "Score threshold met"

# Expected Output:
# {
#   "entityType": "contact",
#   "entityId": "uuid-123",
#   "progressionType": "contact_to_lead",
#   "eligible": true,
#   "executed": true,
#   "newEntityId": "lead-uuid-456",
#   "notifications": ["sales-team@company.com"]
# }

# Step 3: Verify lead created
curl http://localhost:3000/api/v1/leads/{leadId}

# Step 4: Check progression event logged
curl http://localhost:3000/api/v1/activities?entityType=contact&entityId={contactId}&type=progression
```

**Success Criteria**:
- [x] Lead created when contact score >= 60
- [x] Lead references original contact
- [x] BANT scores initialized from contact data
- [x] Progression event logged with audit trail
- [x] Contact status updated to 'qualified'

### Scenario 3: BANT Qualification and Opportunity Creation
**User Story**: Lead with complete BANT data automatically creates opportunity

```bash
# Step 1: Update BANT scores for existing lead
crm-core bant {leadId} \
  --budget 23 \
  --authority 25 \
  --need 38 \
  --timeline 20 \
  --source conversation \
  --confidence 90

# Expected: Total BANT score = 106 (exceeds 75 threshold)

# Step 2: Check opportunity progression eligibility
crm-core progress lead {leadId} --check-only

# Expected Output:
# {
#   "eligible": true,
#   "currentScore": 106,
#   "requiredScore": 75,
#   "progressionType": "lead_to_opportunity",
#   "nextSteps": ["Create opportunity", "Assign to sales rep"]
# }

# Step 3: Execute progression
crm-core progress lead {leadId} --execute --reason "BANT qualified"

# Step 4: Verify opportunity created
curl http://localhost:3000/api/v1/opportunities?leadId={leadId}
```

**Success Criteria**:
- [x] Opportunity created when BANT total >= 75
- [x] Estimated value calculated from lead data
- [x] Expected close date set based on timeline
- [x] Opportunity assigned to sales representative
- [x] Lead status updated to 'qualified'

### Scenario 4: Activity Logging and Audit Trail
**User Story**: All interactions and system events are logged for compliance

```bash
# Step 1: Create various activities
curl -X POST http://localhost:3000/api/v1/activities \
  -H "Content-Type: application/json" \
  -d '{
    "entityType": "lead",
    "entityId": "{leadId}",
    "type": "email",
    "title": "Follow-up email sent",
    "description": "Sent pricing information",
    "channel": "email",
    "direction": "outbound",
    "outcome": "positive"
  }'

# Step 2: Log score update activity (automatic)
crm-core score {contactId} --profile enterprise
# Should automatically create score_update activity

# Step 3: Verify audit trail
curl http://localhost:3000/api/v1/activities?entityType=lead&entityId={leadId}

# Step 4: Check progression events
curl http://localhost:3000/api/v1/activities?type=progression&entityId={leadId}
```

**Success Criteria**:
- [x] All user interactions logged as activities
- [x] System events (scoring, progression) logged automatically
- [x] Activities include proper metadata and timestamps
- [x] Audit trail maintains data integrity
- [x] Activities linked to correct entities

### Scenario 5: Configurable Business Model Profiles
**User Story**: Different scoring profiles produce different results for same contact

```bash
# Step 1: Create scoring profiles
curl -X POST http://localhost:3000/api/v1/scoring-profiles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Enterprise SaaS",
    "businessModel": "enterprise",
    "weights": {
      "companySize": {"enterprise": 30, "large": 20, "medium": 10},
      "industry": {"technology": 25, "finance": 20},
      "fundingStage": {"growth": 15, "series_c": 12}
    }
  }'

curl -X POST http://localhost:3000/api/v1/scoring-profiles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Startup Focus",
    "businessModel": "startup",
    "weights": {
      "companySize": {"startup": 30, "small": 25, "medium": 15},
      "fundingStage": {"seed": 25, "series_a": 20, "series_b": 15}
    }
  }'

# Step 2: Score same contact with different profiles
echo '{contact_data}' | crm-core score --profile {enterpriseProfileId}
echo '{contact_data}' | crm-core score --profile {startupProfileId}

# Expected: Different scores reflecting profile preferences
```

**Success Criteria**:
- [x] Multiple scoring profiles can be created
- [x] Same contact scores differently with different profiles
- [x] Business model weights applied correctly
- [x] Profile configuration persisted and retrievable
- [x] Default profile used when none specified

### Scenario 6: Multi-Tenant Data Isolation
**User Story**: Data is properly isolated between different tenants

```bash
# Step 1: Create contacts for different tenants
# (Tenant ID determined by authentication context)

# Tenant A
export YUZU_TENANT_ID=tenant-a-uuid
crm-core create-contact --data '{contact_data_a}'

# Tenant B
export YUZU_TENANT_ID=tenant-b-uuid
crm-core create-contact --data '{contact_data_b}'

# Step 2: Verify data isolation
export YUZU_TENANT_ID=tenant-a-uuid
curl http://localhost:3000/api/v1/contacts
# Should only return Tenant A contacts

export YUZU_TENANT_ID=tenant-b-uuid
curl http://localhost:3000/api/v1/contacts
# Should only return Tenant B contacts

# Step 3: Verify cross-tenant access blocked
export YUZU_TENANT_ID=tenant-a-uuid
curl http://localhost:3000/api/v1/contacts/{tenant-b-contact-id}
# Expected: HTTP 404 (Not Found)
```

**Success Criteria**:
- [x] All data includes tenantId field
- [x] API queries filter by tenantId automatically
- [x] Cross-tenant data access blocked
- [x] CLI commands respect tenant context
- [x] Database constraints enforce isolation

## Performance Validation

### Response Time Testing
```bash
# Test API response times
time curl http://localhost:3000/api/v1/contacts
# Expected: < 200ms

# Test scoring performance
time echo '{contact_data}' | crm-core score --profile enterprise
# Expected: < 500ms

# Test bulk operations
time crm-core validate contact --all
# Expected: Reasonable for data volume
```

### Database Performance
```bash
# Check query performance
npm run db:analyze

# Monitor during load testing
npm run test:load

# Expected: Queries use proper indexes, no table scans
```

## Integration Testing

### CLI Integration
```bash
# Test CLI commands return proper exit codes
crm-core score --invalid-option; echo $?
# Expected: Exit code 2 (validation error)

# Test CLI JSON output is valid
crm-core score '{valid_data}' | jq .
# Expected: Valid JSON parsing

# Test CLI human output is readable
crm-core score '{valid_data}' --format human
# Expected: Formatted, colored output
```

### API Integration
```bash
# Test API error handling
curl -X POST http://localhost:3000/api/v1/contacts \
  -H "Content-Type: application/json" \
  -d '{invalid_json}'
# Expected: HTTP 400 with error details

# Test authentication
curl http://localhost:3000/api/v1/contacts
# Expected: HTTP 401 (Unauthorized)

# Test rate limiting
for i in {1..100}; do curl http://localhost:3000/api/v1/contacts; done
# Expected: HTTP 429 after threshold
```

## Cleanup

### Reset Test Environment
```bash
# Clear test data
npm run test:cleanup

# Reset database to clean state
npm run db:reset
npm run db:seed

# Clear CLI cache
rm -rf ~/.cache/yuzu-crm
```

## Troubleshooting

### Common Issues
1. **Database connection errors**: Check PostgreSQL is running and credentials are correct
2. **Permission errors**: Verify API authentication tokens are valid
3. **Score calculation errors**: Ensure scoring profile exists and is valid
4. **CLI command not found**: Verify package is built and linked properly

### Debug Mode
```bash
# Enable debug logging
export YUZU_DEBUG=true
export YUZU_LOG_LEVEL=debug

# Run commands with verbose output
crm-core score '{data}' --verbose

# Check application logs
tail -f logs/crm-api.log
```

## Success Validation Checklist

- [ ] All 6 validation scenarios pass
- [ ] API response times under 200ms
- [ ] CLI commands work correctly
- [ ] Database queries optimized
- [ ] Multi-tenant isolation verified
- [ ] Audit trails complete
- [ ] Error handling robust
- [ ] Documentation complete

When all scenarios pass, the CRM foundation system is ready for production deployment.