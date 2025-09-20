# Analytics & Monitoring

Comprehensive metrics and monitoring for the Lead Lifecycle Management system to track performance, identify bottlenecks, and optimize conversion rates.

## Overview

The analytics system provides real-time insights into lead progression, agent performance, and business outcomes. All metrics are designed to be actionable and directly tied to business value.

## Core Metrics

### Progression Metrics

```typescript
export interface ProgressionMetrics {
  // Conversion rates
  contactToLeadRate: number;      // % of contacts that become leads
  leadToOpportunityRate: number;  // % of leads that become opportunities
  overallConversionRate: number;  // % of contacts that become opportunities

  // Timing metrics
  averageTimeToLead: number;      // hours from contact to lead
  averageTimeToOpportunity: number; // hours from lead to opportunity

  // Quality metrics
  averageLeadScore: number;       // average score at lead creation
  averageOpportunityValue: number; // average estimated deal value

  // Volume metrics
  dailyContactVolume: number;
  dailyLeadVolume: number;
  dailyOpportunityVolume: number;

  // Agent performance
  agentResponseTime: number;      // average minutes to first response
  agentEngagementRate: number;    // % of contacts that engage with agent
  agentQualificationAccuracy: number; // % of auto-qualified leads confirmed by sales
}
```

### Agent Performance Metrics

```typescript
export interface AgentMetrics {
  agentId: string;
  agentType: string;

  // Engagement metrics
  totalConversations: number;
  averageConversationLength: number; // number of messages
  engagementRate: number;           // % who respond beyond initial contact

  // Qualification metrics
  leadsGenerated: number;
  qualificationRate: number;       // % of conversations that become leads
  averageLeadScore: number;

  // Quality metrics
  salesConfirmationRate: number;   // % of AI leads confirmed by sales team
  falsePositiveRate: number;       // % of AI leads rejected by sales team

  // Timing
  averageResponseTime: number;     // minutes
  conversationCompletionRate: number; // % of started conversations completed
}
```

## Analytics Queries

### Daily Progression Report

```sql
-- Daily progression metrics
WITH daily_metrics AS (
  SELECT
    DATE(created_at) as date,
    COUNT(*) as total_contacts,
    COUNT(CASE WHEN status = 'lead' THEN 1 END) as leads_created,
    COUNT(CASE WHEN status = 'opportunity' THEN 1 END) as opportunities_created
  FROM contacts
  WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
  GROUP BY DATE(created_at)
)
SELECT
  date,
  total_contacts,
  leads_created,
  opportunities_created,
  ROUND(leads_created::float / total_contacts * 100, 2) as contact_to_lead_rate,
  ROUND(opportunities_created::float / leads_created * 100, 2) as lead_to_opportunity_rate
FROM daily_metrics
ORDER BY date DESC;
```

### Agent Performance Comparison

```sql
-- Agent performance over last 30 days
SELECT
  a.type as agent_type,
  COUNT(DISTINCT c.id) as conversations,
  COUNT(DISTINCT l.id) as leads_generated,
  ROUND(COUNT(DISTINCT l.id)::float / COUNT(DISTINCT c.id) * 100, 2) as conversion_rate,
  AVG(l.score) as avg_lead_score,
  AVG(EXTRACT(EPOCH FROM (l.created_at - c.created_at))/3600) as avg_hours_to_lead
FROM activities a
JOIN contacts c ON a.contact_id = c.id
LEFT JOIN leads l ON c.id = l.contact_id
WHERE a.created_at >= CURRENT_DATE - INTERVAL '30 days'
  AND a.type = 'conversation'
GROUP BY a.type
ORDER BY conversion_rate DESC;
```

### Conversion Funnel Analysis

