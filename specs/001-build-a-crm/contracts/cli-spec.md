# CLI Interface Specifications

**Constitutional Requirement**: All libraries MUST expose functionality via CLI following text in/out protocol

## @yuzu/crm-core CLI

### Command Structure
```bash
crm-core <command> [options] [input]
```

### Input/Output Protocol
- **Input**: stdin, command arguments, or file paths
- **Output**: stdout (JSON or human-readable)
- **Errors**: stderr with structured error messages
- **Exit codes**: 0 (success), 1 (error), 2 (validation error)

### Core Commands

#### Score Calculation
```bash
# Calculate lead score for contact data
crm-core score [options] <contact-data>

# Examples
echo '{"company": "Acme Corp", "employees": 100}' | crm-core score --profile enterprise
crm-core score --file contact.json --profile startup --format human
crm-core score --contact-id "uuid" --output-file score.json

# Options
--profile <id>          Scoring profile ID (required)
--format <json|human>   Output format (default: json)
--file <path>          Input file path
--contact-id <id>      Score existing contact
--output-file <path>   Write output to file
--verbose              Include detailed score breakdown

# Input Schema (JSON)
{
  "companyInfo": {
    "name": "string",
    "domain": "string",
    "industry": "string",
    "employeeCount": "number"
  },
  "contactInfo": {
    "firstName": "string",
    "lastName": "string",
    "title": "string",
    "email": "string?"
  },
  "enrichmentData": "object?"
}

# Output Schema (JSON)
{
  "score": "number",
  "confidence": "number",
  "factors": {
    "companySize": "number",
    "industry": "number",
    "role": "number",
    "behavioral": "number"
  },
  "recommendations": ["string"],
  "threshold": {
    "current": "number",
    "required": "number",
    "progressionEligible": "boolean"
  }
}

# Human Output
Contact Score: 85/100 (High Priority)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Company Size:     25/30 (Enterprise, 500+ employees)
Industry Match:   20/25 (Technology - High fit)
Role Authority:   15/20 (VP level - Good authority)
Behavioral:       25/25 (High engagement signals)

Progression: ✅ Eligible for Lead (threshold: 60)
Next Steps:
  • Schedule qualification call
  • Update BANT information
  • Assign to sales representative
```

#### Progression Evaluation
```bash
# Evaluate entity for progression
crm-core progress [options] <entity-type> <entity-id>

# Examples
crm-core progress contact uuid-123 --check-only
crm-core progress lead uuid-456 --execute --reason "BANT qualified"
crm-core progress --file batch-contacts.json --dry-run

# Options
--check-only           Only evaluate, don't execute progression
--execute             Execute progression if eligible
--dry-run             Simulate progression (no changes)
--reason <text>       Reason for manual progression
--force               Override threshold requirements
--notify <emails>     Send notifications to specified emails

# Output Schema
{
  "entityType": "contact|lead",
  "entityId": "string",
  "progressionType": "contact_to_lead|lead_to_opportunity",
  "eligible": "boolean",
  "currentScore": "number",
  "requiredScore": "number",
  "missingRequirements": ["string"],
  "executed": "boolean",
  "newEntityId": "string?",
  "notifications": ["string"]
}
```

#### BANT Management
```bash
# Update BANT scores for leads
crm-core bant [options] <lead-id>

# Examples
crm-core bant uuid-123 --budget 20 --authority 25 --need 35 --timeline 15
echo '{"budget": 20, "need": 30}' | crm-core bant uuid-123 --partial
crm-core bant uuid-123 --interactive

# Options
--budget <0-25>       Budget score
--authority <0-25>    Authority score
--need <0-40>        Need score
--timeline <0-25>    Timeline score
--partial            Allow partial updates
--interactive        Interactive prompt mode
--source <source>    Data source (conversation|enrichment|manual|email)
--confidence <0-100> Confidence level
--evidence <text>    Supporting evidence

# Interactive Mode
? Budget qualification (0-25): 20
? Evidence: "Confirmed $50k budget allocated"
? Authority level (0-25): 25
? Evidence: "Speaking with VP of Sales"
? Need assessment (0-40): 35
? Evidence: "Struggling with current solution"
? Timeline urgency (0-25): 15
? Evidence: "Evaluating Q1 implementation"

Updated BANT Scores:
Budget:    20/25 (Strong)
Authority: 25/25 (Decision Maker)
Need:      35/40 (High Need)
Timeline:  15/25 (Moderate Urgency)
Total:     95/100 ✅ Opportunity Eligible
```

