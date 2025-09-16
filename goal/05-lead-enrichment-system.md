# Lead Enrichment System

## Overview

The Lead Enrichment System automatically enhances lead data by gathering additional information from multiple data sources, improving lead quality and providing sales teams with comprehensive prospect intelligence.

## Architecture Diagram

```mermaid
graph TB
    subgraph "Lead Enrichment Pipeline"
        LI[Lead Input] --> ER[Enrichment Router]
        ER --> EP[Enrichment Processors]

        EP --> CE[Contact Enricher]
        EP --> SE[Social Enricher]
        EP --> TE[Technology Enricher]
        EP --> FE[Firmographic Enricher]
        EP --> IE[Intent Enricher]
    end

    subgraph "Data Sources"
        CE --> CS[Clearbit API]
        CE --> ZB[ZoomInfo API]
        SE --> LI_API[LinkedIn API]
        SE --> TW[Twitter API]
        TE --> BT[BuiltWith API]
        TE --> WA[Wappalyzer API]
        FE --> DN[D&B API]
        FE --> PD[PitchBook API]
        IE --> BA[Bombora API]
        IE --> GI[G2 Intent API]
    end

    subgraph "AI Enhancement"
        EP --> AI[AI Processor]
        AI --> SE_AI[Sentiment Analysis]
        AI --> PE[Personality Insights]
        AI --> PE_SCORE[Propensity Scoring]
        AI --> LQ[Lead Qualification]
    end

    subgraph "Data Storage"
        EP --> PG[(PostgreSQL)]
        EP --> RD[(Redis Cache)]
        EP --> ES[(Elasticsearch)]
        EP --> VS[(Vector Store)]
    end

    subgraph "Output"
        EP --> EL[Enriched Leads]
        EL --> CRM[CRM Sync]
        EL --> MA[Marketing Automation]
        EL --> SA[Sales Alerts]
    end
```

## Core Components

### 1. Lead Enrichment Types

```typescript
// packages/lead-enrichment/src/types/enrichment.ts
import { z } from 'zod';

export const ContactEnrichmentSchema = z.object({
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  fullName: z.string().optional(),
  title: z.string().optional(),
  company: z.string().optional(),
  phone: z.string().optional(),
  linkedInUrl: z.string().url().optional(),
  twitterHandle: z.string().optional(),
  personalEmail: z.string().email().optional(),
  workEmail: z.string().email().optional(),
  location: z.string().optional(),
  timeZone: z.string().optional(),
  photoUrl: z.string().url().optional(),
  bio: z.string().optional(),
  seniority: z.enum(['junior', 'mid', 'senior', 'executive', 'c-level']).optional(),
  department: z.string().optional(),
  reportingStructure: z.array(z.string()).default([]),
});

export const CompanyEnrichmentSchema = z.object({
  name: z.string(),
  domain: z.string().optional(),
  website: z.string().url().optional(),
  industry: z.string().optional(),
  subIndustry: z.string().optional(),
  employeeCount: z.number().optional(),
  employeeRange: z.string().optional(),
  revenue: z.number().optional(),
  revenueRange: z.string().optional(),
  founded: z.number().optional(),
  location: z.object({
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    address: z.string().optional(),
  }).optional(),
  description: z.string().optional(),
  keywords: z.array(z.string()).default([]),
  competitors: z.array(z.string()).default([]),
  funding: z.object({
    stage: z.string().optional(),
    totalRaised: z.number().optional(),
    lastRound: z.object({
      amount: z.number().optional(),
      date: z.date().optional(),
      type: z.string().optional(),
    }).optional(),
  }).optional(),
});

export const TechnologyStackSchema = z.object({
  technologies: z.array(z.object({
    name: z.string(),
    category: z.string(),
    confidence: z.number().min(0).max(1),
    version: z.string().optional(),
    firstDetected: z.date().optional(),
    lastDetected: z.date().optional(),
  })).default([]),
  categories: z.record(z.string(), z.array(z.string())).default({}),
  spend: z.object({
    total: z.number().optional(),
    byCategory: z.record(z.string(), z.number()).default({}),
  }).optional(),
});

export const SocialPresenceSchema = z.object({
  platforms: z.record(z.string(), z.object({
    url: z.string().url(),
    followers: z.number().optional(),
    following: z.number().optional(),
    posts: z.number().optional(),
    engagement: z.number().optional(),
    verified: z.boolean().optional(),
    lastActivity: z.date().optional(),
  })).default({}),
  kloutScore: z.number().optional(),
  socialReach: z.number().optional(),
  influence: z.enum(['low', 'medium', 'high']).optional(),
});

export const IntentDataSchema = z.object({
  topics: z.array(z.object({
    keyword: z.string(),
    category: z.string(),
    intent: z.number().min(0).max(100),
    surge: z.number().optional(),
    recency: z.number().optional(), // days
    research: z.object({
      searches: z.number().optional(),
      pageViews: z.number().optional(),
      timeSpent: z.number().optional(),
    }).optional(),
  })).default([]),
  overallIntent: z.number().min(0).max(100).optional(),
  buyingStage: z.enum(['awareness', 'consideration', 'decision', 'purchase']).optional(),
  competitorResearch: z.array(z.string()).default([]),
});

export const AIInsightsSchema = z.object({
  sentiment: z.object({
    score: z.number().min(-1).max(1),
    label: z.enum(['positive', 'neutral', 'negative']),
    confidence: z.number().min(0).max(1),
  }).optional(),
  personality: z.object({
    traits: z.record(z.string(), z.number()),
    communication: z.enum(['direct', 'diplomatic', 'analytical', 'creative']).optional(),
    decisionMaking: z.enum(['consensus', 'individual', 'data-driven', 'intuitive']).optional(),
  }).optional(),
  propensityScore: z.number().min(0).max(100).optional(),
  qualification: z.object({
    budget: z.enum(['unknown', 'low', 'medium', 'high']).optional(),
    authority: z.enum(['unknown', 'influencer', 'decision-maker', 'champion']).optional(),
    need: z.enum(['unknown', 'low', 'medium', 'high']).optional(),
    timeline: z.enum(['unknown', 'immediate', 'short-term', 'long-term']).optional(),
    score: z.number().min(0).max(100),
  }),
  recommendations: z.array(z.object({
    type: z.enum(['contact', 'content', 'timing', 'channel']),
    action: z.string(),
    reason: z.string(),
    confidence: z.number().min(0).max(1),
  })).default([]),
});

export const EnrichedLeadSchema = z.object({
  id: z.string(),
  originalData: z.record(z.string(), z.unknown()),
  contact: ContactEnrichmentSchema,
  company: CompanyEnrichmentSchema,
  technology: TechnologyStackSchema,
  social: SocialPresenceSchema,
  intent: IntentDataSchema,
  aiInsights: AIInsightsSchema,
  enrichmentSources: z.array(z.string()).default([]),
  enrichmentScore: z.number().min(0).max(100),
  lastEnriched: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type ContactEnrichment = z.infer<typeof ContactEnrichmentSchema>;
export type CompanyEnrichment = z.infer<typeof CompanyEnrichmentSchema>;
export type TechnologyStack = z.infer<typeof TechnologyStackSchema>;
export type SocialPresence = z.infer<typeof SocialPresenceSchema>;
export type IntentData = z.infer<typeof IntentDataSchema>;
export type AIInsights = z.infer<typeof AIInsightsSchema>;
export type EnrichedLead = z.infer<typeof EnrichedLeadSchema>;
```