```sql
-- Conversion funnel with timing
WITH funnel_data AS (
  SELECT
    c.id as contact_id,
    c.created_at as contact_time,
    l.created_at as lead_time,
    o.created_at as opportunity_time,
    l.score as lead_score,
    o.estimated_value as opportunity_value
  FROM contacts c
  LEFT JOIN leads l ON c.id = l.contact_id
  LEFT JOIN opportunities o ON l.id = o.lead_id
  WHERE c.created_at >= CURRENT_DATE - INTERVAL '7 days'
)
SELECT
  COUNT(*) as total_contacts,
  COUNT(lead_time) as total_leads,
  COUNT(opportunity_time) as total_opportunities,
  ROUND(COUNT(lead_time)::float / COUNT(*) * 100, 2) as contact_to_lead_rate,
  ROUND(COUNT(opportunity_time)::float / COUNT(lead_time) * 100, 2) as lead_to_opportunity_rate,
  AVG(EXTRACT(EPOCH FROM (lead_time - contact_time))/3600) as avg_hours_to_lead,
  AVG(EXTRACT(EPOCH FROM (opportunity_time - lead_time))/3600) as avg_hours_to_opportunity
FROM funnel_data;
```

## Real-Time Dashboard

### Key Performance Indicators (KPIs)

```typescript
export interface LiveKPIs {
  // Today's numbers
  todayContacts: number;
  todayLeads: number;
  todayOpportunities: number;
  todayRevenuePipeline: number;

  // Real-time rates
  currentConversionRate: number;
  currentResponseTime: number;

  // Trends (vs yesterday)
  contactsTrend: number;        // % change
  conversionTrend: number;      // % change
  pipelineTrend: number;        // % change

  // Agent status
  activeAgents: number;
  agentsInConversation: number;
  averageAgentLoad: number;     // conversations per agent
}
```

### Dashboard Implementation

```typescript
export class AnalyticsDashboard {
  async getLiveKPIs(): Promise<LiveKPIs> {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    const [todayStats, yesterdayStats] = await Promise.all([
      this.getDayStats(today),
      this.getDayStats(yesterday)
    ]);

    return {
      todayContacts: todayStats.contacts,
      todayLeads: todayStats.leads,
      todayOpportunities: todayStats.opportunities,
      todayRevenuePipeline: todayStats.pipeline,

      currentConversionRate: todayStats.contacts > 0 ?
        (todayStats.leads / todayStats.contacts) * 100 : 0,
      currentResponseTime: await this.getAverageResponseTime(),

      contactsTrend: this.calculateTrend(todayStats.contacts, yesterdayStats.contacts),
      conversionTrend: this.calculateTrend(
        todayStats.leads / Math.max(todayStats.contacts, 1),
        yesterdayStats.leads / Math.max(yesterdayStats.contacts, 1)
      ),
      pipelineTrend: this.calculateTrend(todayStats.pipeline, yesterdayStats.pipeline),

      activeAgents: await this.getActiveAgentsCount(),
      agentsInConversation: await this.getAgentsInConversationCount(),
      averageAgentLoad: await this.getAverageAgentLoad()
    };
  }

  private calculateTrend(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }
}
```

## Alerting System

### Alert Conditions

```typescript
export interface AlertRule {
  id: string;
  name: string;
  condition: AlertCondition;
  threshold: number;
  severity: 'info' | 'warning' | 'critical';
  channels: AlertChannel[];
  enabled: boolean;
}

export interface AlertCondition {
  metric: string;           // 'conversion_rate', 'response_time', etc.
  operator: 'below' | 'above' | 'equals';
  timeWindow: number;       // minutes
  minimumSamples: number;   // minimum data points required
}

// Predefined alert rules
const DEFAULT_ALERTS: AlertRule[] = [
  {
    id: 'low_conversion',
    name: 'Low Conversion Rate',
    condition: {
      metric: 'contact_to_lead_rate',
      operator: 'below',
      timeWindow: 60,
      minimumSamples: 10
    },
    threshold: 15, // below 15%
    severity: 'warning',
    channels: ['slack', 'email'],
    enabled: true
  },
  {
    id: 'slow_response',
    name: 'Slow Agent Response',
    condition: {
      metric: 'average_response_time',
      operator: 'above',
      timeWindow: 30,
      minimumSamples: 5
    },
    threshold: 300, // above 5 minutes
    severity: 'critical',
    channels: ['slack', 'pagerduty'],
    enabled: true
  },
  {
    id: 'agent_overload',
    name: 'Agents Overloaded',
    condition: {
      metric: 'average_agent_load',
      operator: 'above',
      timeWindow: 15,
      minimumSamples: 3
    },
    threshold: 10, // more than 10 conversations per agent
    severity: 'warning',
    channels: ['slack'],
    enabled: true
  }
];
```

## Business Intelligence Reports

