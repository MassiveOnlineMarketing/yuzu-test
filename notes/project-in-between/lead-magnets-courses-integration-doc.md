# 🧲 Lead Magnets & Courses Integration

**Feature:** Intelligent content recommendations by AI agents
**Target Users:** Businesses wanting to nurture leads through educational content
**Agent Integration:** All specialized agents can recommend relevant content

---

## 📋 Integration Overview

This system allows businesses to upload lead magnets (free resources) and courses (paid content) that AI agents can intelligently recommend during conversations based on context, industry, and conversation flow.

### **Core Capabilities**
- **Content Management**: Businesses upload and categorize content
- **AI Recommendations**: Agents suggest relevant content during conversations
- **Lead Capture**: Free resources capture lead information
- **Conversion Tracking**: Track content engagement and conversions
- **Multi-Agent Integration**: All agents can access and recommend content

---

## 🏗️ Architecture Design

### **Package Structure**
```
@repo/content/                 # New package for content management
├── src/
│   ├── types.ts              # Content types and schemas
│   ├── ContentService.ts     # Content CRUD operations
│   ├── RecommendationEngine.ts # AI-powered content matching
│   ├── CategoryManager.ts    # Content categorization
│   └── __tests__/

@repo/tools/src/content/       # Tools for AI agents
├── ContentTools.ts           # Tools for content recommendations
└── index.ts

@repo/database/               # Extended with content tables
├── schema/content.sql        # Content, categories, engagement tables
└── migrations/
```

### **Database Schema**
```sql
-- Lead magnets and courses
CREATE TABLE content_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL,
  type content_type NOT NULL, -- 'lead_magnet' | 'course' | 'webinar' | 'ebook'
  title VARCHAR(255) NOT NULL,
  description TEXT,
  content_url TEXT, -- URL to PDF, video, course platform
  thumbnail_url TEXT,
  price_cents INTEGER DEFAULT 0, -- 0 for free lead magnets

  -- Categorization
  category_id UUID,
  tags TEXT[], -- ['beginner', 'advanced', 'healthcare', 'marketing']
  target_audience TEXT[], -- ['healthcare_providers', 'small_business', 'enterprise']

  -- Recommendation metadata
  keywords TEXT[], -- For content matching
  pain_points TEXT[], -- ['high_costs', 'time_management', 'patient_retention']
  industries TEXT[], -- ['healthcare', 'ecommerce', 'saas']
  conversation_phases TEXT[], -- ['discovery', 'problem', 'solution', 'closing']

  -- Engagement
  download_count INTEGER DEFAULT 0,
  conversion_rate DECIMAL(5,4), -- For lead magnets to paid conversion

  -- Status
  status content_status DEFAULT 'draft', -- 'draft' | 'published' | 'archived'
  published_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Content categories for organization
CREATE TABLE content_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  color VARCHAR(7), -- Hex color for UI
  created_at TIMESTAMP DEFAULT NOW()
);

-- Track content engagement and recommendations
CREATE TABLE content_engagements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id UUID REFERENCES content_items(id),
  lead_id VARCHAR(255), -- From conversation context
  agent_type VARCHAR(100), -- Which agent recommended it
  conversation_id UUID,

  -- Engagement metrics
  recommended_at TIMESTAMP DEFAULT NOW(),
  clicked_at TIMESTAMP,
  downloaded_at TIMESTAMP,
  completed_at TIMESTAMP, -- For courses

  -- Context when recommended
  conversation_phase VARCHAR(50),
  recommendation_reason TEXT,
  confidence_score DECIMAL(3,2) -- AI confidence in recommendation
);
```

---

## 🔧 Implementation

### **Phase 1: Content Management Service**

