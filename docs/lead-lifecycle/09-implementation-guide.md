# Implementation Guide

Complete development roadmap for implementing the Lead Lifecycle Management system with AI-powered automatic progression capabilities.

## Overview

This guide provides a step-by-step implementation plan, technical requirements, and deliverables for building the complete lead lifecycle system. The implementation is designed to be modular and can be rolled out in phases.

## Project Structure

```bash
packages/core/src/services/lead-lifecycle/
├── index.ts                    # Main exports
├── lead-lifecycle.types.ts     # TypeScript interfaces
├── progression-rules.ts        # Business logic rules
├── scoring-profiles.ts         # Configurable scoring logic
└── lead-lifecycle.service.ts   # Main service implementation

packages/database/migrations/
├── 001_lead_lifecycle_schema.sql
├── 002_scoring_profiles.sql
└── 003_analytics_views.sql

packages/ai-agent/src/
├── base/
│   └── base-conversation-agent.ts  # Enhanced base class
├── interfaces/
│   └── lead-progression.interface.ts
└── services/
    └── progression-context.service.ts
```

## Phase 1: Core Infrastructure (Week 1-2)

### Database Setup

```sql
-- Migration: 001_lead_lifecycle_schema.sql
-- Extended contacts table
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS
  enrichment_data JSONB,
  source_details JSONB,
  status VARCHAR(50) DEFAULT 'contact';

-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID NOT NULL REFERENCES contacts(id),
  score INTEGER NOT NULL DEFAULT 0,
  qualification_status VARCHAR(50) DEFAULT 'unqualified',
  bant_budget BOOLEAN DEFAULT false,
  bant_authority BOOLEAN DEFAULT false,
  bant_need BOOLEAN DEFAULT false,
  bant_timeline BOOLEAN DEFAULT false,
  ai_insights JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create opportunities table
CREATE TABLE IF NOT EXISTS opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES leads(id),
  estimated_value DECIMAL(12,2),
  close_probability INTEGER DEFAULT 50,
  expected_close_date DATE,
  stage VARCHAR(50) DEFAULT 'discovery',
  deal_details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_leads_contact_id ON leads(contact_id);
CREATE INDEX IF NOT EXISTS idx_leads_score ON leads(score DESC);
CREATE INDEX IF NOT EXISTS idx_opportunities_lead_id ON opportunities(lead_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_value ON opportunities(estimated_value DESC);
```

### Core Service Implementation

```typescript
// packages/core/src/services/lead-lifecycle/lead-lifecycle.service.ts
export class LeadLifecycleService implements ILeadLifecycleService {
  constructor(
    private db: Database,
    private companyId: string,
    private scoringService: ScoringService,
    private rulesEngine: ProgressionRulesEngine
  ) {}

  async progressContactToLead(
    contactId: string,
    context: ProgressionContext
  ): Promise<Lead | null> {
    const contact = await this.db.contacts.findById(contactId);
    if (!contact) throw new Error('Contact not found');

    // Check if already a lead
    const existingLead = await this.db.leads.findByContactId(contactId);
    if (existingLead) return existingLead;

    // Evaluate progression rules
    const canProgress = await this.rulesEngine.evaluateContactToLead(contact, context);
    if (!canProgress) return null;

    // Calculate initial score
    const score = await this.scoringService.calculateLeadScore(contact, context);

    // Create lead
    const lead = await this.db.leads.create({
      contactId,
      score,
      qualificationStatus: 'unqualified',
      aiInsights: context.aiInsights,
      createdAt: new Date()
    });

    // Update contact status
    await this.db.contacts.update(contactId, { status: 'lead' });

    // Log activity
    await this.logActivity({
      contactId,
      type: 'lead_progression',
      status: 'completed',
      metadata: { score, progressionReason: context.progressionReason }
    });

    return lead;
  }

  async progressLeadToOpportunity(
    leadId: string,
    context: OpportunityContext
  ): Promise<Opportunity | null> {
    const lead = await this.db.leads.findById(leadId);
    if (!lead) throw new Error('Lead not found');

    // Check BANT qualification
    const bantQualified = await this.rulesEngine.evaluateBANT(lead, context);
    if (!bantQualified) return null;

    // Create opportunity
    const opportunity = await this.db.opportunities.create({
      leadId,
      estimatedValue: context.estimatedValue,
      closeProbability: context.closeProbability || 50,
      expectedCloseDate: context.expectedCloseDate,
      stage: 'discovery',
      dealDetails: context.dealDetails,
      createdAt: new Date()
    });

    // Update lead qualification status
    await this.db.leads.update(leadId, {
      qualificationStatus: 'qualified',
      bantBudget: bantQualified.budget,
      bantAuthority: bantQualified.authority,
      bantNeed: bantQualified.need,
      bantTimeline: bantQualified.timeline
    });

    // Update contact status
    await this.db.contacts.update(lead.contactId, { status: 'opportunity' });

    return opportunity;
  }
}
```

