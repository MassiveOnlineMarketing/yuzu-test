# 🎯 Core Interfaces & Type Definitions

**Version:** 3.0
**Status:** Implementation Ready
**Last Updated:** September 2024

> **Complete TypeScript interface definitions and contracts for the entire Yuzu platform**

---

## 📋 Table of Contents

- [🏗️ Design Principles](#️-design-principles)
- [🎯 Core Domain Types](#-core-domain-types)
- [🔍 Lead Discovery Interfaces](#-lead-discovery-interfaces)
- [📊 Lead Enrichment Interfaces](#-lead-enrichment-interfaces)
- [💾 CRM System Interfaces](#-crm-system-interfaces)
- [📧 Email Marketing Interfaces](#-email-marketing-interfaces)
- [🤖 AI Agent Interfaces](#-ai-agent-interfaces)
- [🛠️ Tool System Interfaces](#️-tool-system-interfaces)
- [📱 Communication Interfaces](#-communication-interfaces)
- [📈 Analytics Interfaces](#-analytics-interfaces)
- [⚙️ Infrastructure Interfaces](#️-infrastructure-interfaces)

---

## 🏗️ Design Principles

### **Interface-First Architecture**
All Yuzu components depend on well-defined interfaces, enabling:
- **Type Safety**: Complete TypeScript coverage with strict typing
- **Testability**: Easy mocking and unit testing
- **Swappable Implementations**: Interface-based dependency injection
- **Clear Contracts**: Explicit API boundaries between services

### **AI SDK Native Integration**
All AI-related interfaces are built for Vercel AI SDK:
- **Tool Definitions**: Using `tool()` helper with Zod schemas
- **Type Inference**: Full TypeScript support with AI SDK patterns
- **Context Passing**: Proper `experimental_context` handling
- **Error Handling**: Structured error responses for AI interactions

### **Domain-Driven Design**
Interfaces are organized by business domains:
- **Lead Management**: Discovery, enrichment, and lifecycle
- **Engagement**: Email campaigns and conversations
- **Intelligence**: Analytics and predictive insights
- **Infrastructure**: Technical services and integrations

---

## 🎯 Core Domain Types

### **Fundamental Platform Types**

```typescript
// @repo/core/src/types/platform.ts

// Core entity identifiers
export type LeadId = string;
export type CustomerId = string;
export type CampaignId = string;
export type ConversationId = string;
export type AgentId = string;

// Channel types for multi-channel communication
export type ChannelType = 'email' | 'whatsapp' | 'linkedin' | 'instagram' | 'sms' | 'website';

// Lead lifecycle stages
export type LeadStage =
  | 'discovery'      // Just found/imported
  | 'enrichment'     // Being enriched with data
  | 'qualification'  // BANT qualification in progress
  | 'opportunity'    // Qualified lead, sales opportunity
  | 'proposal'       // Proposal sent, negotiation phase
  | 'closed_won'     // Successfully converted
  | 'closed_lost'    // Lost opportunity
  | 'nurture'        // Long-term nurturing
  | 'archived';      // Inactive/unqualified

// Lead status within current stage
export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'responding'
  | 'qualified'
  | 'unqualified'
  | 'hot'
  | 'warm'
  | 'cold'
  | 'do_not_contact';

// Industry classifications
export type IndustryType =
  | 'healthcare'
  | 'ecommerce'
  | 'saas'
  | 'consulting'
  | 'manufacturing'
  | 'real_estate'
  | 'finance'
  | 'education'
  | 'legal'
  | 'other';

// Company size classifications
export type CompanySize =
  | 'startup'        // 1-10 employees
  | 'small'          // 11-50 employees
  | 'medium'         // 51-200 employees
  | 'large'          // 201-1000 employees
  | 'enterprise';    // 1000+ employees

// Geographic regions
export type Region = 'europe' | 'north_america' | 'asia_pacific' | 'latin_america' | 'africa' | 'middle_east';

// Date range utilities
export interface DateRange {
  startDate: Date;
  endDate: Date;
}

// Pagination utilities
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}
```

### **Score and Rating Types**

```typescript
// @repo/core/src/types/scoring.ts

// Standardized scoring (0-100)
export type Score = number; // 0-100

// Confidence levels
export type ConfidenceLevel = 'very_low' | 'low' | 'medium' | 'high' | 'very_high';

// BANT qualification scores
export interface BANTScore {
  budget: Score;
  authority: Score;
  need: Score;
  timeline: Score;
  overall: Score;
  confidence: ConfidenceLevel;
  lastUpdated: Date;
}

// Lead quality assessment
export interface LeadQualityScore {
  fit: Score;           // How well they match ideal customer profile
  intent: Score;        // Buying intent signals
  engagement: Score;    // Response and interaction quality
  overall: Score;       // Weighted combination
  factors: string[];    // Factors that influenced the score
  scoredAt: Date;
}

// Conversion probability prediction
export interface ConversionPrediction {
  probability: number;        // 0-1 probability of conversion
  confidence: ConfidenceLevel;
  timeframe: 'this_week' | 'this_month' | 'this_quarter' | 'beyond';
  influencingFactors: string[];
  recommendedActions: string[];
  lastUpdated: Date;
}
```

---

## 🔍 Lead Discovery Interfaces

### **Lead Discovery Engine**

```typescript
// @repo/core/src/interfaces/lead-discovery.ts

export interface ILeadDiscoveryEngine {
  // Core discovery methods
  discoverFromGoogleMaps(criteria: GoogleMapsDiscoveryCriteria): Promise<BusinessLead[]>;
  trackWebsiteVisitors(trackingConfig: VisitorTrackingConfig): Promise<VisitorLead[]>;
  mineFromSocialMedia(criteria: SocialMediaCriteria): Promise<SocialLead[]>;
  monitorJobBoards(criteria: JobBoardCriteria): Promise<HiringLead[]>;

  // Batch discovery operations
  runDiscoveryBatch(batchConfig: DiscoveryBatchConfig): Promise<DiscoveryBatchResult>;

  // Discovery management
  pauseDiscovery(sourceType: DiscoverySourceType): Promise<void>;
  resumeDiscovery(sourceType: DiscoverySourceType): Promise<void>;
  getDiscoveryStatus(): Promise<DiscoveryStatus>;
}

// Discovery criteria types
export interface GoogleMapsDiscoveryCriteria {
  industry: IndustryType[];
  location: {
    city?: string;
    region?: string;
    country: string;
    radius?: number; // km
  };
  businessSize?: CompanySize[];
  keywords?: string[];
  excludeKeywords?: string[];
  ratingThreshold?: number; // minimum Google rating
  maxResults?: number;
}

export interface VisitorTrackingConfig {
  websiteUrl: string;
  trackingScript: string;
  identificationThreshold: Score; // minimum confidence for identification
  excludeIPs?: string[]; // internal IPs to exclude
  includePages?: string[]; // specific pages to track
  behaviorTracking: {
    timeOnSite: boolean;
    pageViews: boolean;
    scrollDepth: boolean;
    downloadTracking: boolean;
  };
}

export interface SocialMediaCriteria {
  platforms: ('linkedin' | 'twitter' | 'facebook' | 'instagram')[];
  keywords: string[];
  hashtags?: string[];
  geoLocation?: string;
  influencerLevel?: 'any' | 'micro' | 'macro' | 'celebrity';
  engagement?: {
    minLikes?: number;
    minShares?: number;
    minComments?: number;
  };
  timeframe: DateRange;
}

export interface JobBoardCriteria {
  jobBoards: string[]; // URLs or identifiers
  keywords: string[];
  excludeKeywords?: string[];
  locations?: string[];
  experienceLevel?: string[];
  salaryRange?: {
    min?: number;
    max?: number;
    currency: string;
  };
  companySize?: CompanySize[];
  postedWithinDays: number;
}

// Discovery result types
export interface BusinessLead {
  id: LeadId;
  discoverySource: 'google_maps';
  businessName: string;
  address: string;
  phone?: string;
  website?: string;
  email?: string;
  industry: IndustryType;
  rating?: number;
  reviewCount?: number;
  categories: string[];
  operatingHours?: Record<string, string>;
  photos?: string[];
  discoveredAt: Date;
  confidence: ConfidenceLevel;
  additionalData?: Record<string, any>;
}

export interface VisitorLead {
  id: LeadId;
  discoverySource: 'website_visitor';
  companyInfo?: {
    name: string;
    domain: string;
    industry?: IndustryType;
    size?: CompanySize;
  };
  visitorBehavior: {
    sessionDuration: number;
    pagesVisited: string[];
    interactions: string[];
    downloadedAssets?: string[];
    formSubmissions?: any[];
  };
  identificationData?: {
    email?: string;
    phone?: string;
    name?: string;
    jobTitle?: string;
  };
  technicalData: {
    ipAddress: string;
    userAgent: string;
    referrerUrl?: string;
    location?: string;
  };
  discoveredAt: Date;
  confidence: ConfidenceLevel;
}

export interface SocialLead {
  id: LeadId;
  discoverySource: 'social_media';
  platform: string;
  profileInfo: {
    username: string;
    displayName: string;
    bio?: string;
    followerCount?: number;
    followingCount?: number;
    verified?: boolean;
  };
  postInfo: {
    content: string;
    hashtags: string[];
    mentions: string[];
    engagement: {
      likes: number;
      shares: number;
      comments: number;
    };
    postedAt: Date;
  };
  extractedSignals: {
    buyingIntent: Score;
    problemStatement?: string;
    budgetIndicators?: string[];
    timelineSignals?: string[];
  };
  contactInfo?: {
    email?: string;
    phone?: string;
    website?: string;
  };
  discoveredAt: Date;
  confidence: ConfidenceLevel;
}

export interface HiringLead {
  id: LeadId;
  discoverySource: 'job_board';
  jobBoard: string;
  jobPosting: {
    title: string;
    description: string;
    requirements: string[];
    benefits?: string[];
    salaryRange?: string;
    location: string;
    postedDate: Date;
    applicationDeadline?: Date;
  };
  companyInfo: {
    name: string;
    industry?: IndustryType;
    size?: CompanySize;
    website?: string;
  };
  hiringSignals: {
    urgency: 'low' | 'medium' | 'high' | 'urgent';
    teamExpansion: boolean;
    newOfficeOrLocation: boolean;
    skillsGapIndicators: string[];
    budgetIndicators: string[];
  };
  contactInfo?: {
    recruiterName?: string;
    recruiterEmail?: string;
    hrContact?: string;
  };
  discoveredAt: Date;
  confidence: ConfidenceLevel;
}
```

### **Discovery Management**

```typescript
// Discovery batch processing
export interface DiscoveryBatchConfig {
  sources: DiscoverySourceConfig[];
  maxConcurrentSources: number;
  maxLeadsPerSource: number;
  qualityThreshold: Score;
  autoEnrichment: boolean;
  autoAssignment: boolean;
}

export interface DiscoverySourceConfig {
  type: DiscoverySourceType;
  criteria: any; // Type varies by source
  priority: 'low' | 'medium' | 'high';
  enabled: boolean;
}

export type DiscoverySourceType = 'google_maps' | 'website_visitor' | 'social_media' | 'job_board';

export interface DiscoveryBatchResult {
  batchId: string;
  startedAt: Date;
  completedAt?: Date;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  results: {
    [key in DiscoverySourceType]?: {
      leadsFound: number;
      leadsAccepted: number;
      leadsRejected: number;
      errors: string[];
    };
  };
  totalLeadsFound: number;
  totalLeadsAccepted: number;
  performance: {
    executionTimeMs: number;
    averageQualityScore: Score;
    costPerLead: number;
  };
}

export interface DiscoveryStatus {
  isRunning: boolean;
  activeSources: DiscoverySourceType[];
  dailyQuota: {
    used: number;
    limit: number;
    resetTime: Date;
  };
  recentPerformance: {
    last24Hours: DiscoveryPerformanceMetrics;
    last7Days: DiscoveryPerformanceMetrics;
    last30Days: DiscoveryPerformanceMetrics;
  };
}

export interface DiscoveryPerformanceMetrics {
  leadsDiscovered: number;
  averageQuality: Score;
  conversionRate: number; // % of discovered leads that convert
  costPerLead: number;
  timeToFirstContact: number; // average hours
}
```

---

## 📊 Lead Enrichment Interfaces

### **Lead Enrichment Engine**

```typescript
// @repo/core/src/interfaces/lead-enrichment.ts

export interface ILeadEnrichmentEngine {
  // Core enrichment operations
  enrichLead(leadId: LeadId, enrichmentLevel: EnrichmentLevel): Promise<EnrichedLead>;
  enrichBatch(leadIds: LeadId[], config: BatchEnrichmentConfig): Promise<BatchEnrichmentResult>;

  // Specific enrichment services
  enrichCompanyData(companyIdentifier: string): Promise<CompanyEnrichmentData>;
  findContactInfo(companyDomain: string, targetRoles?: string[]): Promise<ContactEnrichmentData[]>;
  analyzeIntent(leadId: LeadId, behaviorData: BehaviorData): Promise<IntentAnalysis>;
  scoreLead(leadId: LeadId): Promise<LeadScoringResult>;

  // Enrichment management
  getEnrichmentStatus(leadId: LeadId): Promise<EnrichmentStatus>;
  retryFailedEnrichment(leadId: LeadId): Promise<EnrichedLead>;
}

// Enrichment configuration
export type EnrichmentLevel = 'basic' | 'standard' | 'premium' | 'enterprise';

export interface BatchEnrichmentConfig {
  enrichmentLevel: EnrichmentLevel;
  maxConcurrent: number;
  retryAttempts: number;
  includeServices: EnrichmentService[];
  excludeServices?: EnrichmentService[];
  costLimits?: {
    maxCostPerLead: number;
    maxTotalCost: number;
  };
}

export type EnrichmentService =
  | 'company_firmographics'
  | 'company_technographics'
  | 'contact_discovery'
  | 'intent_analysis'
  | 'social_profiles'
  | 'financial_data'
  | 'news_monitoring'
  | 'competitor_analysis';

// Enriched lead data structure
export interface EnrichedLead extends BusinessLead {
  enrichmentData: {
    company: CompanyEnrichmentData;
    contacts: ContactEnrichmentData[];
    intent: IntentAnalysis;
    social: SocialEnrichmentData;
    financial: FinancialEnrichmentData;
    competitive: CompetitiveEnrichmentData;
  };
  enrichmentMetadata: {
    enrichedAt: Date;
    enrichmentLevel: EnrichmentLevel;
    dataFreshness: Record<EnrichmentService, Date>;
    confidence: Record<EnrichmentService, ConfidenceLevel>;
    costs: Record<EnrichmentService, number>;
  };
  qualityScore: LeadQualityScore;
  conversionPrediction: ConversionPrediction;
}

// Company enrichment data
export interface CompanyEnrichmentData {
  // Firmographic data
  firmographics: {
    legalName: string;
    tradingNames: string[];
    industry: IndustryType;
    subIndustry: string;
    naicsCode: string;
    sicCode: string;
    employeeCount: number;
    employeeRange: string;
    annualRevenue: number;
    revenueRange: string;
    foundedYear: number;
    headquarters: {
      address: string;
      city: string;
      state: string;
      country: string;
      postalCode: string;
    };
    locations: CompanyLocation[];
    businessModel: string[];
    companyType: 'public' | 'private' | 'nonprofit' | 'government';
  };

  // Technographic data
  technographics: {
    website: {
      domain: string;
      technologies: TechnologyStack;
      analytics: WebsiteAnalytics;
      performance: WebsitePerformance;
    };
    infrastructure: {
      cloudProviders: string[];
      hostingProvider: string;
      cdn: string[];
      emailProvider: string;
    };
    softwareStack: {
      crm: string[];
      marketing: string[];
      analytics: string[];
      ecommerce: string[];
      cms: string[];
      other: Record<string, string[]>;
    };
  };

  // Digital presence
  digitalPresence: {
    website: {
      url: string;
      monthlyVisits: number;
      bounceRate: number;
      averageSessionDuration: number;
      topPages: string[];
      seoScore: Score;
    };
    socialMedia: {
      platform: string;
      url: string;
      followers: number;
      engagement: number;
      lastActivity: Date;
    }[];
    onlineReviews: {
      platform: string;
      rating: number;
      reviewCount: number;
      recentReviews: string[];
    }[];
  };
}

export interface CompanyLocation {
  type: 'headquarters' | 'office' | 'warehouse' | 'retail' | 'other';
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  employeeCount?: number;
  isPrimary: boolean;
}

export interface TechnologyStack {
  frontend: string[];
  backend: string[];
  database: string[];
  analytics: string[];
  marketing: string[];
  productivity: string[];
  security: string[];
  devtools: string[];
}

export interface WebsiteAnalytics {
  monthlyVisits: number;
  bounceRate: number;
  averageSessionDuration: number;
  topTrafficSources: {
    source: string;
    percentage: number;
  }[];
  topCountries: {
    country: string;
    percentage: number;
  }[];
}

export interface WebsitePerformance {
  loadTime: number;
  performanceScore: Score;
  mobileFriendly: boolean;
  sslCertificate: boolean;
  uptimePercentage: number;
}

// Contact enrichment data
export interface ContactEnrichmentData {
  personalInfo: {
    firstName: string;
    lastName: string;
    fullName: string;
    title: string;
    seniority: 'entry' | 'mid' | 'senior' | 'executive' | 'c_level';
    department: string;
    responsibilities: string[];
  };
  contactInfo: {
    email: string;
    phone?: string;
    directPhone?: string;
    mobile?: string;
    linkedinUrl?: string;
    twitterHandle?: string;
  };
  professionalInfo: {
    yearsAtCompany: number;
    yearsInRole: number;
    previousRoles: ProfessionalRole[];
    education: EducationInfo[];
    skills: string[];
    certifications: string[];
  };
  decisionMakingInfo: {
    authorityLevel: 'decision_maker' | 'influencer' | 'user' | 'gatekeeper';
    budgetAuthority: boolean;
    procurementInfluence: Score;
    teamSize: number;
    reportsTo?: string;
    directReports: number;
  };
  communicationPreferences: {
    preferredChannel: ChannelType;
    responseTimePattern: 'immediate' | 'same_day' | 'next_day' | 'weekly';
    bestContactTimes: string[];
    timeZone: string;
    communicationStyle: 'formal' | 'casual' | 'technical' | 'relationship_focused';
  };
  engagementHistory: {
    previousInteractions: InteractionRecord[];
    emailEngagement: EmailEngagementData;
    socialActivity: SocialActivityData;
    contentConsumption: ContentConsumptionData;
  };
}

export interface ProfessionalRole {
  title: string;
  company: string;
  startDate: Date;
  endDate?: Date;
  description: string;
}

export interface EducationInfo {
  institution: string;
  degree: string;
  field: string;
  graduationYear: number;
}

export interface InteractionRecord {
  date: Date;
  type: 'email' | 'call' | 'meeting' | 'social' | 'website';
  description: string;
  outcome: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface EmailEngagementData {
  openRate: number;
  clickRate: number;
  replyRate: number;
  lastEngagement: Date;
  engagementTrend: 'increasing' | 'stable' | 'decreasing';
}

export interface SocialActivityData {
  platforms: string[];
  activityLevel: 'high' | 'medium' | 'low';
  influenceScore: Score;
  topicsOfInterest: string[];
  lastActivity: Date;
}

export interface ContentConsumptionData {
  contentTypes: string[];
  consumptionFrequency: 'daily' | 'weekly' | 'monthly' | 'rarely';
  preferredFormats: string[];
  topicsOfInterest: string[];
}

// Intent analysis
export interface IntentAnalysis {
  overallIntentScore: Score;
  intentSignals: IntentSignal[];
  buyingStage: 'unaware' | 'problem_aware' | 'solution_aware' | 'vendor_aware' | 'decision_ready';
  urgencyLevel: 'low' | 'medium' | 'high' | 'urgent';
  budgetIndicators: BudgetIndicator[];
  timelineSignals: TimelineSignal[];
  competitorInterest: CompetitorInterest[];
  predictedActions: PredictedAction[];
  recommendedApproach: RecommendedApproach;
  lastAnalyzed: Date;
  confidence: ConfidenceLevel;
}

export interface IntentSignal {
  type: 'behavioral' | 'contextual' | 'temporal' | 'social';
  signal: string;
  strength: Score;
  detectedAt: Date;
  source: string;
  description: string;
}

export interface BudgetIndicator {
  indicator: string;
  estimatedRange: string;
  confidence: ConfidenceLevel;
  source: string;
}

export interface TimelineSignal {
  signal: string;
  estimatedTimeline: string;
  urgencyLevel: 'low' | 'medium' | 'high' | 'urgent';
  confidence: ConfidenceLevel;
}

export interface CompetitorInterest {
  competitor: string;
  interestLevel: Score;
  lastActivity: Date;
  activityType: string[];
}

export interface PredictedAction {
  action: string;
  probability: number;
  timeframe: string;
  triggers: string[];
}

export interface RecommendedApproach {
  strategy: string;
  messaging: string[];
  channels: ChannelType[];
  timing: string;
  content: string[];
  nextSteps: string[];
}

// Additional enrichment data types
export interface SocialEnrichmentData {
  profiles: SocialProfile[];
  influence: InfluenceMetrics;
  networkAnalysis: NetworkAnalysis;
  contentActivity: ContentActivity;
}

export interface SocialProfile {
  platform: string;
  url: string;
  username: string;
  followers: number;
  following: number;
  posts: number;
  engagement: number;
  verified: boolean;
  lastActivity: Date;
}

export interface InfluenceMetrics {
  overallScore: Score;
  industryInfluence: Score;
  networkReach: number;
  contentImpact: Score;
  thoughtLeadership: Score;
}

export interface NetworkAnalysis {
  connectionQuality: Score;
  industryConnections: number;
  decisionMakerConnections: number;
  mutualConnections: string[];
  networkGrowthRate: number;
}

export interface ContentActivity {
  postFrequency: 'daily' | 'weekly' | 'monthly' | 'rarely';
  contentTypes: string[];
  engagementRate: number;
  topicsDiscussed: string[];
  sharingBehavior: 'original' | 'curator' | 'mixed';
}

export interface FinancialEnrichmentData {
  companyFinancials: CompanyFinancials;
  creditRating: CreditRating;
  bankingInfo: BankingInfo;
  paymentBehavior: PaymentBehavior;
}

export interface CompanyFinancials {
  revenue: {
    annual: number;
    currency: string;
    year: number;
    growthRate: number;
  };
  funding: {
    stage: string;
    totalRaised: number;
    lastRound: {
      amount: number;
      date: Date;
      investors: string[];
    };
  };
  valuation: {
    current: number;
    currency: string;
    date: Date;
  };
  profitability: {
    profitable: boolean;
    burnRate?: number;
    runway?: number; // months
  };
}

export interface CreditRating {
  score: number;
  rating: string;
  agency: string;
  lastUpdated: Date;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface BankingInfo {
  primaryBank?: string;
  accountTypes: string[];
  creditLines: {
    amount: number;
    utilized: number;
    currency: string;
  }[];
}

export interface PaymentBehavior {
  averagePaymentDays: number;
  latePaymentFrequency: number;
  creditUtilization: number;
  paymentMethods: string[];
  reliability: Score;
}

export interface CompetitiveEnrichmentData {
  directCompetitors: Competitor[];
  marketPosition: MarketPosition;
  competitiveAdvantages: string[];
  competitiveThreats: string[];
  marketShare: MarketShare;
}

export interface Competitor {
  name: string;
  similarity: Score;
  marketOverlap: Score;
  strengths: string[];
  weaknesses: string[];
  recentActivity: string[];
}

export interface MarketPosition {
  segment: string;
  ranking: number;
  totalMarketSize: number;
  growthRate: number;
  marketTrends: string[];
}

export interface MarketShare {
  percentage: number;
  rank: number;
  trend: 'growing' | 'stable' | 'declining';
  keyFactors: string[];
}
```

### **Lead Scoring System**

```typescript
// Lead scoring interfaces
export interface ILeadScoringEngine {
  scoreLead(leadId: LeadId): Promise<LeadScoringResult>;
  scoreLeads(leadIds: LeadId[]): Promise<LeadScoringResult[]>;
  updateScoringModel(modelConfig: ScoringModelConfig): Promise<void>;
  predictConversion(leadId: LeadId): Promise<ConversionPrediction>;
  getBenchmarkScores(criteria: BenchmarkCriteria): Promise<BenchmarkScores>;
}

export interface LeadScoringResult {
  leadId: LeadId;
  scores: {
    overall: Score;
    fit: Score;
    intent: Score;
    engagement: Score;
    timing: Score;
  };
  bantAssessment: BANTScore;
  qualityGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  priority: 'very_high' | 'high' | 'medium' | 'low' | 'very_low';
  recommendedActions: ScoringRecommendation[];
  scoringFactors: ScoringFactor[];
  lastScored: Date;
  confidence: ConfidenceLevel;
}

export interface ScoringModelConfig {
  weights: {
    fit: number;
    intent: number;
    engagement: number;
    timing: number;
  };
  decayFactors: {
    timeDecay: number;
    engagementDecay: number;
  };
  industryAdjustments: Record<IndustryType, number>;
  customFactors: CustomScoringFactor[];
}

export interface ScoringRecommendation {
  action: string;
  priority: 'immediate' | 'today' | 'this_week' | 'this_month';
  rationale: string;
  expectedImpact: Score;
}

export interface ScoringFactor {
  factor: string;
  impact: number; // -100 to +100
  weight: number;
  description: string;
  source: string;
}

export interface CustomScoringFactor {
  name: string;
  calculation: string; // Formula or ML model reference
  weight: number;
  dataSource: string;
}

export interface BenchmarkCriteria {
  industry?: IndustryType;
  companySize?: CompanySize;
  region?: Region;
  timeframe: DateRange;
}

export interface BenchmarkScores {
  industry: {
    average: Score;
    median: Score;
    percentiles: Record<string, Score>;
  };
  conversion: {
    rateByScore: Record<string, number>;
    timeToConversion: Record<string, number>;
  };
  recommendations: string[];
}
```

---

## 💾 CRM System Interfaces

### **Lead Lifecycle Management**

```typescript
// @repo/core/src/interfaces/crm.ts

export interface ILeadLifecycleManager {
  // Lead lifecycle operations
  progressLead(leadId: LeadId, newStage: LeadStage, trigger: LifecycleTrigger): Promise<LifecycleTransition>;
  updateLeadStatus(leadId: LeadId, newStatus: LeadStatus, reason: string): Promise<void>;
  qualifyLead(leadId: LeadId, qualification: LeadQualification): Promise<QualificationResult>;

  // Lead management
  createLead(leadData: CreateLeadRequest): Promise<Lead>;
  updateLead(leadId: LeadId, updates: UpdateLeadRequest): Promise<Lead>;
  mergeLead(primaryLeadId: LeadId, duplicateLeadId: LeadId): Promise<MergeResult>;
  archiveLead(leadId: LeadId, reason: string): Promise<void>;

  // Lead retrieval
  getLead(leadId: LeadId): Promise<Lead | null>;
  searchLeads(criteria: LeadSearchCriteria): Promise<PaginatedResponse<Lead>>;
  getLeadHistory(leadId: LeadId): Promise<LeadHistoryEntry[]>;

  // Pipeline management
  getPipeline(customerId: CustomerId): Promise<Pipeline>;
  updatePipelineStage(leadId: LeadId, stageId: string): Promise<void>;
  forecastPipeline(customerId: CustomerId, timeframe: DateRange): Promise<PipelineForecast>;
}

// Core lead data structure
export interface Lead {
  // Basic identification
  id: LeadId;
  customerId: CustomerId;
  createdAt: Date;
  updatedAt: Date;

  // Current state
  stage: LeadStage;
  status: LeadStatus;
  priority: 'very_high' | 'high' | 'medium' | 'low' | 'very_low';

  // Company information
  company: {
    name: string;
    domain?: string;
    industry: IndustryType;
    size: CompanySize;
    location: {
      country: string;
      region?: string;
      city?: string;
    };
    website?: string;
    phone?: string;
  };

  // Primary contact
  primaryContact: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    title: string;
    department?: string;
    linkedinUrl?: string;
  };

  // Additional contacts
  additionalContacts: Contact[];

  // Lead source and attribution
  source: {
    channel: ChannelType;
    campaign?: string;
    referrer?: string;
    medium?: string;
    content?: string;
    attributionData: AttributionData;
  };

  // Qualification and scoring
  qualification: LeadQualification;
  scoring: LeadScoringResult;
  enrichmentData?: EnrichedLead['enrichmentData'];

  // Engagement tracking
  engagement: {
    totalInteractions: number;
    lastInteraction: Date;
    engagementScore: Score;
    responseRate: number;
    averageResponseTime?: number; // hours
    preferredChannel: ChannelType;
  };

  // Opportunity information (when in opportunity+ stages)
  opportunity?: OpportunityData;

  // Assignment and ownership
  assignment: {
    assignedAgent?: AgentId;
    assignedUser?: string;
    teamId?: string;
    assignedAt?: Date;
  };

  // Custom fields and tags
  customFields: Record<string, any>;
  tags: string[];

  // Workflow and automation
  workflow: {
    currentWorkflow?: string;
    workflowStage?: string;
    automationRules: string[];
    nextAction?: NextAction;
  };
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  title: string;
  department?: string;
  role: 'primary' | 'secondary' | 'influencer' | 'decision_maker' | 'user';
  linkedinUrl?: string;
  lastContact?: Date;
  notes?: string;
}

export interface AttributionData {
  firstTouch: TouchPoint;
  lastTouch: TouchPoint;
  allTouchPoints: TouchPoint[];
  conversionPath: string[];
  totalCost: number;
  attributionModel: 'first_touch' | 'last_touch' | 'linear' | 'time_decay' | 'position_based';
}

export interface TouchPoint {
  timestamp: Date;
  channel: ChannelType;
  source: string;
  medium?: string;
  campaign?: string;
  content?: string;
  cost?: number;
}

export interface OpportunityData {
  value: number;
  currency: string;
  probability: number; // 0-100
  expectedCloseDate: Date;
  actualCloseDate?: Date;
  lossReason?: string;
  competitorInvolved?: string[];
  decisionCriteria: string[];
  proposal?: {
    sentAt: Date;
    value: number;
    products: OpportunityProduct[];
    terms: string;
  };
}

export interface OpportunityProduct {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface NextAction {
  type: 'call' | 'email' | 'meeting' | 'follow_up' | 'proposal' | 'contract';
  description: string;
  dueDate: Date;
  priority: 'high' | 'medium' | 'low';
  assignedTo?: string;
  automationTriggered: boolean;
}

// Lead qualification
export interface LeadQualification {
  bant: BANTScore;
  qualificationLevel: 'unqualified' | 'marketing_qualified' | 'sales_qualified' | 'opportunity';
  qualificationDate?: Date;
  qualificationNotes: string;
  disqualificationReason?: string;

  // Detailed qualification data
  budget: {
    hasBudget: boolean;
    budgetRange?: string;
    budgetTimeline?: string;
    budgetAuthority: boolean;
    costJustification?: string;
  };

  authority: {
    isDecisionMaker: boolean;
    decisionMakers: string[];
    decisionProcess: string;
    approvalRequired: boolean;
    stakeholders: string[];
  };

  need: {
    painPoints: string[];
    currentSolution?: string;
    problemUrgency: 'low' | 'medium' | 'high' | 'critical';
    successCriteria: string[];
    businessImpact: string;
  };

  timeline: {
    implementationTimeline?: string;
    decisionTimeline?: string;
    contractStart?: Date;
    urgencyFactors: string[];
    seasonality?: string;
  };
}

export interface QualificationResult {
  leadId: LeadId;
  previousQualification: LeadQualification;
  newQualification: LeadQualification;
  qualificationChange: QualificationChange;
  recommendedActions: string[];
  nextSteps: string[];
  confidence: ConfidenceLevel;
}

export interface QualificationChange {
  scoreImprovement: number;
  stageEligible: boolean;
  significantChanges: string[];
  riskFactors: string[];
  opportunities: string[];
}

// Lifecycle management
export interface LifecycleTrigger {
  type: 'manual' | 'automatic' | 'time_based' | 'score_based' | 'behavior_based';
  source: string;
  data?: Record<string, any>;
  triggeredBy?: string;
  triggeredAt: Date;
}

export interface LifecycleTransition {
  leadId: LeadId;
  fromStage: LeadStage;
  toStage: LeadStage;
  trigger: LifecycleTrigger;
  transitionDate: Date;
  automated: boolean;
  notes?: string;
  approvedBy?: string;

  // Effects of transition
  stageActions: StageAction[];
  automationTriggered: AutomationTrigger[];
  notificationsSent: NotificationSent[];
}

export interface StageAction {
  action: string;
  executedAt: Date;
  result: 'success' | 'failed' | 'pending';
  details?: string;
}

export interface AutomationTrigger {
  automationId: string;
  type: 'email_sequence' | 'task_creation' | 'notification' | 'score_update' | 'assignment';
  triggered: boolean;
  scheduledFor?: Date;
}

export interface NotificationSent {
  recipient: string;
  type: 'email' | 'slack' | 'dashboard' | 'webhook';
  sent: boolean;
  sentAt?: Date;
}

// Lead search and filtering
export interface LeadSearchCriteria {
  // Basic filters
  stages?: LeadStage[];
  statuses?: LeadStatus[];
  industries?: IndustryType[];
  companySizes?: CompanySize[];
  regions?: Region[];

  // Score and qualification filters
  scoreRange?: {
    min: Score;
    max: Score;
  };
  qualificationLevel?: string[];

  // Engagement filters
  lastInteractionRange?: DateRange;
  engagementLevel?: 'high' | 'medium' | 'low';

  // Assignment filters
  assignedAgent?: AgentId;
  assignedUser?: string;
  unassigned?: boolean;

  // Source filters
  sources?: ChannelType[];
  campaigns?: string[];

  // Date filters
  createdDateRange?: DateRange;
  updatedDateRange?: DateRange;

  // Custom field filters
  customFieldFilters?: CustomFieldFilter[];

  // Text search
  searchQuery?: string;
  searchFields?: string[];

  // Sorting
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CustomFieldFilter {
  fieldName: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than' | 'in' | 'not_in';
  value: any;
}

// Pipeline management
export interface Pipeline {
  id: string;
  customerId: CustomerId;
  name: string;
  stages: PipelineStage[];
  leads: PipelineLeadSummary[];
  metrics: PipelineMetrics;
  forecast: PipelineForecast;
  lastUpdated: Date;
}

export interface PipelineStage {
  id: string;
  name: string;
  description: string;
  order: number;
  probability: number; // Expected conversion probability
  averageTimeInStage: number; // days
  actions: StageActionConfig[];
  automations: StageAutomationConfig[];
}

export interface StageActionConfig {
  name: string;
  type: 'required' | 'optional' | 'automatic';
  description: string;
  dueAfterDays?: number;
}

export interface StageAutomationConfig {
  name: string;
  trigger: 'stage_entry' | 'stage_exit' | 'time_based' | 'condition_based';
  action: string;
  configuration: Record<string, any>;
}

export interface PipelineLeadSummary {
  leadId: LeadId;
  stageId: string;
  value?: number;
  probability: number;
  expectedCloseDate?: Date;
  timeInStage: number; // days
  lastActivity: Date;
}

export interface PipelineMetrics {
  totalValue: number;
  weightedValue: number;
  leadCount: number;
  averageDealSize: number;
  conversionRate: number;
  averageSalesCycle: number; // days
  stageMetrics: Record<string, StageMetrics>;
}

export interface StageMetrics {
  leadCount: number;
  totalValue: number;
  averageTimeInStage: number;
  conversionRate: number;
  dropOffRate: number;
}

export interface PipelineForecast {
  timeframe: DateRange;
  commitForecast: number;    // High confidence deals
  bestCaseForecast: number;  // Optimistic scenario
  worstCaseForecast: number; // Conservative scenario
  forecastAccuracy: number;  // Historical accuracy %
  keyDeals: ForecastDeal[];
  assumptions: string[];
}

export interface ForecastDeal {
  leadId: LeadId;
  companyName: string;
  value: number;
  probability: number;
  expectedCloseDate: Date;
  riskFactors: string[];
}

// Lead history and audit trail
export interface LeadHistoryEntry {
  id: string;
  leadId: LeadId;
  timestamp: Date;
  type: 'stage_change' | 'status_change' | 'field_update' | 'interaction' | 'note_added' | 'task_completed';
  actor: {
    type: 'user' | 'agent' | 'system';
    id: string;
    name: string;
  };
  changes: FieldChange[];
  description: string;
  metadata?: Record<string, any>;
}

export interface FieldChange {
  field: string;
  oldValue: any;
  newValue: any;
  displayName: string;
}

// Lead operations
export interface CreateLeadRequest {
  customerId: CustomerId;
  company: {
    name: string;
    domain?: string;
    industry: IndustryType;
    size?: CompanySize;
    location: {
      country: string;
      region?: string;
      city?: string;
    };
    website?: string;
    phone?: string;
  };
  primaryContact: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    title: string;
    department?: string;
  };
  source: {
    channel: ChannelType;
    campaign?: string;
    referrer?: string;
    medium?: string;
    content?: string;
  };
  initialStage?: LeadStage;
  initialStatus?: LeadStatus;
  customFields?: Record<string, any>;
  tags?: string[];
}

export interface UpdateLeadRequest {
  company?: Partial<Lead['company']>;
  primaryContact?: Partial<Lead['primaryContact']>;
  customFields?: Record<string, any>;
  tags?: string[];
  notes?: string;
}

export interface MergeResult {
  primaryLeadId: LeadId;
  mergedLeadId: LeadId;
  mergedAt: Date;
  dataConflicts: DataConflict[];
  resolutionChoices: Record<string, any>;
}

export interface DataConflict {
  field: string;
  primaryValue: any;
  mergedValue: any;
  resolution: 'keep_primary' | 'keep_merged' | 'combine' | 'manual';
}
```

---

## 📧 Email Marketing Interfaces

### **Email Campaign Engine**

```typescript
// @repo/core/src/interfaces/email-marketing.ts

export interface IEmailCampaignEngine {
  // Campaign management
  createCampaign(campaignData: CreateCampaignRequest): Promise<EmailCampaign>;
  updateCampaign(campaignId: CampaignId, updates: UpdateCampaignRequest): Promise<EmailCampaign>;
  launchCampaign(campaignId: CampaignId): Promise<CampaignLaunchResult>;
  pauseCampaign(campaignId: CampaignId): Promise<void>;
  stopCampaign(campaignId: CampaignId): Promise<void>;

  // Email generation and sending
  generateEmail(request: EmailGenerationRequest): Promise<GeneratedEmail>;
  sendEmail(emailData: SendEmailRequest): Promise<EmailSendResult>;
  sendBatch(emailBatch: BatchEmailRequest): Promise<BatchEmailResult>;

  // Sequence management
  createSequence(sequenceData: CreateSequenceRequest): Promise<EmailSequence>;
  enrollInSequence(leadId: LeadId, sequenceId: string): Promise<SequenceEnrollmentResult>;
  updateSequenceStep(leadId: LeadId, sequenceId: string, stepAction: SequenceStepAction): Promise<void>;

  // Performance and analytics
  getCampaignMetrics(campaignId: CampaignId): Promise<CampaignMetrics>;
  getEmailMetrics(emailId: string): Promise<EmailMetrics>;
  optimizeCampaign(campaignId: CampaignId): Promise<OptimizationResult>;
}

// Email campaign data structures
export interface EmailCampaign {
  id: CampaignId;
  customerId: CustomerId;
  name: string;
  description: string;
  type: 'one_time' | 'sequence' | 'drip' | 'trigger_based';
  status: 'draft' | 'scheduled' | 'running' | 'paused' | 'completed' | 'cancelled';

  // Targeting
  targeting: {
    leadSegments: string[];
    leadFilters: LeadSearchCriteria;
    excludeSegments?: string[];
    maxRecipients?: number;
    suppressionLists?: string[];
  };

  // Campaign content
  content: {
    emails: CampaignEmail[];
    templates: EmailTemplate[];
    personalizationRules: PersonalizationRule[];
    contentVariations: ContentVariation[];
  };

  // Scheduling and automation
  scheduling: {
    launchDate?: Date;
    timezone: string;
    sendTime?: string; // HH:MM format
    frequency?: 'immediate' | 'daily' | 'weekly' | 'monthly';
    endDate?: Date;
    maxSends?: number;
  };

  // Testing and optimization
  testing: {
    enableABTesting: boolean;
    testVariations?: TestVariation[];
    testDuration?: number; // hours
    testMetric: 'open_rate' | 'click_rate' | 'reply_rate' | 'conversion_rate';
    winnerSelection: 'automatic' | 'manual';
  };

  // Performance tracking
  metrics: CampaignMetrics;

  // Settings
  settings: {
    replyHandling: 'manual' | 'ai_response' | 'auto_forward';
    unsubscribeHandling: 'automatic' | 'manual_review';
    bounceHandling: 'automatic' | 'manual_review';
    trackOpens: boolean;
    trackClicks: boolean;
    trackReplies: boolean;
  };

  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface CampaignEmail {
  id: string;
  stepNumber: number;
  name: string;
  subject: string;
  preheader?: string;
  htmlContent: string;
  textContent: string;

  // AI generation metadata
  aiGenerated: boolean;
  generationPrompt?: string;
  personalizationLevel: 'basic' | 'standard' | 'advanced' | 'hyper_personalized';

  // Timing
  sendDelay?: number; // minutes from previous email or enrollment
  sendConditions?: SendCondition[];

  // Call to action
  callsToAction: CallToAction[];

  // Tracking
  trackingPixel: string;
  clickTrackingEnabled: boolean;
}

export interface EmailTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  htmlTemplate: string;
  textTemplate: string;
  variables: TemplateVariable[];
  previewData: Record<string, any>;
  brandingApplied: boolean;
}

export interface TemplateVariable {
  name: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'array' | 'object';
  required: boolean;
  defaultValue?: any;
  description: string;
  validation?: string; // regex or validation rule
}

export interface PersonalizationRule {
  id: string;
  name: string;
  condition: string; // Boolean expression
  personalization: {
    subject?: string;
    content?: string;
    callToAction?: string;
    sendTime?: string;
    variables?: Record<string, any>;
  };
  priority: number;
}

export interface ContentVariation {
  id: string;
  name: string;
  percentage: number; // % of audience to receive this variation
  subject: string;
  content: string;
  callToAction?: CallToAction;
}

export interface TestVariation {
  id: string;
  name: string;
  percentage: number;
  changes: {
    subject?: string;
    content?: string;
    sendTime?: string;
    callToAction?: CallToAction;
  };
  metrics?: VariationMetrics;
}

export interface VariationMetrics {
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  replied: number;
  converted: number;
  rates: {
    deliveryRate: number;
    openRate: number;
    clickRate: number;
    replyRate: number;
    conversionRate: number;
  };
}

export interface CallToAction {
  id: string;
  text: string;
  url: string;
  type: 'primary' | 'secondary' | 'text_link';
  trackingEnabled: boolean;
  utmParameters?: UTMParameters;
}

export interface UTMParameters {
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
}

export interface SendCondition {
  type: 'engagement' | 'behavior' | 'profile' | 'time' | 'custom';
  condition: string;
  value: any;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains';
}

// Email generation and AI content creation
export interface EmailGenerationRequest {
  recipientData: {
    leadId: LeadId;
    personalInfo: {
      firstName: string;
      lastName: string;
      title: string;
      company: string;
      industry: IndustryType;
    };
    enrichmentData?: EnrichedLead['enrichmentData'];
    interactionHistory: InteractionRecord[];
  };

  campaignContext: {
    campaignId: CampaignId;
    campaignType: string;
    campaignGoal: string;
    stepNumber: number;
    previousEmails: PreviousEmailData[];
  };

  contentRequirements: {
    tone: 'professional' | 'casual' | 'friendly' | 'urgent' | 'consultative';
    length: 'short' | 'medium' | 'long';
    focusArea: string[];
    callToAction: string;
    personalizationLevel: 'basic' | 'standard' | 'advanced' | 'hyper_personalized';
  };

  brandGuidelines?: BrandGuidelines;
  constraints?: {
    maxWords?: number;
    requiredKeywords?: string[];
    avoidKeywords?: string[];
    complianceRequirements?: string[];
  };
}

export interface PreviousEmailData {
  subject: string;
  mainContent: string;
  callToAction: string;
  sentAt: Date;
  engagement: {
    opened: boolean;
    clicked: boolean;
    replied: boolean;
    replyContent?: string;
  };
}

export interface BrandGuidelines {
  brandName: string;
  brandVoice: string;
  brandPersonality: string[];
  brandValues: string[];
  writingStyle: {
    perspective: 'first_person' | 'second_person' | 'third_person';
    formality: 'formal' | 'casual' | 'mixed';
    sentences: 'short' | 'medium' | 'long' | 'varied';
    vocabulary: 'simple' | 'professional' | 'technical' | 'industry_specific';
  };
  brandElements: {
    logo?: string;
    colors: string[];
    fonts: string[];
    signatureFormat: string;
  };
  contentGuidelines: {
    doUse: string[];
    dontUse: string[];
    preferredPhrases: string[];
    avoidedPhrases: string[];
  };
}

export interface GeneratedEmail {
  subject: string;
  preheader: string;
  htmlContent: string;
  textContent: string;

  personalizationApplied: {
    elements: PersonalizationElement[];
    dataUsed: Record<string, any>;
    confidence: ConfidenceLevel;
  };

  contentAnalysis: {
    readabilityScore: Score;
    sentimentScore: number;
    spamScore: Score;
    brandAlignmentScore: Score;
    predictedPerformance: PredictedEmailPerformance;
  };

  variations: {
    subjectVariations: string[];
    contentVariations: string[];
    ctaVariations: CallToAction[];
  };

  generationMetadata: {
    modelUsed: string;
    generationTime: number;
    promptTokens: number;
    completionTokens: number;
    generatedAt: Date;
  };
}

export interface PersonalizationElement {
  type: 'name' | 'company' | 'industry' | 'location' | 'behavior' | 'interest' | 'pain_point' | 'custom';
  value: string;
  originalPlaceholder: string;
  confidence: ConfidenceLevel;
  source: string;
}

export interface PredictedEmailPerformance {
  openRate: number;
  clickRate: number;
  replyRate: number;
  conversionRate: number;
  confidence: ConfidenceLevel;
  factors: string[];
}

// Email sequence management
export interface EmailSequence {
  id: string;
  customerId: CustomerId;
  name: string;
  description: string;
  type: 'onboarding' | 'nurture' | 'sales' | 'retention' | 'reactivation' | 'custom';
  status: 'draft' | 'active' | 'paused' | 'archived';

  steps: SequenceStep[];
  triggers: SequenceTrigger[];
  exitConditions: SequenceExitCondition[];

  settings: {
    timezone: string;
    respectBusinessHours: boolean;
    businessHours: {
      start: string; // HH:MM
      end: string;   // HH:MM
      days: string[]; // ['monday', 'tuesday', ...]
    };
    maxEmailsPerDay: number;
    unsubscribeHandling: 'stop_sequence' | 'mark_unsubscribed';
  };

  metrics: SequenceMetrics;
  enrollmentCount: number;
  activeEnrollments: number;

  createdAt: Date;
  updatedAt: Date;
}

export interface SequenceStep {
  id: string;
  stepNumber: number;
  name: string;

  email: {
    subject: string;
    htmlContent: string;
    textContent: string;
    attachments?: EmailAttachment[];
  };

  timing: {
    delayValue: number;
    delayUnit: 'minutes' | 'hours' | 'days' | 'weeks';
    sendTime?: string; // HH:MM format
    respectBusinessHours: boolean;
  };

  conditions: {
    sendConditions: SendCondition[];
    skipConditions: SendCondition[];
  };

  actions: {
    preActions: SequenceAction[];
    postActions: SequenceAction[];
  };

  tracking: {
    trackOpens: boolean;
    trackClicks: boolean;
    trackReplies: boolean;
  };
}

export interface SequenceTrigger {
  id: string;
  name: string;
  type: 'manual_enrollment' | 'lead_stage_change' | 'behavior_trigger' | 'date_trigger' | 'score_trigger';
  configuration: Record<string, any>;
  active: boolean;
}

export interface SequenceExitCondition {
  id: string;
  name: string;
  type: 'engagement' | 'conversion' | 'unsubscribe' | 'bounce' | 'time_limit' | 'score_change' | 'custom';
  configuration: Record<string, any>;
  active: boolean;
}

export interface SequenceAction {
  type: 'update_lead_field' | 'add_tag' | 'remove_tag' | 'change_lead_stage' | 'assign_lead' | 'create_task' | 'send_notification' | 'webhook_call';
  configuration: Record<string, any>;
}

export interface EmailAttachment {
  id: string;
  filename: string;
  contentType: string;
  size: number;
  url: string;
  trackDownloads: boolean;
}

export interface SequenceMetrics {
  totalEnrollments: number;
  activeEnrollments: number;
  completedSequences: number;

  stepMetrics: Record<string, StepMetrics>;

  overallMetrics: {
    averageOpenRate: number;
    averageClickRate: number;
    averageReplyRate: number;
    conversionRate: number;
    completionRate: number;
    unsubscribeRate: number;
  };

  performanceTrends: {
    daily: PerformanceDataPoint[];
    weekly: PerformanceDataPoint[];
    monthly: PerformanceDataPoint[];
  };
}

export interface StepMetrics {
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  replied: number;
  bounced: number;
  unsubscribed: number;

  rates: {
    deliveryRate: number;
    openRate: number;
    clickRate: number;
    replyRate: number;
    bounceRate: number;
    unsubscribeRate: number;
  };

  averageTimeToOpen?: number; // hours
  averageTimeToClick?: number; // hours
  averageTimeToReply?: number; // hours
}

export interface PerformanceDataPoint {
  date: Date;
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  replied: number;
  conversions: number;
}

// Email sending and delivery
export interface SendEmailRequest {
  recipientId: LeadId;
  recipientEmail: string;
  recipientName: string;

  subject: string;
  htmlContent: string;
  textContent: string;

  fromEmail: string;
  fromName: string;
  replyToEmail?: string;

  campaignId?: CampaignId;
  sequenceId?: string;
  stepId?: string;

  personalizationData: Record<string, any>;
  trackingSettings: {
    trackOpens: boolean;
    trackClicks: boolean;
    trackReplies: boolean;
  };

  scheduledFor?: Date;
  timezone?: string;

  attachments?: EmailAttachment[];
  headers?: Record<string, string>;
  tags?: string[];
}

export interface EmailSendResult {
  emailId: string;
  status: 'sent' | 'scheduled' | 'failed' | 'queued';
  messageId?: string; // Provider-specific message ID

  deliveryInfo: {
    provider: string;
    sentAt?: Date;
    deliveredAt?: Date;
    cost?: number;
  };

  trackingInfo: {
    openTrackingId?: string;
    clickTrackingEnabled: boolean;
    unsubscribeUrl: string;
  };

  error?: {
    code: string;
    message: string;
    retryable: boolean;
  };
}

export interface BatchEmailRequest {
  emails: SendEmailRequest[];
  batchSettings: {
    maxConcurrent: number;
    retryAttempts: number;
    retryDelay: number; // minutes
    respectRateLimit: boolean;
  };
  trackingSettings: {
    batchId: string;
    trackBatchMetrics: boolean;
  };
}

export interface BatchEmailResult {
  batchId: string;
  totalEmails: number;
  successfulSends: number;
  failedSends: number;

  results: EmailSendResult[];

  batchMetrics: {
    startTime: Date;
    endTime: Date;
    processingTime: number; // minutes
    averageSendTime: number; // milliseconds
    errorRate: number;
    costPerEmail: number;
    totalCost: number;
  };

  errors: {
    validation: string[];
    delivery: string[];
    rate_limit: string[];
    other: string[];
  };
}

// Campaign and email metrics
export interface CampaignMetrics {
  summary: {
    totalSent: number;
    totalDelivered: number;
    totalOpened: number;
    totalClicked: number;
    totalReplied: number;
    totalConverted: number;
    totalUnsubscribed: number;
    totalBounced: number;
  };

  rates: {
    deliveryRate: number;
    openRate: number;
    clickRate: number;
    replyRate: number;
    conversionRate: number;
    unsubscribeRate: number;
    bounceRate: number;
    spamRate: number;
  };

  engagement: {
    uniqueOpens: number;
    uniqueClicks: number;
    forwardedEmails: number;
    averageTimeToOpen: number; // hours
    averageTimeToClick: number; // hours
    readTimeAnalysis: ReadTimeData;
  };

  deviceAndClient: {
    mobileOpens: number;
    desktopOpens: number;
    webmailOpens: number;
    clientBreakdown: Record<string, number>;
  };

  geography: {
    countryBreakdown: Record<string, number>;
    cityBreakdown: Record<string, number>;
    timezoneBreakdown: Record<string, number>;
  };

  timing: {
    bestSendTime: string;
    bestSendDay: string;
    opensByHour: Record<string, number>;
    clicksByHour: Record<string, number>;
  };

  roi: {
    totalRevenue: number;
    costPerAcquisition: number;
    returnOnInvestment: number;
    lifetimeValue: number;
  };

  lastUpdated: Date;
}

export interface ReadTimeData {
  averageReadTime: number; // seconds
  readTimeDistribution: Record<string, number>; // time ranges
  skimReads: number; // < 3 seconds
  thoroughReads: number; // > 30 seconds
}

export interface EmailMetrics {
  emailId: string;
  campaignId?: CampaignId;

  deliveryStatus: 'delivered' | 'bounced' | 'failed' | 'pending';
  deliveredAt?: Date;

  engagement: {
    opened: boolean;
    openCount: number;
    firstOpenAt?: Date;
    lastOpenAt?: Date;

    clicked: boolean;
    clickCount: number;
    clickedLinks: ClickedLink[];
    firstClickAt?: Date;
    lastClickAt?: Date;

    replied: boolean;
    replyAt?: Date;
    replyContent?: string;
    replySentiment?: 'positive' | 'neutral' | 'negative';

    forwarded: boolean;
    forwardCount: number;

    readTime?: number; // seconds
    deviceUsed?: string;
    clientUsed?: string;
    location?: string;
  };

  actions: {
    unsubscribed: boolean;
    unsubscribedAt?: Date;
    marked_as_spam: boolean;
    spamAt?: Date;
    converted: boolean;
    conversionAt?: Date;
    conversionValue?: number;
  };

  tracking: {
    openTrackingPixel: string;
    clickTrackingEnabled: boolean;
    utmParameters?: UTMParameters;
  };
}

export interface ClickedLink {
  url: string;
  clickedAt: Date;
  clickCount: number;
  utmParameters?: UTMParameters;
}

// Campaign optimization
export interface OptimizationResult {
  campaignId: CampaignId;
  currentPerformance: CampaignMetrics;

  optimizations: {
    subjectLine: SubjectLineOptimization;
    sendTiming: SendTimingOptimization;
    content: ContentOptimization;
    segmentation: SegmentationOptimization;
    frequency: FrequencyOptimization;
  };

  predictedImprovements: {
    openRateImprovement: number;
    clickRateImprovement: number;
    conversionImprovement: number;
    revenueImpact: number;
  };

  recommendations: OptimizationRecommendation[];

  abTestSuggestions: ABTestSuggestion[];

  nextAnalysisDate: Date;
}

export interface SubjectLineOptimization {
  currentSubject: string;
  suggestedSubjects: string[];

  analysis: {
    lengthOptimal: boolean;
    personalizedElements: number;
    emotionalWords: string[];
    powerWords: string[];
    spamRisk: Score;
  };

  improvements: {
    addPersonalization: boolean;
    reduceLength: boolean;
    addUrgency: boolean;
    improveClarity: boolean;
  };

  expectedLift: number; // % improvement in open rate
}

export interface SendTimingOptimization {
  currentTiming: {
    sendTime: string;
    sendDay: string;
    timezone: string;
  };

  optimalTiming: {
    bestTime: string;
    bestDay: string;
    confidence: ConfidenceLevel;
  };

  audienceAnalysis: {
    timezoneDistribution: Record<string, number>;
    engagementPatterns: Record<string, number>;
    industryBenchmarks: Record<string, number>;
  };

  expectedLift: number; // % improvement in engagement
}

export interface ContentOptimization {
  currentMetrics: {
    readabilityScore: Score;
    engagementScore: Score;
    ctaEffectiveness: Score;
  };

  suggestions: {
    improveReadability: boolean;
    shortenContent: boolean;
    addVisualElements: boolean;
    strengthenCTA: boolean;
    addPersonalization: boolean;
  };

  contentAnalysis: {
    sentimentScore: number;
    keywordDensity: Record<string, number>;
    linkToTextRatio: number;
    imageToTextRatio: number;
  };

  expectedLift: number; // % improvement in click rate
}

export interface SegmentationOptimization {
  currentSegmentation: {
    segmentCount: number;
    segmentPerformance: Record<string, VariationMetrics>;
  };

  suggestedSegments: {
    newSegments: SegmentSuggestion[];
    refinedSegments: SegmentRefinement[];
  };

  expectedLift: number; // % improvement in overall performance
}

export interface SegmentSuggestion {
  name: string;
  criteria: LeadSearchCriteria;
  estimatedSize: number;
  expectedPerformance: VariationMetrics;
  reasoning: string;
}

export interface SegmentRefinement {
  currentSegment: string;
  refinedCriteria: LeadSearchCriteria;
  expectedImprovement: number;
  reasoning: string;
}

export interface FrequencyOptimization {
  currentFrequency: {
    emailsPerWeek: number;
    emailsPerMonth: number;
  };

  optimalFrequency: {
    recommendedWeekly: number;
    recommendedMonthly: number;
    confidence: ConfidenceLevel;
  };

  analysis: {
    engagementFatigue: boolean;
    unsubscribePattern: string;
    optimalCadence: string;
  };

  expectedLift: number; // % improvement in retention
}

export interface OptimizationRecommendation {
  type: 'immediate' | 'short_term' | 'long_term';
  priority: 'high' | 'medium' | 'low';
  category: 'content' | 'timing' | 'targeting' | 'frequency' | 'technical';

  recommendation: string;
  rationale: string;
  expectedImpact: string;
  effort: 'low' | 'medium' | 'high';

  implementation: {
    steps: string[];
    estimatedTime: string;
    resources: string[];
  };
}

export interface ABTestSuggestion {
  name: string;
  hypothesis: string;
  testType: 'subject_line' | 'content' | 'send_time' | 'cta' | 'personalization';

  variations: {
    control: string;
    variant: string;
    expectedLift: number;
  };

  testSetup: {
    sampleSize: number;
    testDuration: number; // days
    significanceLevel: number;
    metric: 'open_rate' | 'click_rate' | 'conversion_rate';
  };

  priority: number;
  estimatedValue: number;
}

// Sequence enrollment
export interface SequenceEnrollmentResult {
  leadId: LeadId;
  sequenceId: string;
  enrollmentId: string;
  enrolledAt: Date;

  nextStepScheduled: {
    stepId: string;
    scheduledFor: Date;
  };

  enrollment: {
    status: 'active' | 'paused' | 'completed' | 'exited';
    currentStep: number;
    totalSteps: number;
    completionPercentage: number;
  };
}

export interface SequenceStepAction {
  action: 'skip' | 'reschedule' | 'pause' | 'resume' | 'exit';
  reason?: string;
  newScheduleDate?: Date;
}

// Campaign creation and updates
export interface CreateCampaignRequest {
  customerId: CustomerId;
  name: string;
  description: string;
  type: 'one_time' | 'sequence' | 'drip' | 'trigger_based';

  targeting: {
    leadSegments: string[];
    leadFilters: LeadSearchCriteria;
    maxRecipients?: number;
  };

  initialEmail?: {
    subject: string;
    htmlContent: string;
    textContent: string;
    fromName: string;
    fromEmail: string;
  };

  scheduling?: {
    launchDate?: Date;
    timezone: string;
    sendTime?: string;
  };

  settings?: {
    trackOpens: boolean;
    trackClicks: boolean;
    trackReplies: boolean;
    enableABTesting: boolean;
  };
}

export interface UpdateCampaignRequest {
  name?: string;
  description?: string;
  targeting?: Partial<EmailCampaign['targeting']>;
  scheduling?: Partial<EmailCampaign['scheduling']>;
  settings?: Partial<EmailCampaign['settings']>;
}

export interface CampaignLaunchResult {
  campaignId: CampaignId;
  launchedAt: Date;
  status: 'launched' | 'scheduled' | 'failed';

  targeting: {
    totalRecipients: number;
    validRecipients: number;
    excludedRecipients: number;
    exclusionReasons: Record<string, number>;
  };

  scheduling: {
    firstEmailScheduled: Date;
    estimatedCompletion: Date;
  };

  errors?: string[];
}

export interface CreateSequenceRequest {
  customerId: CustomerId;
  name: string;
  description: string;
  type: 'onboarding' | 'nurture' | 'sales' | 'retention' | 'reactivation' | 'custom';

  steps: {
    name: string;
    subject: string;
    htmlContent: string;
    textContent: string;
    delayDays: number;
    sendTime?: string;
  }[];

  triggers: {
    type: 'manual_enrollment' | 'lead_stage_change' | 'behavior_trigger';
    configuration: Record<string, any>;
  }[];

  settings: {
    timezone: string;
    respectBusinessHours: boolean;
    maxEmailsPerDay: number;
  };
}
```

---

*This completes the core interfaces section. The document continues with AI Agent Interfaces, Tool System, Communication, Analytics, and Infrastructure interfaces in the following sections.*