### Weekly Performance Report

```typescript
export interface WeeklyReport {
  period: { start: Date; end: Date };
  summary: {
    totalContacts: number;
    totalLeads: number;
    totalOpportunities: number;
    totalPipelineValue: number;
    conversionRate: number;
  };
  trends: {
    contactsGrowth: number;     // % vs previous week
    conversionImprovement: number;
    pipelineGrowth: number;
  };
  agentPerformance: AgentWeeklyStats[];
  topPerformingProfiles: ScoringProfileStats[];
  recommendations: string[];
}

export interface AgentWeeklyStats {
  agentType: string;
  conversations: number;
  leads: number;
  conversionRate: number;
  avgLeadScore: number;
  avgResponseTime: number;
  qualityScore: number; // based on sales feedback
}
```

### ROI Analysis

```typescript
export interface ROIAnalysis {
  period: { start: Date; end: Date };

  // Cost analysis
  manualProcessingCost: number;    // estimated cost of manual lead processing
  automatedProcessingCost: number; // actual cost of AI processing
  costSavings: number;            // difference

  // Revenue impact
  additionalLeadsGenerated: number; // leads that wouldn't exist without automation
  additionalRevenue: number;       // estimated revenue from additional leads

  // Efficiency gains
  timeToLeadImprovement: number;   // hours saved per lead
  salesRepTimeFreed: number;       // hours freed for actual selling

  // Overall ROI
  totalInvestment: number;
  totalReturn: number;
  roi: number; // percentage
}
```

## Data Export & Integration

### Export Formats

```typescript
export class AnalyticsExporter {
  async exportProgressionData(
    startDate: Date,
    endDate: Date,
    format: 'csv' | 'xlsx' | 'json'
  ): Promise<Buffer> {
    const data = await this.getProgressionData(startDate, endDate);

    switch (format) {
      case 'csv':
        return this.toCsv(data);
      case 'xlsx':
        return this.toExcel(data);
      case 'json':
        return Buffer.from(JSON.stringify(data, null, 2));
    }
  }

  async exportAgentPerformance(
    agentIds: string[],
    period: { start: Date; end: Date }
  ): Promise<AgentPerformanceReport[]> {
    // Implementation for detailed agent performance export
  }
}
```

### Integration with BI Tools

```typescript
// Webhook for real-time data streaming
export interface AnalyticsWebhook {
  url: string;
  events: ('lead_created' | 'opportunity_created' | 'status_change')[];
  headers?: Record<string, string>;
  retryCount: number;
  enabled: boolean;
}

// Data warehouse integration
export interface DataWarehouseSync {
  schedule: string; // cron expression
  tables: string[];
  transformations: Record<string, string>;
  destination: {
    type: 'snowflake' | 'bigquery' | 'redshift';
    connectionString: string;
  };
}
```

## Performance Monitoring

### Database Performance

```typescript
export interface DatabaseMetrics {
  queryPerformance: {
    averageQueryTime: number;
    slowQueries: number;
    totalQueries: number;
  };
  connectionPool: {
    activeConnections: number;
    maxConnections: number;
    waitingQueries: number;
  };
  tableStats: {
    tableName: string;
    rowCount: number;
    indexEfficiency: number;
    avgSelectTime: number;
  }[];
}
```

### API Performance

```typescript
export interface APIMetrics {
  endpoint: string;
  requests: number;
  averageResponseTime: number;
  errorRate: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
}
```

## Implementation Checklist

- [ ] Set up metrics collection infrastructure
- [ ] Implement core analytics queries
- [ ] Build real-time dashboard
- [ ] Configure alerting system
- [ ] Create weekly/monthly reporting
- [ ] Set up data export capabilities
- [ ] Integrate with business intelligence tools
- [ ] Establish performance monitoring
- [ ] Document key metrics and KPIs
- [ ] Train team on dashboard usage

## Next Steps

1. **Week 1**: Basic metrics collection and storage
2. **Week 2**: Real-time dashboard implementation
3. **Week 3**: Alerting system and notification setup
4. **Week 4**: Advanced analytics and reporting
5. **Week 5**: BI tool integration and data exports

The analytics system provides complete visibility into the lead lifecycle management process, enabling data-driven optimization and demonstrating clear ROI from the AI-powered automation.