#### **Core Content Types**
```typescript
// @repo/content/src/types.ts

export type ContentType = 'lead_magnet' | 'course' | 'webinar' | 'ebook' | 'checklist' | 'template';
export type ContentStatus = 'draft' | 'published' | 'archived';
export type ConversationPhase = 'discovery' | 'problem' | 'implication' | 'need_payoff' | 'closing';

export interface ContentItem {
  id: string;
  companyId: string;
  type: ContentType;
  title: string;
  description: string;
  contentUrl: string;
  thumbnailUrl?: string;
  priceCents: number; // 0 for free lead magnets

  // Categorization
  categoryId?: string;
  tags: string[];
  targetAudience: string[];

  // AI Recommendation metadata
  keywords: string[];
  painPoints: string[];
  industries: string[];
  conversationPhases: ConversationPhase[];

  // Analytics
  downloadCount: number;
  conversionRate?: number;

  // Status
  status: ContentStatus;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContentRecommendation {
  content: ContentItem;
  confidence: number; // 0-1 score
  reason: string;
  matchingFactors: {
    industry: boolean;
    painPoint: boolean;
    conversationPhase: boolean;
    keywords: string[];
  };
}

export interface ContentEngagement {
  contentId: string;
  leadId: string;
  agentType: string;
  conversationId: string;
  recommendedAt: Date;
  clickedAt?: Date;
  downloadedAt?: Date;
  completedAt?: Date;
  conversationPhase: string;
  recommendationReason: string;
  confidenceScore: number;
}
```

#### **Content Service Implementation**
```typescript
// @repo/content/src/ContentService.ts

export class ContentService {
  constructor(
    private db: IDatabase,
    private recommendationEngine: ContentRecommendationEngine
  ) {}

  // CRUD operations
  async createContent(companyId: string, data: CreateContentRequest): Promise<ContentItem> {
    const content: ContentItem = {
      id: generateId(),
      companyId,
      ...data,
      downloadCount: 0,
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await this.db.insert('content_items', content);
    return content;
  }

  async getContentByCompany(companyId: string, filters?: {
    type?: ContentType;
    status?: ContentStatus;
    category?: string;
  }): Promise<ContentItem[]> {
    return await this.db.query('content_items', {
      company_id: companyId,
      ...filters
    });
  }

  async updateContent(contentId: string, updates: Partial<ContentItem>): Promise<ContentItem> {
    const updated = await this.db.update('content_items', contentId, {
      ...updates,
      updated_at: new Date()
    });
    return updated;
  }

  async publishContent(contentId: string): Promise<ContentItem> {
    return await this.updateContent(contentId, {
      status: 'published',
      publishedAt: new Date()
    });
  }

  // Recommendation methods
  async getRecommendations(
    companyId: string,
    context: RecommendationContext
  ): Promise<ContentRecommendation[]> {
    const availableContent = await this.getContentByCompany(companyId, {
      status: 'published'
    });

    return await this.recommendationEngine.recommend(availableContent, context);
  }

  async trackEngagement(engagement: Omit<ContentEngagement, 'recommendedAt'>): Promise<void> {
    await this.db.insert('content_engagements', {
      ...engagement,
      recommended_at: new Date()
    });
  }

  async updateEngagement(
    engagementId: string,
    update: { clicked?: Date; downloaded?: Date; completed?: Date }
  ): Promise<void> {
    await this.db.update('content_engagements', engagementId, {
      clicked_at: update.clicked,
      downloaded_at: update.downloaded,
      completed_at: update.completed
    });
  }

  // Analytics
  async getContentAnalytics(contentId: string, timeRange?: DateRange): Promise<ContentAnalytics> {
    const engagements = await this.db.query('content_engagements', {
      content_id: contentId,
      recommended_at: timeRange
    });

    return {
      totalRecommendations: engagements.length,
      clickRate: engagements.filter(e => e.clicked_at).length / engagements.length,
      downloadRate: engagements.filter(e => e.downloaded_at).length / engagements.length,
      completionRate: engagements.filter(e => e.completed_at).length / engagements.length,
      topRecommendingAgents: this.getTopAgents(engagements),
      conversionsByPhase: this.groupByPhase(engagements)
    };
  }
}
```