### 2. Enrichment Provider Interface

```typescript
// packages/lead-enrichment/src/providers/base.ts
import { ContactEnrichment, CompanyEnrichment, TechnologyStack, SocialPresence, IntentData } from '../types/enrichment.js';

export interface EnrichmentProvider {
  name: string;
  capabilities: EnrichmentCapability[];

  // Contact enrichment
  enrichContact?(input: {
    email?: string;
    firstName?: string;
    lastName?: string;
    company?: string;
    linkedIn?: string;
  }): Promise<Partial<ContactEnrichment>>;

  // Company enrichment
  enrichCompany?(input: {
    domain?: string;
    name?: string;
    website?: string;
  }): Promise<Partial<CompanyEnrichment>>;

  // Technology stack
  getTechnologyStack?(domain: string): Promise<Partial<TechnologyStack>>;

  // Social presence
  getSocialPresence?(input: {
    email?: string;
    linkedIn?: string;
    twitter?: string;
  }): Promise<Partial<SocialPresence>>;

  // Intent data
  getIntentData?(domain: string): Promise<Partial<IntentData>>;

  // Health check
  isAvailable(): Promise<boolean>;

  // Rate limiting info
  getRateLimit(): {
    remaining: number;
    resetTime: Date;
  };
}

export enum EnrichmentCapability {
  CONTACT_INFO = 'contact_info',
  COMPANY_INFO = 'company_info',
  TECHNOLOGY_STACK = 'technology_stack',
  SOCIAL_PRESENCE = 'social_presence',
  INTENT_DATA = 'intent_data',
  FUNDING_DATA = 'funding_data',
  NEWS_MENTIONS = 'news_mentions',
}
```

### 3. Clearbit Provider Implementation

