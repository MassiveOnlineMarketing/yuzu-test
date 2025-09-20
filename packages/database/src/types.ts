// TypeScript type definitions for Yuzu CRM database models
// Additional types and interfaces that extend Prisma generated types

import type {
  User,
  Contact,
  Company,
  Lead,
  Opportunity,
  Campaign,
  EmailSequence,
  CampaignRecipient,
  Conversation,
  Message,
  LeadActivity,
  AIHandover,
  EmailEvent,
  AttributionTouchpoint,
} from '@prisma/client'

// =============================================================================
// EXTENDED TYPES WITH RELATIONS
// =============================================================================

export type UserWithDetails = User & {
  companies: Company[]
  contacts: Contact[]
  leads: Lead[]
  opportunities: Opportunity[]
  campaigns: Campaign[]
  conversations: Conversation[]
}

export type ContactWithDetails = Contact & {
  company?: Company
  leads: Lead[]
  opportunities: Opportunity[]
  campaignRecipients: CampaignRecipient[]
  conversations: Conversation[]
  leadActivities: LeadActivity[]
}

export type LeadWithDetails = Lead & {
  contact: Contact & {
    company?: Company
  }
  assignedUser?: User
  opportunity?: Opportunity
  activities: LeadActivity[]
  aiHandovers: AIHandover[]
}

export type OpportunityWithDetails = Opportunity & {
  lead: Lead & {
    contact: Contact & {
      company?: Company
    }
  }
  assignedUser: User
  owner: User
  activities: LeadActivity[]
}

export type CampaignWithStats = Campaign & {
  emailSequences: EmailSequence[]
  recipients: (CampaignRecipient & {
    contact: Contact
  })[]
  analytics: {
    totalRecipients: number
    emailsSent: number
    emailsOpened: number
    emailsClicked: number
    emailsReplied: number
    leadsCreated: number
    opportunitiesCreated: number
    conversionRate: number
    roi: number
  }
}

export type ConversationWithMessages = Conversation & {
  contact: Contact & {
    company?: Company
  }
  lead?: Lead
  messages: Message[]
  aiHandovers: AIHandover[]
}

// =============================================================================
// ANALYTICS & INSIGHTS TYPES
// =============================================================================

export interface LeadScoringProfile {
  name: string
  description: string
  criteria: {
    demographic: {
      weight: number
      factors: {
        jobTitle: string[]
        seniority: string[]
        industry: string[]
        companySize: string[]
      }
    }
    firmographic: {
      weight: number
      factors: {
        revenue: string[]
        employees: number[]
        technologies: string[]
        geography: string[]
      }
    }
    behavioral: {
      weight: number
      factors: {
        emailEngagement: number
        websiteActivity: number
        contentDownloads: number
        eventAttendance: number
      }
    }
    intent: {
      weight: number
      factors: {
        searchBehavior: string[]
        competitorResearch: boolean
        pricingPageVisits: number
        demoRequests: boolean
      }
    }
  }
}

export interface ConversationInsights {
  id: string
  conversationId: string
  extractedAt: Date
  insights: {
    painPoints: Array<{
      category: string
      description: string
      severity: 'low' | 'medium' | 'high' | 'critical'
      confidence: number
    }>
    buyingSignals: Array<{
      type: string
      description: string
      strength: 'weak' | 'medium' | 'strong'
      confidence: number
    }>
    budget: {
      mentioned: boolean
      range?: string
      approvalProcess?: string
      concerns?: string[]
    }
    timeline: {
      mentioned: boolean
      urgency?: 'low' | 'medium' | 'high'
      decisionDate?: string
      implementationTimeline?: string
    }
    competition: {
      mentioned: string[]
      incumbent?: string
      evaluation?: string[]
    }
    decisionMakers: Array<{
      name?: string
      role: string
      influence: 'low' | 'medium' | 'high'
      sentiment: 'positive' | 'neutral' | 'negative'
    }>
    nextSteps: Array<{
      action: string
      owner: 'prospect' | 'sales' | 'both'
      deadline?: string
      priority: 'low' | 'medium' | 'high'
    }>
  }
}

export interface CampaignPerformanceMetrics {
  campaignId: string
  period: {
    start: Date
    end: Date
  }
  metrics: {
    // Email metrics
    sent: number
    delivered: number
    opened: number
    clicked: number
    replied: number
    bounced: number
    unsubscribed: number
    
    // Engagement rates
    deliveryRate: number
    openRate: number
    clickRate: number
    replyRate: number
    unsubscribeRate: number
    
    // Conversion metrics
    leadsGenerated: number
    opportunitiesCreated: number
    dealsClosed: number
    revenue: number
    
    // Attribution
    firstTouchContributions: number
    lastTouchContributions: number
    multiTouchContributions: number
    
    // ROI metrics
    spend: number
    costPerLead: number
    costPerOpportunity: number
    roi: number
  }
  
  // Segmentation performance
  segmentPerformance: Array<{
    segment: string
    criteria: Record<string, any>
    metrics: Partial<CampaignPerformanceMetrics['metrics']>
  }>
  
  // A/B test results
  abTestResults?: Array<{
    variant: string
    metrics: Partial<CampaignPerformanceMetrics['metrics']>
    statisticalSignificance: number
    winner: boolean
  }>
}

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  meta?: {
    timestamp: string
    requestId: string
    version: string
  }
}

// =============================================================================
// SEARCH & FILTER TYPES
// =============================================================================

export interface ContactSearchFilters {
  query?: string
  companyId?: string
  tags?: string[]
  leadScore?: {
    min?: number
    max?: number
  }
  lastContactedAt?: {
    from?: Date
    to?: Date
  }
  optInStatus?: string[]
  source?: string[]
}

export interface LeadSearchFilters {
  query?: string
  stage?: string[]
  status?: string[]
  source?: string[]
  assignedTo?: string[]
  qualificationStatus?: string[]
  score?: {
    min?: number
    max?: number
  }
  expectedCloseDate?: {
    from?: Date
    to?: Date
  }
  estimatedValue?: {
    min?: number
    max?: number
  }
}

export interface CampaignSearchFilters {
  query?: string
  type?: string[]
  status?: string[]
  objective?: string[]
  createdBy?: string[]
  dateRange?: {
    from?: Date
    to?: Date
  }
  performance?: {
    minConversionRate?: number
    minROI?: number
  }
}

// =============================================================================
// EVENT & WEBHOOK TYPES
// =============================================================================

export interface WebhookEvent {
  id: string
  type: string
  source: 'unipile' | 'internal' | 'external'
  timestamp: Date
  data: Record<string, any>
  retryCount: number
  processed: boolean
  processedAt?: Date
  error?: string
}

export interface EmailWebhookPayload {
  messageId: string
  accountId: string
  eventType: 'sent' | 'delivered' | 'opened' | 'clicked' | 'replied' | 'bounced'
  timestamp: Date
  recipientEmail: string
  metadata: {
    campaignId?: string
    sequenceId?: string
    sequenceStep?: number
  }
  eventData: Record<string, any>
}

// =============================================================================
// CONFIGURATION TYPES
// =============================================================================

export interface DatabaseConfig {
  url: string
  maxConnections: number
  connectionTimeout: number
  queryTimeout: number
  ssl: boolean
  logging: {
    level: 'debug' | 'info' | 'warn' | 'error'
    queries: boolean
    errors: boolean
  }
  migrations: {
    autoRun: boolean
    skipSeed: boolean
  }
}

// Re-export Prisma types
export type * from '@prisma/client'