#### **AI Recommendation Engine**
```typescript
// @repo/content/src/RecommendationEngine.ts

export interface RecommendationContext {
  // Conversation context
  leadId: string;
  conversationPhase: ConversationPhase;
  conversationHistory: string[];
  detectedPainPoints: string[];

  // Business context
  industry: string;
  businessSize: 'startup' | 'sme' | 'enterprise';

  // Lead context
  leadProfile?: {
    seniority?: string;
    interests?: string[];
    previousEngagements?: string[];
  };

  // Current conversation
  currentMessage: string;
  agentType: string;
}

export class ContentRecommendationEngine {
  async recommend(
    availableContent: ContentItem[],
    context: RecommendationContext
  ): Promise<ContentRecommendation[]> {
    const recommendations: ContentRecommendation[] = [];

    for (const content of availableContent) {
      const score = await this.calculateRelevanceScore(content, context);

      if (score.confidence > 0.3) { // Minimum threshold
        recommendations.push({
          content,
          confidence: score.confidence,
          reason: score.reason,
          matchingFactors: score.matchingFactors
        });
      }
    }

    // Sort by confidence and return top 3
    return recommendations
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 3);
  }

  private async calculateRelevanceScore(
    content: ContentItem,
    context: RecommendationContext
  ): Promise<{
    confidence: number;
    reason: string;
    matchingFactors: ContentRecommendation['matchingFactors'];
  }> {
    let confidence = 0;
    const matchingFactors: ContentRecommendation['matchingFactors'] = {
      industry: false,
      painPoint: false,
      conversationPhase: false,
      keywords: []
    };
    let reasons: string[] = [];

    // Industry match (25% weight)
    if (content.industries.includes(context.industry)) {
      confidence += 0.25;
      matchingFactors.industry = true;
      reasons.push(`relevant for ${context.industry} industry`);
    }

    // Pain point match (30% weight)
    const painPointMatch = content.painPoints.some(pp =>
      context.detectedPainPoints.includes(pp)
    );
    if (painPointMatch) {
      confidence += 0.30;
      matchingFactors.painPoint = true;
      reasons.push('addresses detected pain points');
    }

    // Conversation phase match (20% weight)
    if (content.conversationPhases.includes(context.conversationPhase)) {
      confidence += 0.20;
      matchingFactors.conversationPhase = true;
      reasons.push(`appropriate for ${context.conversationPhase} phase`);
    }

    // Keyword relevance (15% weight)
    const keywordMatches = await this.findKeywordMatches(
      content.keywords,
      context.conversationHistory.join(' ') + ' ' + context.currentMessage
    );
    if (keywordMatches.length > 0) {
      confidence += 0.15 * (keywordMatches.length / content.keywords.length);
      matchingFactors.keywords = keywordMatches;
      reasons.push(`matches keywords: ${keywordMatches.join(', ')}`);
    }

    // Target audience match (10% weight)
    const audienceMatch = this.checkAudienceMatch(content.targetAudience, context);
    if (audienceMatch) {
      confidence += 0.10;
      reasons.push('matches target audience');
    }

    return {
      confidence: Math.min(confidence, 1.0),
      reason: reasons.join(', '),
      matchingFactors
    };
  }

  private async findKeywordMatches(contentKeywords: string[], conversationText: string): Promise<string[]> {
    const matches: string[] = [];
    const lowercaseText = conversationText.toLowerCase();

    for (const keyword of contentKeywords) {
      if (lowercaseText.includes(keyword.toLowerCase())) {
        matches.push(keyword);
      }
    }

    return matches;
  }

  private checkAudienceMatch(targetAudience: string[], context: RecommendationContext): boolean {
    // Match based on business size, industry, or lead profile
    if (targetAudience.includes(context.businessSize)) return true;
    if (targetAudience.includes(context.industry)) return true;

    // Additional matching logic based on lead profile
    return false;
  }
}
```

### **Phase 2: AI Agent Integration**