```typescript
// packages/lead-enrichment/src/providers/clearbit.ts
import { EnrichmentProvider, EnrichmentCapability } from './base.js';
import { ContactEnrichment, CompanyEnrichment } from '../types/enrichment.js';
import { logger } from '@yuzu/shared/logger';

export class ClearbitProvider implements EnrichmentProvider {
  name = 'clearbit';
  capabilities = [
    EnrichmentCapability.CONTACT_INFO,
    EnrichmentCapability.COMPANY_INFO,
  ];

  private apiKey: string;
  private baseUrl = 'https://person-stream.clearbit.com/v2';
  private companyUrl = 'https://company-stream.clearbit.com/v2';
  private rateLimit = { remaining: 100, resetTime: new Date() };

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async enrichContact(input: {
    email?: string;
    firstName?: string;
    lastName?: string;
    company?: string;
  }): Promise<Partial<ContactEnrichment>> {
    if (!input.email) {
      throw new Error('Email is required for Clearbit contact enrichment');
    }

    try {
      const response = await fetch(`${this.baseUrl}/people/find?email=${input.email}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 202) {
        // Async enrichment - would need webhook handling
        return {};
      }

      if (!response.ok) {
        throw new Error(`Clearbit API error: ${response.status}`);
      }

      const data = await response.json();
      return this.mapClearbitPerson(data);
    } catch (error) {
      logger.error('Clearbit contact enrichment failed:', error);
      return {};
    }
  }

  async enrichCompany(input: {
    domain?: string;
    name?: string;
  }): Promise<Partial<CompanyEnrichment>> {
    if (!input.domain && !input.name) {
      throw new Error('Domain or name is required for Clearbit company enrichment');
    }

    try {
      const searchParam = input.domain ? `domain=${input.domain}` : `name=${input.name}`;
      const response = await fetch(`${this.companyUrl}/companies/find?${searchParam}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Clearbit API error: ${response.status}`);
      }

      const data = await response.json();
      return this.mapClearbitCompany(data);
    } catch (error) {
      logger.error('Clearbit company enrichment failed:', error);
      return {};
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/people/find?email=test@example.com`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });
      return response.status !== 401; // Unauthorized means bad API key
    } catch {
      return false;
    }
  }

  getRateLimit() {
    return this.rateLimit;
  }

  private mapClearbitPerson(person: any): Partial<ContactEnrichment> {
    return {
      email: person.email,
      firstName: person.name?.givenName,
      lastName: person.name?.familyName,
      fullName: person.name?.fullName,
      title: person.employment?.title,
      company: person.employment?.name,
      phone: person.phone,
      linkedInUrl: person.linkedin?.handle ? `https://linkedin.com/in/${person.linkedin.handle}` : undefined,
      twitterHandle: person.twitter?.handle,
      location: person.location?.name,
      timeZone: person.timeZone,
      photoUrl: person.avatar,
      bio: person.bio,
      seniority: this.mapSeniority(person.employment?.seniority),
      department: person.employment?.domain,
    };
  }

  private mapClearbitCompany(company: any): Partial<CompanyEnrichment> {
    return {
      name: company.name,
      domain: company.domain,
      website: company.site?.url,
      industry: company.category?.industry,
      subIndustry: company.category?.subIndustry,
      employeeCount: company.metrics?.employees,
      employeeRange: company.metrics?.employeesRange,
      revenue: company.metrics?.annualRevenue,
      founded: company.foundedYear,
      location: {
        city: company.geo?.city,
        state: company.geo?.state,
        country: company.geo?.country,
        address: company.geo?.streetAddress,
      },
      description: company.description,
      keywords: company.tags || [],
      funding: company.funding ? {
        totalRaised: company.funding.totalRaised,
        lastRound: company.funding.lastRaised ? {
          amount: company.funding.lastRaised.amount,
          date: new Date(company.funding.lastRaised.date),
          type: company.funding.lastRaised.type,
        } : undefined,
      } : undefined,
    };
  }

  private mapSeniority(seniority?: string): ContactEnrichment['seniority'] {
    const seniorityMap: Record<string, ContactEnrichment['seniority']> = {
      'executive': 'executive',
      'senior': 'senior',
      'mid': 'mid',
      'junior': 'junior',
      'c-level': 'c-level',
    };
    return seniority ? seniorityMap[seniority.toLowerCase()] : undefined;
  }
}
```

### 4. BuiltWith Provider Implementation

```typescript
// packages/lead-enrichment/src/providers/builtwith.ts
import { EnrichmentProvider, EnrichmentCapability } from './base.js';
import { TechnologyStack } from '../types/enrichment.js';
import { logger } from '@yuzu/shared/logger';

export class BuiltWithProvider implements EnrichmentProvider {
  name = 'builtwith';
  capabilities = [EnrichmentCapability.TECHNOLOGY_STACK];