#### Data Validation
```bash
# Validate data integrity and relationships
crm-core validate [options] <entity-type> [entity-id]

# Examples
crm-core validate contact uuid-123
crm-core validate lead --all --fix-errors
crm-core validate opportunity --schema-only
crm-core validate --database-check

# Options
--all                 Validate all entities of type
--schema-only         Only validate schema compliance
--relationships       Check referential integrity
--fix-errors          Automatically fix correctable errors
--database-check      Validate database constraints
--export-errors       Export validation errors to file

# Output Schema
{
  "entityType": "string",
  "entityId": "string?",
  "valid": "boolean",
  "errors": [
    {
      "field": "string",
      "message": "string",
      "severity": "error|warning|info",
      "fixable": "boolean"
    }
  ],
  "fixesApplied": ["string"],
  "summary": {
    "totalChecked": "number",
    "errorsFound": "number",
    "warningsFound": "number",
    "fixesApplied": "number"
  }
}
```

#### Configuration Management
```bash
# Manage scoring profiles and configuration
crm-core config [options] <command>

# Examples
crm-core config list-profiles
crm-core config create-profile --name "Custom SaaS" --model custom
crm-core config update-profile uuid-123 --file profile.json
crm-core config export --profile uuid-123 --output profile.json
crm-core config validate-profile --file profile.json

# Subcommands
list-profiles          List all scoring profiles
create-profile         Create new scoring profile
update-profile         Update existing profile
delete-profile         Delete scoring profile
export                 Export profile configuration
import                 Import profile configuration
validate-profile       Validate profile configuration
set-default           Set default profile for tenant
```

### Error Handling

#### Error Output Format
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid contact data provided",
    "details": {
      "field": "email",
      "value": "invalid-email",
      "expected": "valid email format"
    },
    "suggestion": "Please provide a valid email address"
  },
  "timestamp": "2025-09-20T10:30:00Z"
}
```

#### Exit Codes
- `0`: Success
- `1`: General error
- `2`: Validation error
- `3`: Authentication error
- `4`: Authorization error
- `5`: Network/connectivity error
- `6`: Data not found error

### Environment Variables
```bash
# Configuration
YUZU_DATABASE_URL=postgresql://...
YUZU_API_BASE_URL=https://api.yuzu.dev
YUZU_TENANT_ID=uuid
YUZU_API_KEY=secret

# Debugging
YUZU_DEBUG=true
YUZU_LOG_LEVEL=debug|info|warn|error
YUZU_LOG_FORMAT=json|text

# CLI Behavior
YUZU_CLI_NO_COLOR=true
YUZU_CLI_OUTPUT_FORMAT=json|human
YUZU_CLI_TIMEOUT=30000
```

## @yuzu/lead-enrichment CLI

### Command Structure
```bash
lead-enrichment <command> [options] [input]
```

### Core Commands

#### Company Enrichment (Placeholder)
```bash
# Enrich company data (placeholder implementation)
lead-enrichment enrich [options] <company-identifier>

# Examples
lead-enrichment enrich --domain "acme.com"
lead-enrichment enrich --company "Acme Corporation"
echo '{"domain": "acme.com"}' | lead-enrichment enrich --format json

# Options
--domain <domain>     Company domain
--company <name>      Company name
--format <json|human> Output format
--confidence <0-100>  Minimum confidence threshold

# Placeholder Output
{
  "enrichmentStatus": "placeholder",
  "message": "Lead enrichment service is not yet implemented",
  "providedInput": "...",
  "plannedFeatures": [
    "Company data enrichment",
    "Contact information discovery",
    "Technology stack detection",
    "Funding and growth metrics"
  ]
}
```

### Testing CLI Interfaces

#### Contract Tests for CLI
```typescript
// Test CLI command execution and output format
describe('CRM Core CLI', () => {
  test('score command returns valid JSON output', async () => {
    const input = { /* valid contact data */ };
    const result = await execCLI('crm-core score --profile enterprise', input);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toMatchSchema(scoreOutputSchema);
    expect(result.stderr).toBe('');
  });

  test('progress command validates entity existence', async () => {
    const result = await execCLI('crm-core progress contact invalid-uuid');

    expect(result.exitCode).toBe(6); // Data not found
    expect(result.stderr).toContain('Contact not found');
  });

  test('validate command checks data integrity', async () => {
    const result = await execCLI('crm-core validate contact --all');

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toMatchSchema(validationOutputSchema);
  });
});
```

### CLI Documentation Generation
```bash
# Generate help documentation
crm-core --help
crm-core score --help
crm-core progress --help

# Generate man pages
crm-core --man
man crm-core

# Generate completion scripts
crm-core completion bash > /etc/bash_completion.d/crm-core
crm-core completion zsh > ~/.zsh/completions/_crm-core
```

This CLI specification ensures constitutional compliance while providing powerful debugging, testing, and operational capabilities for the CRM system.