### Deliverables Week 1-2
- [ ] Database migrations executed
- [ ] Core `LeadLifecycleService` implemented
- [ ] `ProgressionRulesEngine` business logic
- [ ] `ScoringService` implementation
- [ ] Unit tests for core progression logic
- [ ] Initial documentation

## Phase 2: AI Agent Integration (Week 3)

### Base Agent Enhancement

```typescript
// packages/ai-agent/src/base/base-conversation-agent.ts
export abstract class BaseConversationAgent implements ILeadProgressionCapable {
  protected lifecycleService: LeadLifecycleService;
  protected contextService: ProgressionContextService;

  constructor(
    config: AgentConfig,
    lifecycleService: LeadLifecycleService,
    contextService: ProgressionContextService
  ) {
    super(config);
    this.lifecycleService = lifecycleService;
    this.contextService = contextService;
  }

  async processMessage(request: ConversationRequest): Promise<ConversationResponse> {
    const startTime = Date.now();

    try {
      // 1. Process the message normally
      const response = await this.handleMessage(request);

      // 2. Analyze for progression opportunities
      const analysis = await this.analyzeForProgression(request, response);

      // 3. Evaluate lead progression
      const progressionResult = await this.evaluateLeadProgression(
        request.conversationId,
        analysis
      );

      // 4. Log progression activities
      if (progressionResult.progressions.length > 0) {
        await this.logProgressionEvents(progressionResult);
      }

      return {
        ...response,
        metadata: {
          ...response.metadata,
          progressionEvents: progressionResult,
          processingTime: Date.now() - startTime
        }
      };
    } catch (error) {
      console.error('Agent processing error:', error);
      throw error;
    }
  }

  async evaluateLeadProgression(
    conversationId: string,
    analysis: MessageAnalysis
  ): Promise<ProgressionResult> {
    const context = await this.contextService.getContext(conversationId);
    const contact = await this.getContactFromConversation(conversationId);

    const progressions: ProgressionEvent[] = [];

    // Check contact → lead progression
    if (contact.status === 'contact' && analysis.leadIndicators.length > 0) {
      const progressionContext: ProgressionContext = {
        source: 'ai_conversation',
        aiInsights: analysis.insights,
        progressionReason: analysis.leadIndicators.join(', '),
        agentType: this.config.type,
        conversationData: context
      };

      const lead = await this.lifecycleService.progressContactToLead(
        contact.id,
        progressionContext
      );

      if (lead) {
        progressions.push({
          type: 'contact_to_lead',
          fromId: contact.id,
          toId: lead.id,
          timestamp: new Date(),
          confidence: analysis.confidence
        });
      }
    }

    // Check lead → opportunity progression
    if (contact.status === 'lead' && analysis.opportunityIndicators.length > 0) {
      const lead = await this.db.leads.findByContactId(contact.id);
      if (lead) {
        const opportunityContext: OpportunityContext = {
          estimatedValue: analysis.estimatedValue,
          closeProbability: analysis.closeProbability,
          expectedCloseDate: analysis.expectedCloseDate,
          dealDetails: analysis.dealDetails,
          bantEvidence: analysis.bantEvidence
        };

        const opportunity = await this.lifecycleService.progressLeadToOpportunity(
          lead.id,
          opportunityContext
        );

        if (opportunity) {
          progressions.push({
            type: 'lead_to_opportunity',
            fromId: lead.id,
            toId: opportunity.id,
            timestamp: new Date(),
            confidence: analysis.confidence
          });
        }
      }
    }

    return {
      conversationId,
      progressions,
      analysis,
      recommendations: this.generateRecommendations(analysis)
    };
  }

  protected abstract analyzeForProgression(
    request: ConversationRequest,
    response: ConversationResponse
  ): Promise<MessageAnalysis>;
}
```