#### **Content Tools for Agents**
```typescript
// @repo/tools/src/content/ContentTools.ts

import { ContentService } from '@repo/content';

export const CONTENT_TOOLS = {
  get_content_recommendations: {
    name: 'get_content_recommendations',
    description: 'Get relevant lead magnets and courses to recommend based on conversation context',
    parameters: {
      type: 'object',
      properties: {
        companyId: { type: 'string' },
        conversationPhase: {
          type: 'string',
          enum: ['discovery', 'problem', 'implication', 'need_payoff', 'closing']
        },
        detectedPainPoints: {
          type: 'array',
          items: { type: 'string' }
        },
        conversationHistory: {
          type: 'array',
          items: { type: 'string' }
        },
        currentMessage: { type: 'string' }
      },
      required: ['companyId', 'conversationPhase', 'currentMessage']
    },
    async execute(params: {
      companyId: string;
      conversationPhase: string;
      detectedPainPoints?: string[];
      conversationHistory?: string[];
      currentMessage: string;
      leadId: string;
      industry: string;
      agentType: string;
    }) {
      const recommendations = await ContentService.getRecommendations(params.companyId, {
        leadId: params.leadId,
        conversationPhase: params.conversationPhase as ConversationPhase,
        conversationHistory: params.conversationHistory || [],
        detectedPainPoints: params.detectedPainPoints || [],
        industry: params.industry,
        businessSize: 'sme', // Could be derived from company data
        currentMessage: params.currentMessage,
        agentType: params.agentType
      });

      // Track that recommendations were generated
      for (const rec of recommendations) {
        await ContentService.trackEngagement({
          contentId: rec.content.id,
          leadId: params.leadId,
          agentType: params.agentType,
          conversationId: params.leadId, // Simplified
          conversationPhase: params.conversationPhase,
          recommendationReason: rec.reason,
          confidenceScore: rec.confidence
        });
      }

      return recommendations;
    }
  },

  recommend_content: {
    name: 'recommend_content',
    description: 'Actively recommend specific content to the lead',
    parameters: {
      type: 'object',
      properties: {
        contentId: { type: 'string' },
        customMessage: { type: 'string' },
        urgency: { type: 'string', enum: ['low', 'medium', 'high'] }
      },
      required: ['contentId']
    },
    async execute(params: { contentId: string; customMessage?: string; urgency?: string }) {
      // Get content details for recommendation
      const content = await ContentService.getById(params.contentId);

      return {
        content,
        recommendationMessage: params.customMessage || this.generateRecommendationMessage(content),
        urgency: params.urgency || 'medium'
      };
    }
  }
};

function generateRecommendationMessage(content: ContentItem): string {
  const templates = {
    lead_magnet: `I have a great ${content.title} that might help you with this. It's completely free and covers exactly what we've been discussing. Would you like me to send you the link?`,
    course: `Based on our conversation, I think you'd really benefit from our ${content.title} course. It goes deep into ${content.description}. Would you be interested in learning more?`,
    checklist: `I have a practical ${content.title} checklist that could be really useful for your situation. It's free and you can download it right now. Interested?`,
    webinar: `We have an upcoming webinar on ${content.title} that would be perfect for you. It covers exactly the challenges you mentioned. Would you like me to reserve a spot?`
  };

  return templates[content.type] || `I have a resource about ${content.title} that might be helpful for you. Would you be interested?`;
}
```

#### **Enhanced Agent Implementation**
```typescript
// @repo/agents/src/healthcare/HealthcareAppointmentAgent.ts (Enhanced)

export class HealthcareAppointmentAgent extends SpecializedAgent {
  protected specializedTools = [
    'book_appointment',
    'check_availability',
    'cancel_appointment',
    'get_content_recommendations', // NEW
    'recommend_content' // NEW
  ];

  async handleSpecializedScenarios(scenario: string): Promise<ProcessMessageResponse> {
    switch (scenario) {
      case 'patient_education':
        return await this.handlePatientEducation();

      case 'pre_appointment_prep':
        return await this.handlePreAppointmentPrep();

      case 'post_appointment_follow_up':
        return await this.handlePostAppointmentFollowUp();

      default:
        return await super.processMessage(request);
    }
  }