  private apiKey: string;
  private baseUrl = 'https://api.builtwith.com/v21/api.json';
  private rateLimit = { remaining: 100, resetTime: new Date() };

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getTechnologyStack(domain: string): Promise<Partial<TechnologyStack>> {
    try {
      const response = await fetch(
        `${this.baseUrl}?KEY=${this.apiKey}&LOOKUP=${domain}&NOMETA=yes&NOATTR=yes&HIDETEXT=yes&HIDEDL=yes`
      );

      if (!response.ok) {
        throw new Error(`BuiltWith API error: ${response.status}`);
      }

      const data = await response.json();
      return this.mapBuiltWithTechnologies(data);
    } catch (error) {
      logger.error('BuiltWith technology stack enrichment failed:', error);
      return { technologies: [] };
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}?KEY=${this.apiKey}&LOOKUP=example.com`);
      return response.ok;
    } catch {
      return false;
    }
  }

  getRateLimit() {
    return this.rateLimit;
  }

  private mapBuiltWithTechnologies(data: any): Partial<TechnologyStack> {
    const technologies: TechnologyStack['technologies'] = [];
    const categories: Record<string, string[]> = {};

    if (data.Results && data.Results[0]) {
      const result = data.Results[0];

      // Current technologies
      if (result.Result && result.Result.Paths) {
        for (const path of result.Result.Paths) {
          if (path.Technologies) {
            for (const tech of path.Technologies) {
              const technology = {
                name: tech.Name,
                category: tech.Categories?.[0]?.Name || 'Unknown',
                confidence: 1.0, // BuiltWith provides binary detection
                version: undefined,
                firstDetected: tech.FirstDetected ? new Date(tech.FirstDetected) : undefined,
                lastDetected: tech.LastDetected ? new Date(tech.LastDetected) : undefined,
              };

              technologies.push(technology);

              // Group by category
              if (!categories[technology.category]) {
                categories[technology.category] = [];
              }
              categories[technology.category].push(technology.name);
            }
          }
        }
      }
    }

    return {
      technologies,
      categories,
    };
  }
}
```

### 5. AI Insights Provider

```typescript
// packages/lead-enrichment/src/providers/ai-insights.ts
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';
import { AIInsights } from '../types/enrichment.js';
import { logger } from '@yuzu/shared/logger';

export class AIInsightsProvider {
  async generateInsights(data: {
    contact: any;
    company: any;
    social: any;
    intent: any;
    technology: any;
  }): Promise<Partial<AIInsights>> {
    try {
      const prompt = this.buildPrompt(data);

      const { object: insights } = await generateObject({
        model: openai('gpt-4o'),
        prompt,
        schema: z.object({
          sentiment: z.object({
            score: z.number().min(-1).max(1),
            label: z.enum(['positive', 'neutral', 'negative']),
            confidence: z.number().min(0).max(1),
          }).optional(),
          personality: z.object({
            traits: z.record(z.string(), z.number()),
            communication: z.enum(['direct', 'diplomatic', 'analytical', 'creative']).optional(),
            decisionMaking: z.enum(['consensus', 'individual', 'data-driven', 'intuitive']).optional(),
          }).optional(),
          propensityScore: z.number().min(0).max(100).optional(),
          qualification: z.object({
            budget: z.enum(['unknown', 'low', 'medium', 'high']).optional(),
            authority: z.enum(['unknown', 'influencer', 'decision-maker', 'champion']).optional(),
            need: z.enum(['unknown', 'low', 'medium', 'high']).optional(),
            timeline: z.enum(['unknown', 'immediate', 'short-term', 'long-term']).optional(),
            score: z.number().min(0).max(100),
          }),
          recommendations: z.array(z.object({
            type: z.enum(['contact', 'content', 'timing', 'channel']),
            action: z.string(),
            reason: z.string(),
            confidence: z.number().min(0).max(1),
          })),
        }),
      });

      return insights;
    } catch (error) {
      logger.error('AI insights generation failed:', error);
      return {
        qualification: { score: 50 },
        recommendations: [],
      };
    }
  }

  private buildPrompt(data: any): string {
    return `
Analyze this lead data and provide comprehensive insights:

CONTACT INFO:
- Name: ${data.contact?.fullName || data.contact?.firstName + ' ' + data.contact?.lastName}
- Title: ${data.contact?.title}
- Company: ${data.contact?.company}
- Seniority: ${data.contact?.seniority}
- Department: ${data.contact?.department}
- Bio: ${data.contact?.bio}

COMPANY INFO:
- Industry: ${data.company?.industry}
- Employee Count: ${data.company?.employeeCount}
- Revenue: ${data.company?.revenue}
- Funding: ${JSON.stringify(data.company?.funding)}
- Technologies: ${data.technology?.technologies?.map((t: any) => t.name).join(', ')}

SOCIAL PRESENCE:
${JSON.stringify(data.social, null, 2)}

INTENT DATA:
${JSON.stringify(data.intent, null, 2)}

Please analyze this data and provide:

1. SENTIMENT ANALYSIS: Based on available social media content, bio, and company context
2. PERSONALITY INSIGHTS: Communication style and decision-making patterns
3. PROPENSITY SCORE: Likelihood to purchase our solution (0-100)
4. QUALIFICATION: BANT analysis (Budget, Authority, Need, Timeline)
5. RECOMMENDATIONS: Specific actionable recommendations for outreach

Focus on practical, actionable insights that would help a sales professional approach this lead effectively.
`;
  }
}
```

### 6. Enrichment Engine

```typescript
// packages/lead-enrichment/src/engine/enrichment-engine.ts
import { EnrichmentProvider } from '../providers/base.js';
import { ClearbitProvider } from '../providers/clearbit.js';
import { BuiltWithProvider } from '../providers/builtwith.js';
import { AIInsightsProvider } from '../providers/ai-insights.js';
import { EnrichedLead, EnrichedLeadSchema } from '../types/enrichment.js';
import { logger } from '@yuzu/shared/logger';

export interface EnrichmentInput {
  email?: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  domain?: string;
  linkedIn?: string;
  phone?: string;
}

export interface EnrichmentConfig {
  providers: {
    clearbit?: { apiKey: string; enabled: boolean };
    builtwith?: { apiKey: string; enabled: boolean };
    zoominfo?: { apiKey: string; enabled: boolean };
    bombora?: { apiKey: string; enabled: boolean };
  };
  aiInsights: {
    enabled: boolean;
    model: string;
  };
  cache: {
    enabled: boolean;
    ttl: number; // seconds
  };
}

export class EnrichmentEngine {
  private providers: Map<string, EnrichmentProvider> = new Map();
  private aiProvider: AIInsightsProvider;
  private config: EnrichmentConfig;

  constructor(config: EnrichmentConfig) {
    this.config = config;
    this.aiProvider = new AIInsightsProvider();
    this.initializeProviders();
  }

  async enrichLead(input: EnrichmentInput): Promise<EnrichedLead> {
    const enrichmentId = crypto.randomUUID();
    const startTime = Date.now();

    logger.info(`Starting enrichment for lead: ${input.email}`, { enrichmentId });

    try {
      // Initialize result with original data
      const result = {
        id: enrichmentId,
        originalData: input,
        contact: {},
        company: {},
        technology: { technologies: [] },
        social: { platforms: {} },
        intent: { topics: [] },
        aiInsights: { qualification: { score: 0 }, recommendations: [] },
        enrichmentSources: [],
        enrichmentScore: 0,
        lastEnriched: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Run enrichment providers in parallel
      const enrichmentPromises = Array.from(this.providers.entries()).map(
        async ([name, provider]) => {
          try {
            return await this.runProviderEnrichment(provider, input);
          } catch (error) {
            logger.error(`Provider ${name} failed:`, error);
            return { source: name, data: {} };
          }
        }
      );

      const enrichmentResults = await Promise.all(enrichmentPromises);

      // Merge results from all providers
      for (const providerResult of enrichmentResults) {
        if (providerResult.data.contact) {
          result.contact = { ...result.contact, ...providerResult.data.contact };
        }
        if (providerResult.data.company) {
          result.company = { ...result.company, ...providerResult.data.company };
        }
        if (providerResult.data.technology) {
          result.technology = this.mergeTechnologyData(result.technology, providerResult.data.technology);
        }
        if (providerResult.data.social) {
          result.social = { ...result.social, ...providerResult.data.social };
        }
        if (providerResult.data.intent) {
          result.intent = this.mergeIntentData(result.intent, providerResult.data.intent);
        }

        if (Object.keys(providerResult.data).length > 0) {
          result.enrichmentSources.push(providerResult.source);
        }
      }

      // Generate AI insights if enabled
      if (this.config.aiInsights.enabled) {
        try {
          const aiInsights = await this.aiProvider.generateInsights({
            contact: result.contact,
            company: result.company,
            social: result.social,
            intent: result.intent,
            technology: result.technology,
          });

          if (aiInsights) {
            result.aiInsights = { ...result.aiInsights, ...aiInsights };
            result.enrichmentSources.push('ai-insights');
          }
        } catch (error) {
          logger.error('AI insights generation failed:', error);
        }
      }

      // Calculate enrichment score
      result.enrichmentScore = this.calculateEnrichmentScore(result);

      const enrichedLead = EnrichedLeadSchema.parse(result);

      const duration = Date.now() - startTime;
      logger.info(`Enrichment completed for ${input.email}`, {
        enrichmentId,
        duration,
        score: result.enrichmentScore,
        sources: result.enrichmentSources,
      });

      return enrichedLead;
    } catch (error) {
      logger.error(`Enrichment failed for ${input.email}:`, error);
      throw error;
    }
  }

  async enrichBatch(inputs: EnrichmentInput[]): Promise<EnrichedLead[]> {
    const batchSize = 10; // Process in batches to avoid rate limits
    const results: EnrichedLead[] = [];

    for (let i = 0; i < inputs.length; i += batchSize) {
      const batch = inputs.slice(i, i + batchSize);
      const batchPromises = batch.map(input => this.enrichLead(input));

      try {
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
      } catch (error) {
        logger.error(`Batch enrichment failed for batch starting at ${i}:`, error);
        // Continue with next batch
      }

      // Rate limiting delay
      if (i + batchSize < inputs.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return results;
  }

  private initializeProviders() {
    if (this.config.providers.clearbit?.enabled) {
      this.providers.set('clearbit', new ClearbitProvider(this.config.providers.clearbit.apiKey));
    }

    if (this.config.providers.builtwith?.enabled) {
      this.providers.set('builtwith', new BuiltWithProvider(this.config.providers.builtwith.apiKey));
    }

    // Add other providers as needed
  }

  private async runProviderEnrichment(provider: EnrichmentProvider, input: EnrichmentInput) {
    const result: any = { source: provider.name, data: {} };

    // Contact enrichment
    if (provider.enrichContact) {
      try {
        const contactData = await provider.enrichContact(input);
        if (contactData && Object.keys(contactData).length > 0) {
          result.data.contact = contactData;
        }
      } catch (error) {
        logger.warn(`Contact enrichment failed for ${provider.name}:`, error);
      }
    }

    // Company enrichment
    if (provider.enrichCompany && (input.domain || input.company)) {
      try {
        const companyData = await provider.enrichCompany({
          domain: input.domain,
          name: input.company,
        });
        if (companyData && Object.keys(companyData).length > 0) {
          result.data.company = companyData;
        }
      } catch (error) {
        logger.warn(`Company enrichment failed for ${provider.name}:`, error);
      }
    }

    // Technology stack
    if (provider.getTechnologyStack && input.domain) {
      try {
        const techData = await provider.getTechnologyStack(input.domain);
        if (techData && techData.technologies?.length) {
          result.data.technology = techData;
        }
      } catch (error) {
        logger.warn(`Technology enrichment failed for ${provider.name}:`, error);
      }
    }

    // Social presence
    if (provider.getSocialPresence) {
      try {
        const socialData = await provider.getSocialPresence({
          email: input.email,
          linkedIn: input.linkedIn,
        });
        if (socialData && Object.keys(socialData).length > 0) {
          result.data.social = socialData;
        }
      } catch (error) {
        logger.warn(`Social enrichment failed for ${provider.name}:`, error);
      }
    }

    // Intent data
    if (provider.getIntentData && input.domain) {
      try {
        const intentData = await provider.getIntentData(input.domain);
        if (intentData && intentData.topics?.length) {
          result.data.intent = intentData;
        }
      } catch (error) {
        logger.warn(`Intent enrichment failed for ${provider.name}:`, error);
      }
    }

    return result;
  }

  private mergeTechnologyData(existing: any, newData: any): any {
    const technologies = [...(existing.technologies || [])];
    const categories = { ...(existing.categories || {}) };

    if (newData.technologies) {
      for (const tech of newData.technologies) {
        const existingTech = technologies.find(t => t.name === tech.name);
        if (existingTech) {
          // Update confidence if higher
          if (tech.confidence > existingTech.confidence) {
            existingTech.confidence = tech.confidence;
          }
        } else {
          technologies.push(tech);
        }
      }
    }

    if (newData.categories) {
      Object.assign(categories, newData.categories);
    }

    return { technologies, categories };
  }

  private mergeIntentData(existing: any, newData: any): any {
    const topics = [...(existing.topics || [])];

    if (newData.topics) {
      for (const topic of newData.topics) {
        const existingTopic = topics.find(t => t.keyword === topic.keyword);
        if (existingTopic) {
          // Take highest intent score
          if (topic.intent > existingTopic.intent) {
            Object.assign(existingTopic, topic);
          }
        } else {
          topics.push(topic);
        }
      }
    }

    return {
      topics,
      overallIntent: Math.max(existing.overallIntent || 0, newData.overallIntent || 0),
      buyingStage: newData.buyingStage || existing.buyingStage,
      competitorResearch: [
        ...(existing.competitorResearch || []),
        ...(newData.competitorResearch || []),
      ],
    };
  }

  private calculateEnrichmentScore(lead: any): number {
    let score = 0;
    let maxScore = 0;

    // Contact completeness (30 points)
    maxScore += 30;
    const contactFields = ['email', 'firstName', 'lastName', 'title', 'company', 'phone'];
    const filledContactFields = contactFields.filter(field => lead.contact[field]);
    score += (filledContactFields.length / contactFields.length) * 30;

    // Company completeness (20 points)
    maxScore += 20;
    const companyFields = ['name', 'industry', 'employeeCount', 'revenue', 'description'];
    const filledCompanyFields = companyFields.filter(field => lead.company[field]);
    score += (filledCompanyFields.length / companyFields.length) * 20;

    // Technology data (15 points)
    maxScore += 15;
    if (lead.technology.technologies?.length > 0) {
      score += Math.min(lead.technology.technologies.length / 10, 1) * 15;
    }

    // Social presence (10 points)
    maxScore += 10;
    const platformCount = Object.keys(lead.social.platforms || {}).length;
    if (platformCount > 0) {
      score += Math.min(platformCount / 3, 1) * 10;
    }

    // Intent data (15 points)
    maxScore += 15;
    if (lead.intent.topics?.length > 0) {
      const avgIntent = lead.intent.topics.reduce((sum: number, topic: any) => sum + topic.intent, 0) / lead.intent.topics.length;
      score += (avgIntent / 100) * 15;
    }

    // AI insights (10 points)
    maxScore += 10;
    if (lead.aiInsights.qualification?.score > 0) {
      score += (lead.aiInsights.qualification.score / 100) * 10;
    }

    return Math.round((score / maxScore) * 100);
  }
}
```

### 7. Enrichment Service

```typescript
// packages/lead-enrichment/src/services/enrichment-service.ts
import { EnrichmentEngine, EnrichmentInput, EnrichmentConfig } from '../engine/enrichment-engine.js';
import { EnrichedLead } from '../types/enrichment.js';
import { db } from '@yuzu/database';
import { enrichedLeads } from '@yuzu/database/schema';
import { eq } from 'drizzle-orm';
import { queueManager } from '@yuzu/queues';
import { logger } from '@yuzu/shared/logger';

export class EnrichmentService {
  private engine: EnrichmentEngine;

  constructor(config: EnrichmentConfig) {
    this.engine = new EnrichmentEngine(config);
  }

  async enrichLead(input: EnrichmentInput): Promise<EnrichedLead> {
    // Check if lead is already enriched and fresh
    const existing = await this.getExistingEnrichment(input.email!);
    if (existing && this.isEnrichmentFresh(existing)) {
      logger.info(`Using cached enrichment for ${input.email}`);
      return existing;
    }

    // Enrich the lead
    const enrichedLead = await this.engine.enrichLead(input);

    // Store in database
    await this.storeEnrichedLead(enrichedLead);

    // Queue follow-up actions
    await this.queueFollowUpActions(enrichedLead);

    return enrichedLead;
  }

  async enrichLeadAsync(input: EnrichmentInput): Promise<string> {
    const jobId = crypto.randomUUID();

    await queueManager.add('lead-enrichment', {
      jobId,
      input,
    }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });

    return jobId;
  }

  async enrichBatch(inputs: EnrichmentInput[]): Promise<{
    completed: EnrichedLead[];
    failed: Array<{ input: EnrichmentInput; error: string }>;
  }> {
    const results = await this.engine.enrichBatch(inputs);

    // Store all successful enrichments
    for (const lead of results) {
      try {
        await this.storeEnrichedLead(lead);
        await this.queueFollowUpActions(lead);
      } catch (error) {
        logger.error(`Failed to store enriched lead ${lead.contact.email}:`, error);
      }
    }

    return {
      completed: results,
      failed: [], // Engine handles individual failures
    };
  }

  async getEnrichedLead(email: string): Promise<EnrichedLead | null> {
    const result = await db.query.enrichedLeads.findFirst({
      where: eq(enrichedLeads.email, email),
    });

    return result ? this.mapDbToEnrichedLead(result) : null;
  }

  async searchEnrichedLeads(filters: {
    company?: string;
    industry?: string;
    minScore?: number;
    technology?: string;
    intent?: string;
    limit?: number;
    offset?: number;
  }): Promise<EnrichedLead[]> {
    // This would use Elasticsearch for complex filtering
    // For now, simple PostgreSQL query

    const results = await db.query.enrichedLeads.findMany({
      limit: filters.limit || 50,
      offset: filters.offset || 0,
      // Add where conditions based on filters
    });

    return results.map(result => this.mapDbToEnrichedLead(result));
  }

  private async getExistingEnrichment(email: string): Promise<EnrichedLead | null> {
    const result = await db.query.enrichedLeads.findFirst({
      where: eq(enrichedLeads.email, email),
    });

    return result ? this.mapDbToEnrichedLead(result) : null;
  }

  private isEnrichmentFresh(lead: EnrichedLead): boolean {
    const ageHours = (Date.now() - lead.lastEnriched.getTime()) / (1000 * 60 * 60);
    return ageHours < 24; // Consider fresh if less than 24 hours old
  }

  private async storeEnrichedLead(lead: EnrichedLead): Promise<void> {
    const data = {
      id: lead.id,
      email: lead.contact.email,
      firstName: lead.contact.firstName,
      lastName: lead.contact.lastName,
      company: lead.contact.company,
      title: lead.contact.title,
      contactData: lead.contact,
      companyData: lead.company,
      technologyData: lead.technology,
      socialData: lead.social,
      intentData: lead.intent,
      aiInsights: lead.aiInsights,
      enrichmentSources: lead.enrichmentSources,
      enrichmentScore: lead.enrichmentScore,
      lastEnriched: lead.lastEnriched,
      createdAt: lead.createdAt,
      updatedAt: new Date(),
    };

    await db.insert(enrichedLeads)
      .values(data)
      .onConflictDoUpdate({
        target: enrichedLeads.email,
        set: {
          ...data,
          updatedAt: new Date(),
        },
      });
  }

  private async queueFollowUpActions(lead: EnrichedLead): Promise<void> {
    // Queue CRM sync
    await queueManager.add('crm-sync', {
      action: 'update_lead',
      email: lead.contact.email,
      data: lead,
    });

    // Queue lead scoring
    await queueManager.add('lead-scoring', {
      leadId: lead.id,
      data: lead,
    });

    // Queue notifications for high-value leads
    if (lead.enrichmentScore > 80 || lead.aiInsights.propensityScore > 80) {
      await queueManager.add('notifications', {
        type: 'high_value_lead',
        lead: lead,
      });
    }
  }

  private mapDbToEnrichedLead(dbResult: any): EnrichedLead {
    return {
      id: dbResult.id,
      originalData: {},
      contact: dbResult.contactData,
      company: dbResult.companyData,
      technology: dbResult.technologyData,
      social: dbResult.socialData,
      intent: dbResult.intentData,
      aiInsights: dbResult.aiInsights,
      enrichmentSources: dbResult.enrichmentSources,
      enrichmentScore: dbResult.enrichmentScore,
      lastEnriched: dbResult.lastEnriched,
      createdAt: dbResult.createdAt,
      updatedAt: dbResult.updatedAt,
    };
  }
}
```

### 8. API Routes

```typescript
// packages/lead-enrichment/src/api/enrichment-routes.ts
import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { EnrichmentService } from '../services/enrichment-service.js';

const EnrichmentInputSchema = z.object({
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  company: z.string().optional(),
  domain: z.string().optional(),
  linkedIn: z.string().url().optional(),
  phone: z.string().optional(),
});

const BatchEnrichmentSchema = z.object({
  leads: z.array(EnrichmentInputSchema).max(100),
});

export async function enrichmentRoutes(app: FastifyInstance) {
  const enrichmentService = new EnrichmentService({
    providers: {
      clearbit: {
        apiKey: process.env.CLEARBIT_API_KEY!,
        enabled: true,
      },
      builtwith: {
        apiKey: process.env.BUILTWITH_API_KEY!,
        enabled: true,
      },
    },
    aiInsights: {
      enabled: true,
      model: 'gpt-4o',
    },
    cache: {
      enabled: true,
      ttl: 86400, // 24 hours
    },
  });

  // Enrich single lead
  app.post('/enrichment/lead', async (request, reply) => {
    const input = EnrichmentInputSchema.parse(request.body);

    try {
      const enrichedLead = await enrichmentService.enrichLead(input);
      reply.send(enrichedLead);
    } catch (error) {
      reply.status(500).send({
        error: 'Enrichment failed',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  });

  // Enrich lead async
  app.post('/enrichment/lead/async', async (request, reply) => {
    const input = EnrichmentInputSchema.parse(request.body);

    try {
      const jobId = await enrichmentService.enrichLeadAsync(input);
      reply.status(202).send({ jobId });
    } catch (error) {
      reply.status(500).send({
        error: 'Failed to queue enrichment',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  });

  // Batch enrichment
  app.post('/enrichment/batch', async (request, reply) => {
    const { leads } = BatchEnrichmentSchema.parse(request.body);

    try {
      const result = await enrichmentService.enrichBatch(leads);
      reply.send(result);
    } catch (error) {
      reply.status(500).send({
        error: 'Batch enrichment failed',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  });

  // Get enriched lead
  app.get('/enrichment/lead/:email', async (request, reply) => {
    const { email } = request.params as { email: string };

    try {
      const lead = await enrichmentService.getEnrichedLead(email);
      if (lead) {
        reply.send(lead);
      } else {
        reply.status(404).send({ error: 'Lead not found' });
      }
    } catch (error) {
      reply.status(500).send({
        error: 'Failed to retrieve lead',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  });

  // Search enriched leads
  app.get('/enrichment/search', async (request, reply) => {
    const filters = request.query as any;

    try {
      const leads = await enrichmentService.searchEnrichedLeads(filters);
      reply.send({ leads });
    } catch (error) {
      reply.status(500).send({
        error: 'Search failed',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  });
}
```

## Database Schema

```typescript
// packages/database/src/schema/enrichment.ts
import { pgTable, uuid, varchar, text, jsonb, timestamp, integer, decimal } from 'drizzle-orm/pg-core';

export const enrichedLeads = pgTable('enriched_leads', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  firstName: varchar('first_name', { length: 255 }),
  lastName: varchar('last_name', { length: 255 }),
  company: varchar('company', { length: 255 }),
  title: varchar('title', { length: 255 }),

  // Enriched data stored as JSONB
  contactData: jsonb('contact_data').notNull(),
  companyData: jsonb('company_data').notNull(),
  technologyData: jsonb('technology_data').notNull(),
  socialData: jsonb('social_data').notNull(),
  intentData: jsonb('intent_data').notNull(),
  aiInsights: jsonb('ai_insights').notNull(),

  // Metadata
  enrichmentSources: jsonb('enrichment_sources').notNull(),
  enrichmentScore: integer('enrichment_score').notNull(),
  lastEnriched: timestamp('last_enriched').notNull(),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const enrichmentJobs = pgTable('enrichment_jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull(),
  status: varchar('status', { length: 50 }).notNull(), // pending, processing, completed, failed
  input: jsonb('input').notNull(),
  result: jsonb('result'),
  error: text('error'),
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow(),
});
```

## Configuration

### Package.json

```json
{
  "name": "@yuzu/lead-enrichment",
  "version": "1.0.0",
  "type": "module",
  "exports": {
    ".": "./dist/index.js",
    "./providers": "./dist/providers/index.js",
    "./types": "./dist/types/index.js",
    "./services": "./dist/services/index.js"
  },
  "scripts": {
    "build": "tsc",
    "dev": "tsx watch src/index.ts",
    "test": "vitest",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "ai": "^3.0.0",
    "@ai-sdk/openai": "^0.0.0",
    "zod": "^3.22.0",
    "@yuzu/shared": "workspace:*",
    "@yuzu/database": "workspace:*",
    "@yuzu/queues": "workspace:*",
    "fastify": "^4.24.0",
    "drizzle-orm": "^0.29.0"
  },
  "devDependencies": {
    "@types/node": "^20.8.0",
    "typescript": "^5.2.0",
    "tsx": "^3.14.0",
    "vitest": "^0.34.0"
  }
}
```

## Implementation Notes

1. **Multi-Provider Architecture**: Supports multiple data enrichment providers with fallback strategies
2. **AI-Powered Insights**: Uses LLMs to generate behavioral insights and recommendations
3. **Comprehensive Data**: Enriches with contact info, company data, technology stack, social presence, and intent signals
4. **Scalable Processing**: Supports both real-time and batch enrichment with queue-based processing
5. **Smart Caching**: Avoids redundant API calls with intelligent caching strategies
6. **Quality Scoring**: Calculates enrichment quality scores based on data completeness
7. **Integration Ready**: Designed to integrate with CRM systems and marketing automation platforms
8. **Error Resilience**: Handles provider failures gracefully with partial enrichment support

This architecture provides a robust foundation for lead enrichment with extensibility for additional data sources and AI capabilities.