### SPIN Sales Agent Implementation

```typescript
// Example implementation for SpinSalesAgent
export class SpinSalesAgent extends BaseConversationAgent {
  protected async analyzeForProgression(
    request: ConversationRequest,
    response: ConversationResponse
  ): Promise<MessageAnalysis> {
    const message = request.message.toLowerCase();
    const context = await this.contextService.getContext(request.conversationId);

    // Analyze for lead indicators
    const leadIndicators: string[] = [];
    if (message.includes('interested') || message.includes('tell me more')) {
      leadIndicators.push('expressed_interest');
    }
    if (message.includes('budget') || message.includes('price')) {
      leadIndicators.push('budget_discussion');
    }
    if (message.includes('decision') || message.includes('choose')) {
      leadIndicators.push('decision_authority');
    }

    // Analyze for opportunity indicators
    const opportunityIndicators: string[] = [];
    if (message.includes('when can we start') || message.includes('implementation')) {
      opportunityIndicators.push('timeline_urgency');
    }
    if (message.includes('proposal') || message.includes('quote')) {
      opportunityIndicators.push('proposal_request');
    }

    // BANT evidence collection
    const bantEvidence = {
      budget: this.extractBudgetEvidence(message, context),
      authority: this.extractAuthorityEvidence(message, context),
      need: this.extractNeedEvidence(message, context),
      timeline: this.extractTimelineEvidence(message, context)
    };

    return {
      leadIndicators,
      opportunityIndicators,
      bantEvidence,
      confidence: this.calculateConfidence(leadIndicators, opportunityIndicators),
      insights: this.generateInsights(message, context),
      estimatedValue: this.estimateValue(message, context),
      currentPhase: this.determineSpinPhase(message, context)
    };
  }

  private extractBudgetEvidence(message: string, context: any): BANTEvidence {
    // Implementation for budget evidence extraction
    if (message.includes('budget') || message.includes('price range')) {
      return {
        confirmed: true,
        evidence: 'Budget discussion initiated',
        confidence: 0.8
      };
    }
    return { confirmed: false, confidence: 0 };
  }

  // Additional BANT extraction methods...
}
```

### Deliverables Week 3
- [ ] Enhanced `BaseConversationAgent` with progression capabilities
- [ ] `ILeadProgressionCapable` interface implemented
- [ ] Updated `SpinSalesAgent` to inherit from base class
- [ ] `ProgressionContextService` for conversation context
- [ ] Integration tests for agent progression
- [ ] Agent performance monitoring setup

## Phase 3: Multi-Agent Support (Week 4)

### Agent-Specific Configurations

```typescript
// packages/core/src/services/lead-lifecycle/agent-configs.ts
export const AGENT_PROGRESSION_CONFIGS: Record<string, ProgressionConfig> = {
  'healthcare-sales': {
    contactToLeadThreshold: 15, // Lower threshold for healthcare
    leadToOpportunityThreshold: 60,
    scoringWeights: {
      industry: 0.3,
      companySize: 0.2,
      engagement: 0.3,
      budget: 0.2
    },
    customRules: [
      'prioritize_compliance_discussions',
      'fast_track_on_patient_safety_mentions'
    ]
  },
  'developer-tools': {
    contactToLeadThreshold: 25,
    leadToOpportunityThreshold: 70,
    scoringWeights: {
      technicalQuestions: 0.4,
      githubActivity: 0.2,
      companySize: 0.2,
      engagement: 0.2
    },
    customRules: [
      'technical_evaluation_required',
      'demo_environment_access'
    ]
  },
  'enterprise-sales': {
    contactToLeadThreshold: 30,
    leadToOpportunityThreshold: 80,
    scoringWeights: {
      companySize: 0.4,
      budget: 0.3,
      authority: 0.2,
      timeline: 0.1
    },
    customRules: [
      'security_review_required',
      'multi_stakeholder_validation'
    ]
  }
};
```