  private async handlePatientEducation(): Promise<ProcessMessageResponse> {
    // Get relevant educational content
    const recommendations = await this.toolExecutor.execute('get_content_recommendations', {
      companyId: this.context.customerId,
      conversationPhase: 'problem',
      detectedPainPoints: ['dental_anxiety', 'treatment_cost'],
      currentMessage: this.context.currentMessage,
      leadId: this.context.leadId,
      industry: 'healthcare',
      agentType: 'healthcare-appointment'
    });

    if (recommendations.length > 0) {
      const bestRecommendation = recommendations[0];

      return {
        message: `I understand your concerns about the treatment. I actually have a helpful guide called "${bestRecommendation.content.title}" that explains everything you need to know about the procedure, including costs and what to expect. It's helped many of our patients feel more confident. Would you like me to send it to you?`,
        toolCalls: [{
          name: 'get_content_recommendations',
          parameters: recommendations,
          result: bestRecommendation
        }],
        confidence: 0.9,
        suggestedActions: ['send_educational_content', 'book_consultation']
      };
    }

    return {
      message: "I understand your concerns. Let me connect you with more information about the treatment process.",
      confidence: 0.7
    };
  }

  private async handlePreAppointmentPrep(): Promise<ProcessMessageResponse> {
    const prepContent = await this.toolExecutor.execute('get_content_recommendations', {
      companyId: this.context.customerId,
      conversationPhase: 'need_payoff',
      detectedPainPoints: ['appointment_prep'],
      currentMessage: "appointment preparation",
      leadId: this.context.leadId,
      industry: 'healthcare',
      agentType: 'healthcare-appointment'
    });

    if (prepContent.length > 0) {
      return {
        message: `Great! Your appointment is confirmed. I'll send you our appointment preparation guide so you know exactly what to expect and how to prepare. This helps ensure your visit goes smoothly.`,
        toolCalls: [{
          name: 'recommend_content',
          parameters: {
            contentId: prepContent[0].content.id,
            customMessage: "Here's your appointment prep guide"
          }
        }],
        confidence: 0.95
      };
    }

    return {
      message: "Your appointment is confirmed! I'll send you details about what to expect.",
      confidence: 0.8
    };
  }
}
```

#### **E-commerce Agent Example**
```typescript
// @repo/agents/src/ecommerce/EcommerceSalesAgent.ts (Enhanced)

export class EcommerceSalesAgent extends SpecializedAgent {
  async handleProductEducation(): Promise<ProcessMessageResponse> {
    const recommendations = await this.toolExecutor.execute('get_content_recommendations', {
      companyId: this.context.customerId,
      conversationPhase: 'discovery',
      detectedPainPoints: ['product_uncertainty', 'feature_comparison'],
      currentMessage: this.context.currentMessage,
      leadId: this.context.leadId,
      industry: 'ecommerce',
      agentType: 'ecommerce-sales'
    });

    if (recommendations.length > 0) {
      const guide = recommendations.find(r => r.content.type === 'lead_magnet');

      if (guide) {
        return {
          message: `I can see you're trying to find the right solution. I have a really helpful product comparison guide that breaks down all the features and helps you choose what's best for your needs. It's free and takes just 2 minutes to read. Want me to send it over?`,
          toolCalls: [{
            name: 'recommend_content',
            parameters: {
              contentId: guide.content.id,
              urgency: 'medium'
            }
          }],
          confidence: 0.85
        };
      }
    }

    return await super.processMessage(request);
  }
}
```

### **Phase 3: Business Management Interface**

#### **API Endpoints for Content Management**
```typescript
// apps/api/app/api/content/route.ts

export async function GET(request: NextRequest) {
  const companyId = await getCompanyIdFromAuth(request);
  const { searchParams } = new URL(request.url);

  const filters = {
    type: searchParams.get('type') as ContentType,
    status: searchParams.get('status') as ContentStatus,
    category: searchParams.get('category')
  };

  const content = await ContentService.getContentByCompany(companyId, filters);
  return NextResponse.json(content);
}

export async function POST(request: NextRequest) {
  const companyId = await getCompanyIdFromAuth(request);
  const data = await request.json();

  const content = await ContentService.createContent(companyId, data);
  return NextResponse.json(content);
}

