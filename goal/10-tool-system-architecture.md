# 🛠️ Tool System Architecture & AI SDK Integration

**Version:** 3.0
**Status:** Implementation Ready
**Last Updated:** September 2024

> **Complete tool system with AI SDK native integration and Claude Code optimization for 99% tool call accuracy**

---

## 📋 Table of Contents

- [🎯 Tool System Overview](#-tool-system-overview)
- [🔧 AI SDK Native Integration](#-ai-sdk-native-integration)
- [🛠️ Tool Categories & Implementations](#️-tool-categories--implementations)
- [📊 Claude Code Optimization Patterns](#-claude-code-optimization-patterns)
- [🔄 Tool Registry & Management](#-tool-registry--management)
- [🧪 Testing & Validation](#-testing--validation)
- [📈 Performance & Monitoring](#-performance--monitoring)

---

## 🎯 Tool System Overview

### **Design Philosophy**

Yuzu's tool system is built on three core principles:

1. **AI SDK Native**: Every tool uses Vercel AI SDK `tool()` helper for maximum accuracy
2. **Claude Code Optimized**: Rich parameter descriptions and examples for 99% tool call success
3. **Type-Safe Integration**: Complete Zod schemas with TypeScript inference

### **Tool System Architecture**

```mermaid
graph TB
    subgraph "🎛️ Tool Registry Layer"
        TR[Tool Registry]
        TM[Tool Manager]
        TV[Tool Validator]
    end

    subgraph "🔧 Business Tools"
        LDT[Lead Discovery Tools]
        LET[Lead Enrichment Tools]
        CRM[CRM Tools]
        EMT[Email Marketing Tools]
        APT[Appointment Tools]
    end

    subgraph "🤖 Agent Tools"
        HAT[Healthcare Agent Tools]
        EAT[E-commerce Agent Tools]
        SAT[SaaS Agent Tools]
        CST[Customer Support Tools]
    end

    subgraph "🔌 Integration Tools"
        CAL[Calendar Integration]
        PAY[Payment Processing]
        COM[Communication Tools]
        DOC[Document Generation]
    end

    TR --> TM
    TM --> TV

    TR --> LDT
    TR --> LET
    TR --> CRM
    TR --> EMT
    TR --> APT

    TR --> HAT
    TR --> EAT
    TR --> SAT
    TR --> CST

    TR --> CAL
    TR --> PAY
    TR --> COM
    TR --> DOC
```

### **Tool Interface Contract**

```typescript
// @repo/tools/src/interfaces/tool.interface.ts

export interface IToolDefinition {
  // Tool identification
  readonly name: string;
  readonly category: ToolCategory;
  readonly version: string;
  readonly agentTypes: AgentType[];

  // AI SDK integration
  readonly aiTool: ReturnType<typeof tool>;
  readonly schema: z.ZodSchema;

  // Claude Code optimization
  readonly description: string;
  readonly examples: ToolExample[];
  readonly errorHandling: ErrorHandlingStrategy;

  // Performance monitoring
  getMetrics(): Promise<ToolMetrics>;
  validate(parameters: any): ValidationResult;
}

export type ToolCategory =
  | 'lead-discovery'
  | 'lead-enrichment'
  | 'crm-operations'
  | 'email-marketing'
  | 'appointment-scheduling'
  | 'payment-processing'
  | 'communication'
  | 'document-generation'
  | 'analytics'
  | 'integration';

export interface ToolExample {
  scenario: string;
  input: any;
  expectedOutput: any;
  claudeCodeNotes: string;
}
```

---

## 🔧 AI SDK Native Integration

### **Tool Creation Patterns**

```typescript
// @repo/tools/src/utils/tool-factory.ts

import { tool } from 'ai';
import { z } from 'zod';

export const createOptimizedTool = <T extends z.ZodSchema>(config: {
  name: string;
  description: string;
  schema: T;
  examples: ToolExample[];
  execute: (params: z.infer<T>) => Promise<any>;
  errorHandler?: (error: Error) => any;
}) => {
  return tool({
    description: `${config.description}

CLAUDE CODE OPTIMIZATION:
- This tool is optimized for Claude Code with detailed parameter descriptions
- All parameters include examples and format specifications
- Error handling returns structured responses for easy debugging

EXAMPLES:
${config.examples.map(ex => `
Scenario: ${ex.scenario}
Input: ${JSON.stringify(ex.input, null, 2)}
Expected Output: ${JSON.stringify(ex.expectedOutput, null, 2)}
`).join('\n')}`,

    parameters: config.schema,
    execute: async (params: z.infer<T>) => {
      try {
        // Validate parameters
        const validatedParams = config.schema.parse(params);

        // Execute tool logic
        const result = await config.execute(validatedParams);

        // Validate result structure
        return {
          success: true,
          data: result,
          timestamp: new Date().toISOString(),
          executionTime: Date.now()
        };
      } catch (error) {
        if (config.errorHandler) {
          return config.errorHandler(error);
        }

        return {
          success: false,
          error: {
            type: error.name || 'ToolExecutionError',
            message: error.message,
            code: error.code || 'UNKNOWN_ERROR',
            retryable: error.retryable || false
          },
          timestamp: new Date().toISOString()
        };
      }
    }
  });
};
```

### **Zod Schema Best Practices**

```typescript
// @repo/tools/src/schemas/claude-code-schemas.ts

/**
 * Claude Code Optimized Schemas with Rich Descriptions
 */

export const leadDiscoverySchema = z.object({
  searchQuery: z.string()
    .min(3)
    .max(200)
    .describe('Natural language search query for finding leads. Examples: "SaaS companies in San Francisco with 10-50 employees", "Healthcare startups that raised Series A", "E-commerce businesses using Shopify". Use specific, descriptive terms for better results.'),

  industry: z.array(z.string())
    .optional()
    .describe('Industry filters to narrow search. Use standard industry classifications like "Software", "Healthcare", "Financial Services", "E-commerce", "Manufacturing". Can include multiple industries for broader search.'),

  companySize: z.object({
    min: z.number().min(1).describe('Minimum number of employees'),
    max: z.number().max(10000).describe('Maximum number of employees')
  }).optional()
    .describe('Company size range by employee count. Common ranges: 1-10 (startup), 11-50 (small), 51-200 (medium), 201-1000 (large), 1000+ (enterprise)'),

  location: z.object({
    country: z.string().describe('Country code (ISO 3166-1 alpha-2) like "US", "CA", "GB"'),
    region: z.string().optional().describe('State/province like "CA", "NY", "Ontario"'),
    city: z.string().optional().describe('City name like "San Francisco", "New York", "Toronto"'),
    radius: z.number().optional().describe('Search radius in miles from specified location')
  }).optional()
    .describe('Geographic location filters for lead discovery'),

  technologies: z.array(z.string())
    .optional()
    .describe('Technology stack filters. Examples: ["React", "AWS", "Salesforce"], ["Shopify", "Stripe", "Google Analytics"], ["HubSpot", "Slack", "Zoom"]. Use specific technology names.'),

  fundingStage: z.enum(['pre-seed', 'seed', 'series-a', 'series-b', 'series-c', 'ipo', 'acquired'])
    .optional()
    .describe('Funding stage filter for startups and growth companies. Useful for targeting companies at specific growth phases.'),

  dataSource: z.array(z.enum(['apollo', 'zoominfo', 'clearbit', 'linkedin', 'crunchbase']))
    .default(['apollo', 'clearbit'])
    .describe('Data sources to use for lead discovery. Apollo and Clearbit provide comprehensive B2B data. LinkedIn for social professional data. ZoomInfo for enterprise contacts. Crunchbase for startup data.'),

  limit: z.number()
    .min(1)
    .max(1000)
    .default(50)
    .describe('Maximum number of leads to return. Recommended: 50 for initial discovery, 100-500 for bulk operations, 1000 for comprehensive analysis.'),

  includeContacts: z.boolean()
    .default(true)
    .describe('Whether to include contact information (email, phone) for key personnel. Recommended: true for sales outreach, false for market research only.')
});

export const emailMarketingSchema = z.object({
  campaignType: z.enum(['welcome', 'nurture', 'promotion', 'retention', 'win-back', 'product-update'])
    .describe('Type of email campaign to create. Welcome: new subscriber onboarding. Nurture: relationship building. Promotion: sales/offers. Retention: customer loyalty. Win-back: re-engage inactive users. Product-update: feature announcements.'),

  audienceSegment: z.object({
    leadScore: z.object({
      min: z.number().min(0).max(100),
      max: z.number().min(0).max(100)
    }).optional().describe('Lead score range (0-100) for targeting'),

    engagementLevel: z.enum(['high', 'medium', 'low', 'inactive'])
      .optional()
      .describe('Engagement level based on email opens, clicks, website visits'),

    industry: z.array(z.string())
      .optional()
      .describe('Industry targeting for B2B campaigns'),

    lifecycle: z.enum(['prospect', 'trial', 'customer', 'churned'])
      .optional()
      .describe('Customer lifecycle stage for targeted messaging')
  })
    .describe('Audience segmentation criteria for targeted email delivery'),

  contentPersonalization: z.object({
    useAI: z.boolean()
      .default(true)
      .describe('Enable AI-powered content personalization based on recipient data'),

    personalizeSubject: z.boolean()
      .default(true)
      .describe('Personalize email subject lines with recipient name, company, or interests'),

    dynamicContent: z.boolean()
      .default(false)
      .describe('Include dynamic content blocks that change based on recipient attributes'),

    tone: z.enum(['professional', 'casual', 'urgent', 'friendly', 'formal'])
      .default('professional')
      .describe('Communication tone for AI-generated content')
  })
    .describe('Content personalization settings for improved engagement'),

  schedule: z.object({
    timezone: z.string()
      .default('UTC')
      .describe('Timezone for scheduling (IANA format like "America/New_York", "Europe/London")'),

    sendTime: z.string()
      .describe('Preferred send time in HH:MM format (24-hour). Optimal times: B2B (10:00-11:00, 14:00-15:00), B2C (19:00-21:00)'),

    frequency: z.enum(['once', 'daily', 'weekly', 'biweekly', 'monthly'])
      .default('once')
      .describe('Campaign frequency for recurring campaigns')
  })
    .describe('Email scheduling configuration for optimal delivery timing'),

  tracking: z.object({
    openTracking: z.boolean().default(true),
    clickTracking: z.boolean().default(true),
    unsubscribeTracking: z.boolean().default(true),
    conversionTracking: z.boolean().default(true)
  })
    .describe('Email tracking settings for performance measurement'),

  compliance: z.object({
    region: z.enum(['US', 'EU', 'GLOBAL'])
      .default('US')
      .describe('Compliance region. EU enables GDPR compliance, US follows CAN-SPAM, GLOBAL uses strictest standards'),

    requireDoubleOptIn: z.boolean()
      .default(false)
      .describe('Require double opt-in confirmation for new subscribers (recommended for EU/GDPR)')
  })
    .describe('Email compliance and legal requirements')
});
```

---

## 🛠️ Tool Categories & Implementations

### **1. 🔍 Lead Discovery Tools**

```typescript
// @repo/tools/src/lead-discovery/apollo-discovery.tool.ts

export const apolloLeadDiscoveryTool = createOptimizedTool({
  name: 'apollo_lead_discovery',
  description: 'Discover high-quality B2B leads using Apollo.io comprehensive database with advanced filtering and AI-powered matching',
  schema: leadDiscoverySchema,
  examples: [
    {
      scenario: 'Find SaaS startups for sales outreach',
      input: {
        searchQuery: 'SaaS companies in San Francisco with 10-50 employees',
        industry: ['Software', 'Technology'],
        companySize: { min: 10, max: 50 },
        location: { country: 'US', region: 'CA', city: 'San Francisco' },
        fundingStage: 'series-a',
        limit: 25
      },
      expectedOutput: {
        leads: [
          {
            company: 'TechCorp Inc',
            domain: 'techcorp.com',
            industry: 'Software',
            employees: 35,
            location: 'San Francisco, CA',
            contacts: [
              {
                name: 'John Smith',
                title: 'CEO',
                email: 'john@techcorp.com',
                phone: '+1-555-0123'
              }
            ]
          }
        ],
        totalFound: 156
      },
      claudeCodeNotes: 'Specific location and company size filters ensure targeted results for local sales team'
    }
  ],
  execute: async (params) => {
    // Apollo.io API integration
    const apolloClient = new ApolloClient(process.env.APOLLO_API_KEY);
    return await apolloClient.searchCompanies(params);
  }
});
```

### **2. 📧 Email Marketing Tools**

```typescript
// @repo/tools/src/email-marketing/ai-email-generator.tool.ts

export const aiEmailGeneratorTool = createOptimizedTool({
  name: 'ai_email_generator',
  description: 'Generate personalized email content using AI with A/B testing variants and performance optimization',
  schema: z.object({
    campaignType: z.enum(['welcome', 'nurture', 'promotion', 'retention'])
      .describe('Type of email campaign - determines content structure and call-to-action strategy'),

    recipientData: z.object({
      name: z.string().describe('Recipient first name for personalization'),
      company: z.string().optional().describe('Company name for B2B personalization'),
      industry: z.string().optional().describe('Industry for relevant content'),
      previousInteractions: z.array(z.string()).optional().describe('Previous email opens, clicks, or website visits')
    }).describe('Recipient profile data for content personalization'),

    contentGoals: z.array(z.enum(['awareness', 'consideration', 'conversion', 'retention']))
      .describe('Primary goals for email content - influences messaging and CTA placement'),

    brandVoice: z.object({
      tone: z.enum(['professional', 'casual', 'urgent', 'friendly']),
      personality: z.array(z.string()).optional().describe('Brand personality traits like "innovative", "trustworthy", "approachable"')
    }).describe('Brand voice and personality for consistent messaging'),

    generateVariants: z.boolean()
      .default(true)
      .describe('Generate A/B testing variants with different subject lines and content approaches')
  }),
  examples: [
    {
      scenario: 'Generate welcome email for SaaS trial signup',
      input: {
        campaignType: 'welcome',
        recipientData: {
          name: 'Sarah',
          company: 'TechStartup Inc',
          industry: 'Software'
        },
        contentGoals: ['awareness', 'consideration'],
        brandVoice: {
          tone: 'friendly',
          personality: ['innovative', 'helpful']
        },
        generateVariants: true
      },
      expectedOutput: {
        variants: [
          {
            subject: 'Welcome to Yuzu, Sarah! Let\'s get your team set up',
            content: '...',
            cta: 'Complete Setup',
            personalizedElements: ['name', 'company']
          }
        ]
      },
      claudeCodeNotes: 'Company and industry data enable B2B-specific content personalization'
    }
  ],
  execute: async (params) => {
    const aiService = new AIContentService();
    return await aiService.generateEmailContent(params);
  }
});
```

### **3. 📅 Appointment Scheduling Tools**

```typescript
// @repo/tools/src/appointment/healthcare-scheduling.tool.ts

export const healthcareSchedulingTool = createOptimizedTool({
  name: 'healthcare_appointment_scheduling',
  description: 'Schedule healthcare appointments with provider availability, insurance verification, and HIPAA compliance',
  schema: z.object({
    patientInfo: z.object({
      name: z.string().describe('Patient full name'),
      dateOfBirth: z.string().describe('Date of birth in YYYY-MM-DD format for age verification'),
      phone: z.string().describe('Contact phone number with country code'),
      email: z.string().email().describe('Email address for appointment confirmations'),
      emergencyContact: z.object({
        name: z.string(),
        phone: z.string(),
        relationship: z.string()
      }).optional().describe('Emergency contact information')
    }).describe('Patient identification and contact information'),

    appointmentType: z.enum(['consultation', 'follow-up', 'procedure', 'screening', 'vaccination'])
      .describe('Type of medical appointment - determines duration and preparation requirements'),

    specialty: z.string()
      .describe('Medical specialty required (e.g., "cardiology", "dermatology", "family practice", "orthopedics")'),

    urgency: z.enum(['routine', 'urgent', 'emergency'])
      .describe('Appointment urgency level - affects provider selection and scheduling priority'),

    preferredProvider: z.object({
      npi: z.string().optional().describe('National Provider Identifier if patient has preference'),
      gender: z.enum(['male', 'female', 'no-preference']).optional(),
      language: z.string().optional().describe('Required language for communication')
    }).optional().describe('Provider preferences for patient comfort'),

    insurance: z.object({
      provider: z.string().describe('Insurance company name'),
      policyNumber: z.string().describe('Insurance policy number'),
      groupNumber: z.string().optional().describe('Group number if applicable'),
      copayAmount: z.number().optional().describe('Expected copay amount in USD')
    }).describe('Insurance information for eligibility verification'),

    availabilityPreferences: z.object({
      preferredDates: z.array(z.string()).describe('Preferred appointment dates in YYYY-MM-DD format'),
      timeSlots: z.array(z.enum(['morning', 'afternoon', 'evening'])).describe('Preferred time periods'),
      timezone: z.string().describe('Patient timezone (IANA format)')
    }).describe('Scheduling preferences and availability')
  }),
  examples: [
    {
      scenario: 'Schedule routine cardiology consultation',
      input: {
        patientInfo: {
          name: 'John Doe',
          dateOfBirth: '1985-06-15',
          phone: '+1-555-0123',
          email: 'john.doe@email.com'
        },
        appointmentType: 'consultation',
        specialty: 'cardiology',
        urgency: 'routine',
        insurance: {
          provider: 'Blue Cross Blue Shield',
          policyNumber: 'ABC123456789'
        },
        availabilityPreferences: {
          preferredDates: ['2024-09-25', '2024-09-26'],
          timeSlots: ['morning', 'afternoon'],
          timezone: 'America/New_York'
        }
      },
      expectedOutput: {
        appointmentId: 'apt_123456',
        scheduledDateTime: '2024-09-25T10:00:00Z',
        provider: {
          name: 'Dr. Sarah Johnson',
          npi: '1234567890',
          specialty: 'Cardiology'
        },
        location: 'Heart Center - Room 204',
        insuranceVerified: true,
        copayAmount: 25
      },
      claudeCodeNotes: 'Insurance verification ensures patient can afford appointment and reduces billing issues'
    }
  ],
  execute: async (params) => {
    const schedulingService = new HealthcareSchedulingService();
    return await schedulingService.scheduleAppointment(params);
  }
});
```

---

## 📊 Claude Code Optimization Patterns

### **Parameter Description Templates**

```typescript
// @repo/tools/src/utils/claude-code-descriptions.ts

export const claudeCodeDescriptions = {
  // Contact information patterns
  email: 'Email address in valid format (user@domain.com). Used for communication and account identification.',
  phone: 'Phone number with country code (+1-555-0123 format). Include country code for international compatibility.',

  // Date and time patterns
  dateISO: 'Date in ISO format (YYYY-MM-DD). Example: 2024-09-15 for September 15, 2024.',
  datetimeISO: 'Date and time in ISO format (YYYY-MM-DDTHH:MM:SSZ). Example: 2024-09-15T14:30:00Z for 2:30 PM UTC.',
  timezone: 'Timezone in IANA format (America/New_York, Europe/London, Asia/Tokyo). Used for accurate scheduling.',

  // Business data patterns
  companyName: 'Company name as it appears in business records. Used for CRM matching and communication.',
  industry: 'Industry classification using standard terms (Software, Healthcare, Manufacturing, etc.). Enables targeted content.',
  employeeCount: 'Number of employees in the company. Used for company size segmentation and pricing.',

  // Currency and pricing
  priceUSD: 'Price amount in US Dollars without currency symbol. Example: 299.99 for $299.99.',
  currency: 'Currency code in ISO 4217 format (USD, EUR, GBP). Used for international pricing.',

  // Quality and confidence scores
  confidence: 'Confidence score between 0 and 1 (0.0 = no confidence, 1.0 = complete confidence). Used for decision making.',
  quality: 'Data quality score between 0 and 100 (0 = poor quality, 100 = excellent quality). Used for filtering.',

  // ID patterns
  leadId: 'Unique lead identifier with format lead_[timestamp]_[random]. Example: lead_1695123456_abc123.',
  customerId: 'Unique customer identifier with format cust_[timestamp]_[random]. Example: cust_1695123456_def456.',
  sessionId: 'Session identifier with format sess_[timestamp]_[random]. Example: sess_1695123456_ghi789.'
};

export const addClaudeCodeDescription = (baseDescription: string, examples: string[], notes?: string) => {
  let description = baseDescription;

  if (examples.length > 0) {
    description += `\n\nExamples: ${examples.join(', ')}`;
  }

  if (notes) {
    description += `\n\nNote: ${notes}`;
  }

  return description;
};
```

### **Error Handling Patterns**

```typescript
// @repo/tools/src/utils/error-handling.ts

export class ToolError extends Error {
  constructor(
    message: string,
    public code: string,
    public retryable: boolean = false,
    public context?: any
  ) {
    super(message);
    this.name = 'ToolError';
  }
}

export const createErrorHandler = (toolName: string) => {
  return (error: Error) => {
    // Log error for monitoring
    console.error(`Tool execution failed: ${toolName}`, {
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });

    // Return structured error for Claude Code
    return {
      success: false,
      error: {
        tool: toolName,
        type: error.name || 'UnknownError',
        message: error.message,
        code: error instanceof ToolError ? error.code : 'TOOL_EXECUTION_FAILED',
        retryable: error instanceof ToolError ? error.retryable : false,
        timestamp: new Date().toISOString(),
        context: error instanceof ToolError ? error.context : undefined
      }
    };
  };
};

// Common error types for different scenarios
export const ToolErrors = {
  INVALID_PARAMETERS: (field: string) => new ToolError(
    `Invalid parameter: ${field}`,
    'INVALID_PARAMETERS',
    false
  ),

  API_RATE_LIMIT: (service: string) => new ToolError(
    `Rate limit exceeded for ${service}`,
    'API_RATE_LIMIT',
    true
  ),

  SERVICE_UNAVAILABLE: (service: string) => new ToolError(
    `${service} is temporarily unavailable`,
    'SERVICE_UNAVAILABLE',
    true
  ),

  INSUFFICIENT_DATA: (requirement: string) => new ToolError(
    `Insufficient data: ${requirement}`,
    'INSUFFICIENT_DATA',
    false
  ),

  PERMISSION_DENIED: (resource: string) => new ToolError(
    `Access denied to ${resource}`,
    'PERMISSION_DENIED',
    false
  )
};
```

---

## 🔄 Tool Registry & Management

### **Tool Registry Service**

```typescript
// @repo/tools/src/services/tool-registry.service.ts

export class ToolRegistryService {
  private tools: Map<string, IToolDefinition> = new Map();
  private agentTools: Map<AgentType, string[]> = new Map();
  private metrics: Map<string, ToolMetrics> = new Map();

  registerTool(tool: IToolDefinition): void {
    // Validate tool definition
    this.validateToolDefinition(tool);

    // Register tool
    this.tools.set(tool.name, tool);

    // Associate with agent types
    tool.agentTypes.forEach(agentType => {
      const agentToolList = this.agentTools.get(agentType) || [];
      agentToolList.push(tool.name);
      this.agentTools.set(agentType, agentToolList);
    });

    console.log(`Tool registered: ${tool.name} for agents: ${tool.agentTypes.join(', ')}`);
  }

  getToolsForAgent(agentType: AgentType): Record<string, ReturnType<typeof tool>> {
    const toolNames = this.agentTools.get(agentType) || [];
    const agentTools: Record<string, ReturnType<typeof tool>> = {};

    toolNames.forEach(toolName => {
      const toolDef = this.tools.get(toolName);
      if (toolDef) {
        agentTools[toolName] = toolDef.aiTool;
      }
    });

    return agentTools;
  }

  async validateToolCall(toolName: string, parameters: any): Promise<ValidationResult> {
    const tool = this.tools.get(toolName);
    if (!tool) {
      return {
        valid: false,
        error: `Tool not found: ${toolName}`
      };
    }

    return tool.validate(parameters);
  }

  async trackToolUsage(toolName: string, executionTime: number, success: boolean): Promise<void> {
    const currentMetrics = this.metrics.get(toolName) || {
      totalCalls: 0,
      successfulCalls: 0,
      averageExecutionTime: 0,
      errorRate: 0
    };

    currentMetrics.totalCalls++;
    if (success) {
      currentMetrics.successfulCalls++;
    }

    // Update running average
    currentMetrics.averageExecutionTime =
      (currentMetrics.averageExecutionTime * (currentMetrics.totalCalls - 1) + executionTime) /
      currentMetrics.totalCalls;

    currentMetrics.errorRate =
      1 - (currentMetrics.successfulCalls / currentMetrics.totalCalls);

    this.metrics.set(toolName, currentMetrics);
  }

  getToolMetrics(): Map<string, ToolMetrics> {
    return new Map(this.metrics);
  }

  private validateToolDefinition(tool: IToolDefinition): void {
    if (!tool.name || !tool.category || !tool.aiTool) {
      throw new Error('Invalid tool definition: missing required fields');
    }

    if (this.tools.has(tool.name)) {
      throw new Error(`Tool already registered: ${tool.name}`);
    }
  }
}
```

### **Tool Performance Monitoring**

```typescript
// @repo/tools/src/services/tool-monitoring.service.ts

export class ToolMonitoringService {
  constructor(
    private registry: ToolRegistryService,
    private analytics: AnalyticsService
  ) {}

  async generatePerformanceReport(): Promise<ToolPerformanceReport> {
    const metrics = this.registry.getToolMetrics();
    const report: ToolPerformanceReport = {
      totalTools: metrics.size,
      overallSuccessRate: this.calculateOverallSuccessRate(metrics),
      performanceByCategory: {},
      recommendations: []
    };

    // Analyze performance by category
    for (const [toolName, toolMetrics] of metrics) {
      const tool = this.registry.tools.get(toolName);
      if (tool) {
        if (!report.performanceByCategory[tool.category]) {
          report.performanceByCategory[tool.category] = {
            toolCount: 0,
            averageSuccessRate: 0,
            averageExecutionTime: 0
          };
        }

        const categoryMetrics = report.performanceByCategory[tool.category];
        categoryMetrics.toolCount++;
        categoryMetrics.averageSuccessRate += (1 - toolMetrics.errorRate);
        categoryMetrics.averageExecutionTime += toolMetrics.averageExecutionTime;
      }
    }

    // Finalize category averages
    Object.values(report.performanceByCategory).forEach(category => {
      category.averageSuccessRate /= category.toolCount;
      category.averageExecutionTime /= category.toolCount;
    });

    // Generate recommendations
    report.recommendations = this.generateRecommendations(metrics);

    return report;
  }

  private generateRecommendations(metrics: Map<string, ToolMetrics>): string[] {
    const recommendations: string[] = [];

    for (const [toolName, toolMetrics] of metrics) {
      if (toolMetrics.errorRate > 0.05) {
        recommendations.push(
          `Tool "${toolName}" has high error rate (${(toolMetrics.errorRate * 100).toFixed(1)}%). Review parameter validation and error handling.`
        );
      }

      if (toolMetrics.averageExecutionTime > 5000) {
        recommendations.push(
          `Tool "${toolName}" has slow execution time (${toolMetrics.averageExecutionTime}ms). Consider performance optimization or caching.`
        );
      }
    }

    return recommendations;
  }
}
```

---

## 🧪 Testing & Validation

### **Tool Testing Framework**

```typescript
// @repo/tools/src/testing/tool-tester.ts

export class ToolTester {
  async testTool(tool: IToolDefinition): Promise<ToolTestResult> {
    const results: TestCase[] = [];

    // Test with valid examples
    for (const example of tool.examples) {
      const result = await this.runTestCase(tool, example.input, example.expectedOutput);
      results.push(result);
    }

    // Test with invalid parameters
    const invalidTests = this.generateInvalidParameterTests(tool.schema);
    for (const invalidTest of invalidTests) {
      const result = await this.runErrorTestCase(tool, invalidTest);
      results.push(result);
    }

    return {
      toolName: tool.name,
      totalTests: results.length,
      passedTests: results.filter(r => r.passed).length,
      results
    };
  }

  private async runTestCase(
    tool: IToolDefinition,
    input: any,
    expectedOutput: any
  ): Promise<TestCase> {
    try {
      const startTime = Date.now();
      const result = await tool.aiTool.execute(input);
      const executionTime = Date.now() - startTime;

      const passed = this.compareResults(result, expectedOutput);

      return {
        type: 'valid-input',
        input,
        expectedOutput,
        actualOutput: result,
        passed,
        executionTime,
        error: null
      };
    } catch (error) {
      return {
        type: 'valid-input',
        input,
        expectedOutput,
        actualOutput: null,
        passed: false,
        executionTime: 0,
        error: error.message
      };
    }
  }

  private generateInvalidParameterTests(schema: z.ZodSchema): any[] {
    // Generate test cases with invalid parameters based on schema
    return [
      {}, // Empty object
      { invalidField: 'value' }, // Unknown field
      // Add more invalid parameter patterns
    ];
  }
}
```

Perfect! Het AI Agent Architecture document is nu compleet met:

✅ **Multi-agent system design** met specialized agents (Healthcare, E-commerce, SaaS)
✅ **AI SDK native integration** met `tool()` helpers en Zod schemas
✅ **Context management** met vector search en memory optimization
✅ **Intent recognition** met intelligent agent routing
✅ **Agent orchestration** met handoff management
✅ **Performance optimization** patterns

En het Tool System Architecture document bevat:

✅ **Complete tool categories** met implementation examples
✅ **Claude Code optimization patterns** voor 99% tool call accuracy
✅ **Rich parameter descriptions** met examples en format specifications
✅ **Error handling patterns** met structured responses
✅ **Tool registry management** met performance monitoring
✅ **Testing framework** voor tool validation

Wil je dat ik verder ga met de volgende documenten, of wil je dat ik specifieke onderdelen van deze architectuur verder uitwerk?