### Dynamic Agent Registration

```typescript
// packages/ai-agent/src/services/agent-registry.ts
export class AgentRegistry {
  private agents: Map<string, BaseConversationAgent> = new Map();
  private progressionConfigs: Map<string, ProgressionConfig> = new Map();

  registerAgent(
    agentType: string,
    agent: BaseConversationAgent,
    progressionConfig: ProgressionConfig
  ): void {
    this.agents.set(agentType, agent);
    this.progressionConfigs.set(agentType, progressionConfig);

    // Configure agent with progression settings
    agent.setProgressionConfig(progressionConfig);
  }

  async processMessage(
    agentType: string,
    request: ConversationRequest
  ): Promise<ConversationResponse> {
    const agent = this.agents.get(agentType);
    if (!agent) {
      throw new Error(`Agent type ${agentType} not registered`);
    }

    return agent.processMessage(request);
  }

  getProgressionMetrics(agentType: string): ProgressionMetrics {
    const config = this.progressionConfigs.get(agentType);
    return this.calculateMetrics(agentType, config);
  }
}
```

### Deliverables Week 4
- [ ] Agent-specific progression configurations
- [ ] Dynamic agent registration system
- [ ] Custom scoring profiles per agent type
- [ ] E2E tests with multiple agent types
- [ ] Performance testing and optimization
- [ ] Agent performance comparison dashboard

## Phase 4: Advanced Features (Week 5)

### Scoring Profiles Management

```typescript
// packages/core/src/services/lead-lifecycle/scoring-profiles.service.ts
export class ScoringProfilesService {
  async createProfile(profile: ScoringProfile): Promise<ScoringProfile> {
    const validatedProfile = await this.validateProfile(profile);
    return this.db.scoringProfiles.create(validatedProfile);
  }

  async updateProfile(id: string, updates: Partial<ScoringProfile>): Promise<ScoringProfile> {
    const existing = await this.db.scoringProfiles.findById(id);
    const merged = { ...existing, ...updates };
    const validated = await this.validateProfile(merged);
    return this.db.scoringProfiles.update(id, validated);
  }

  async testProfile(profileId: string, testData: TestDataSet): Promise<ProfileTestResults> {
    const profile = await this.db.scoringProfiles.findById(profileId);
    const results = await this.runTestScenarios(profile, testData);
    return results;
  }

  private async validateProfile(profile: ScoringProfile): Promise<ScoringProfile> {
    // Validate weights sum to 100%
    const totalWeight = Object.values(profile.weights).reduce((sum, weight) => sum + weight, 0);
    if (Math.abs(totalWeight - 1.0) > 0.01) {
      throw new Error('Scoring weights must sum to 100%');
    }

    // Validate thresholds
    if (profile.contactToLeadThreshold >= profile.leadToOpportunityThreshold) {
      throw new Error('Lead threshold must be lower than opportunity threshold');
    }

    return profile;
  }
}
```

### Analytics Integration

```typescript
// packages/core/src/services/analytics/progression-analytics.service.ts
export class ProgressionAnalyticsService {
  async getConversionFunnel(
    dateRange: DateRange,
    filters?: AnalyticsFilters
  ): Promise<ConversionFunnel> {
    const sql = `
      WITH progression_data AS (
        SELECT
          c.id as contact_id,
          c.created_at as contact_time,
          l.created_at as lead_time,
          o.created_at as opportunity_time,
          l.score as lead_score,
          o.estimated_value
        FROM contacts c
        LEFT JOIN leads l ON c.id = l.contact_id
        LEFT JOIN opportunities o ON l.id = o.lead_id
        WHERE c.created_at BETWEEN $1 AND $2
      )
      SELECT
        COUNT(*) as total_contacts,
        COUNT(lead_time) as total_leads,
        COUNT(opportunity_time) as total_opportunities,
        AVG(lead_score) as avg_lead_score,
        SUM(estimated_value) as total_pipeline_value
      FROM progression_data
    `;

    const result = await this.db.query(sql, [dateRange.start, dateRange.end]);
    return this.formatConversionFunnel(result[0]);
  }

  async getAgentPerformance(
    agentType?: string,
    dateRange?: DateRange
  ): Promise<AgentPerformanceReport[]> {
    // Implementation for agent performance analysis
    const reports = await this.analyzeAgentMetrics(agentType, dateRange);
    return reports;
  }
}
```