// apps/api/app/api/content/[id]/analytics/route.ts
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const analytics = await ContentService.getContentAnalytics(params.id);
  return NextResponse.json(analytics);
}
```

---

## 🎯 Use Case Examples

### **Healthcare Practice**
```typescript
// Content they might upload:
{
  title: "Dental Anxiety: What to Expect at Your First Visit",
  type: "lead_magnet",
  painPoints: ["dental_anxiety", "first_visit_fears"],
  conversationPhases: ["discovery", "problem"],
  industries: ["healthcare"],
  targetAudience: ["new_patients", "anxious_patients"]
}

// AI recommendation during conversation:
Patient: "I'm really nervous about dental work"
Agent: "I completely understand - that's very common. I have a guide specifically about overcoming dental anxiety that many patients find really helpful. It explains exactly what happens during your first visit. Would you like me to send it to you?"
```

### **SaaS Company**
```typescript
// Content they might upload:
{
  title: "SaaS ROI Calculator & Implementation Guide",
  type: "course",
  priceCents: 9700, // $97
  painPoints: ["roi_uncertainty", "implementation_complexity"],
  conversationPhases: ["implication", "need_payoff"],
  industries: ["saas", "enterprise"],
  targetAudience: ["decision_makers", "it_managers"]
}

// AI recommendation:
Prospect: "I need to justify this investment to my board"
Agent: "That's exactly what our ROI Calculator course is designed for. It includes templates for board presentations and real case studies from companies your size. It's helped hundreds of IT leaders get buy-in. Interested?"
```

### **E-commerce Store**
```typescript
// Content they might upload:
{
  title: "Size Guide & Fit Guarantee Checklist",
  type: "checklist",
  priceCents: 0, // Free lead magnet
  painPoints: ["sizing_uncertainty", "return_concerns"],
  conversationPhases: ["discovery", "problem"],
  industries: ["ecommerce", "fashion"],
  keywords: ["size", "fit", "returns", "guarantee"]
}

// AI recommendation:
Customer: "I'm not sure about the sizing"
Agent: "No worries! I have a comprehensive size guide that includes a fit guarantee checklist. It shows you exactly how to measure and what to do if the fit isn't perfect. Plus, it explains our hassle-free return policy. Want me to send it over? It's free!"
```

---

## 📊 Analytics & Insights

### **Content Performance Metrics**
- **Recommendation Rate**: How often content is suggested by agents
- **Click-through Rate**: From recommendation to content access
- **Download Rate**: For lead magnets
- **Completion Rate**: For courses and longer content
- **Lead Conversion**: From content engagement to sales
- **Agent Performance**: Which agents are best at content recommendations

### **Business Intelligence**
- **Top Performing Content** by industry/agent type
- **Content Gaps** - where recommendations fail to match context
- **Optimization Opportunities** - improve targeting metadata
- **ROI Analysis** - content creation cost vs lead value generated

---

## ✅ Implementation Checklist

- [ ] **Create content package** with types and service
- [ ] **Setup database tables** for content management
- [ ] **Build recommendation engine** with AI scoring
- [ ] **Create content tools** for AI agents
- [ ] **Update specialized agents** with content capabilities
- [ ] **Build management API endpoints** for businesses
- [ ] **Create frontend dashboard** for content management
- [ ] **Setup analytics tracking** and reporting
- [ ] **Test content recommendations** across all agent types
- [ ] **Monitor performance** and optimize recommendation accuracy

---

## 🔗 Related Documentation

- **[Multi-Agent Architecture](../architecture/08-multi-agent-architecture.md)** - How all agents use content
- **[Tools Integration](../tools/tool-system.md)** - Content tool implementation
- **[Database Schema](../database/schema.md)** - Content tables and relationships
- **[Package Structure](../architecture/01-package-structure.md)** - Where content package fits

**This content system transforms every conversation into a potential lead nurturing opportunity, with AI agents intelligently matching educational resources to customer needs!**