### Deliverables Week 5
- [ ] Advanced scoring profiles management
- [ ] A/B testing framework for progression rules
- [ ] Real-time analytics dashboard
- [ ] Performance alerts and notifications
- [ ] ROI calculation and reporting
- [ ] Integration with external BI tools

## Phase 5: Production Deployment (Week 6)

### Deployment Checklist

```typescript
// deployment/scripts/production-deployment.ts
export class ProductionDeployment {
  async deploy(): Promise<DeploymentResult> {
    const checks = [
      () => this.validateDatabaseConnections(),
      () => this.runDatabaseMigrations(),
      () => this.validateAgentConfigurations(),
      () => this.setupMonitoring(),
      () => this.configureAlerting(),
      () => this.runSmokeTests(),
      () => this.setupBackups(),
      () => this.documentFallbackProcedures()
    ];

    for (const check of checks) {
      const result = await check();
      if (!result.success) {
        throw new Error(`Deployment failed: ${result.error}`);
      }
    }

    return { success: true, deployedAt: new Date() };
  }
}
```

### Monitoring Setup

```bash
# docker-compose.monitoring.yml
version: '3.8'
services:
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - ./monitoring/grafana/dashboards:/var/lib/grafana/dashboards

  alertmanager:
    image: prom/alertmanager
    ports:
      - "9093:9093"
    volumes:
      - ./monitoring/alertmanager.yml:/etc/alertmanager/alertmanager.yml
```

### Deliverables Week 6
- [ ] Production database migrations
- [ ] Lead Lifecycle Service deployed
- [ ] All agents updated with progression capabilities
- [ ] Monitoring dashboard configured
- [ ] Sales team training completed
- [ ] Fallback procedures documented
- [ ] Performance benchmarks established
- [ ] Go-live successful

## Success Metrics

### Technical Metrics
- **System Performance**: < 500ms response time for progression evaluations
- **Accuracy**: > 85% accuracy in lead scoring predictions
- **Reliability**: 99.9% uptime for progression services
- **Scalability**: Handle 10,000+ conversations per day

### Business Metrics
- **Conversion Improvement**: 25% increase in lead-to-opportunity conversion
- **Time Reduction**: 80% reduction in manual lead processing time
- **Quality Improvement**: 90% of AI-qualified leads confirmed by sales team
- **ROI**: Positive ROI within 3 months of deployment

## Risk Mitigation

### Technical Risks
1. **Database Performance**: Implement proper indexing and query optimization
2. **AI Accuracy**: Continuous model training and feedback loops
3. **System Integration**: Comprehensive testing and fallback mechanisms
4. **Scalability**: Load testing and horizontal scaling capabilities

### Business Risks
1. **Sales Team Adoption**: Comprehensive training and change management
2. **Lead Quality**: Regular calibration sessions with sales team
3. **Customer Experience**: Maintain human oversight and intervention capabilities
4. **Compliance**: Ensure GDPR and data privacy compliance

## Support & Maintenance

### Ongoing Activities
- Weekly performance reviews
- Monthly scoring model updates
- Quarterly business rule adjustments
- Annual system architecture reviews

### Documentation Requirements
- Technical documentation for developers
- User guides for sales teams
- Troubleshooting guides for support
- API documentation for integrations

## Next Steps After Implementation

1. **Phase 6: Advanced AI Features**
   - Predictive analytics for deal closure probability
   - Automated next-best-action recommendations
   - Dynamic conversation flow optimization

2. **Phase 7: Integration Expansion**
   - CRM system integrations (Salesforce, HubSpot)
   - Marketing automation platform connections
   - Third-party data enrichment services

3. **Phase 8: Intelligence Layer**
   - Machine learning for conversation outcome prediction
   - Natural language processing for sentiment analysis
   - Automated competitive intelligence gathering

The Lead Lifecycle Management system provides a solid foundation for AI-powered sales automation that can evolve and improve over time based on real-world usage and feedback.