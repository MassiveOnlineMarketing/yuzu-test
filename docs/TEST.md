Absoluut! Gebaseerd op je uitgewerkte project onderdelen ga ik een complete, moderne monorepo structuur maken die alle systemen integreert. Hier is het nieuwe Package Architecture document:

````markdown
# 📦 Yuzu Monorepo Package Architecture

**Complete monorepo architectuur voor Yuzu AI-driven sales platform**

**Version:** 4.0
**Status:** Implementation Ready
**Last Updated:** September 2025

> **Geïntegreerde package structuur voor Lead Lifecycle + Campaign Management + AI Conversations + CRM Core**

---

## 📋 Table of Contents

- [🎯 Monorepo Architecture Overview](#-monorepo-architecture-overview)
- [📦 Package Organization Strategy](#-package-organization-strategy)
- [🏗️ Applications Layer](#️-applications-layer)
- [📚 Core Business Packages](#-core-business-packages)
- [🔌 External Integrations](#-external-integrations)
- [⚙️ Services & Workers](#️-services--workers)
- [🛠️ Development Tools](#️-development-tools)
- [🔗 Dependency Management](#-dependency-management)
- [🚀 Build & Development Workflow](#-build--development-workflow)

---

## 🎯 Monorepo Architecture Overview

### **Complete Repository Structure**

```
yuzu/
├── apps/                              # End-user applications
│   ├── web-dashboard/                 # Main SaaS dashboard (Next.js 14)
│   ├── mobile-app/                    # React Native mobile app
│   ├── admin-panel/                   # Admin/superuser interface
│   ├── landing-page/                  # Marketing website
│   └── ai-chat-widget/                # Embeddable chat widget
│
├── packages/                          # Core business logic packages
│   ├── core/                          # Central business logic
│   │   ├── lead-lifecycle/            # Lead progression engine
│   │   ├── campaign-management/       # Campaign orchestration
│   │   ├── conversation-ai/           # AI conversation logic
│   │   ├── analytics/                 # Analytics & attribution
│   │   └── crm-integration/           # CRM sync logic
│   ├── database/                      # Database schemas & migrations
│   ├── ui/                            # Shared UI component library
│   ├── api-client/                    # TypeScript API client
│   ├── types/                         # Shared TypeScript types
│   ├── utils/                         # Utility functions
│   ├── validation/                    # Zod schemas & validators
│   └── testing/                       # Testing utilities & mocks
│
├── services/                          # Microservices (Node.js/Python)
│   ├── api-gateway/                   # Main API gateway (Node.js)
│   ├── lead-discovery/                # Lead discovery service (Python)
│   ├── lead-enrichment/               # Data enrichment service (Python)
│   ├── email-service/                 # Email campaign service (Node.js)
│   ├── conversation-service/          # AI conversation service (Python)
│   ├── analytics-service/             # Analytics processing (Python)
│   ├── webhook-service/               # Webhook handler (Node.js)
│   ├── scheduler-service/             # Campaign scheduling (Node.js)
│   └── notification-service/          # Push/email notifications (Node.js)
│
├── integrations/                      # External platform integrations
│   ├── unipile/                       # Unipile multi-channel integration
│   ├── apollo/                        # Apollo.io lead data
│   ├── clearbit/                      # Clearbit enrichment
│   ├── google-maps/                   # Google Maps scraping
│   ├── crm-connectors/                # CRM integrations
│   │   ├── hubspot/                   # HubSpot connector
│   │   ├── salesforce/                # Salesforce connector
│   │   └── pipedrive/                 # Pipedrive connector
│   ├── calendar/                      # Calendar integrations
│   └── payment/                       # Payment processing (Stripe)
│
├── workers/                           # Background workers (Python)
│   ├── lead-scraper-worker/           # Google Maps scraping
│   ├── enrichment-worker/             # Data enrichment processing
│   ├── ai-conversation-worker/        # AI conversation processing
│   ├── email-sender-worker/           # Email sending worker
│   └── analytics-processor/           # Analytics data processing
│
├── infrastructure/                    # Infrastructure as Code
│   ├── terraform/                     # Terraform configurations
│   ├── kubernetes/                    # K8s manifests
│   ├── docker/                        # Docker configurations
│   └── monitoring/                    # Observability configs
│
├── tools/                            # Development & build tools
│   ├── build-config/                  # Shared build configurations
│   ├── eslint-config/                 # ESLint configuration
│   ├── prettier-config/               # Prettier configuration
│   ├── tsconfig/                      # TypeScript configurations
│   ├── scripts/                       # Utility scripts
│   └── dev-tools/                     # Development utilities
│
├── docs/                             # Project documentation
│   ├── api/                          # API documentation
│   ├── architecture/                 # Architecture docs
│   ├── guides/                       # Development guides
│   └── examples/                     # Code examples
│
├── .github/                          # GitHub workflows & templates
│   ├── workflows/                    # CI/CD workflows
│   ├── ISSUE_TEMPLATE/               # Issue templates
│   └── PULL_REQUEST_TEMPLATE.md      # PR template
│
├── pnpm-workspace.yaml               # PNPM workspace configuration
├── turbo.json                        # Turborepo configuration
├── package.json                      # Root package.json
├── tsconfig.json                     # Root TypeScript config
├── docker-compose.yml                # Local development stack
└── README.md                         # Project overview
```

---

## 📦 Package Organization Strategy

### **Package Classification System**

```typescript
// @repo/types/src/package-types.ts

export type PackageType =
  | 'application'           // End-user facing apps
  | 'core-business'        // Core business logic
  | 'service'              // Microservices
  | 'integration'          // External platform connectors
  | 'worker'               // Background workers
  | 'ui-library'           // UI components
  | 'utility'              // Helper functions
  | 'configuration'        // Config packages
  | 'infrastructure'       // IaC and deployment
  | 'development-tool';    // Dev tooling

export interface PackageManifest {
  name: string;
  type: PackageType;
  category: 'frontend' | 'backend' | 'shared' | 'infrastructure';
  framework: 'nextjs' | 'react-native' | 'nodejs' | 'python' | 'none';
  dependencies: PackageDependency[];
  exports: PackageExport[];
  privacy: 'public' | 'private';
  maturity: 'experimental' | 'beta' | 'stable' | 'deprecated';
  owner: string;
  description: string;
  tags: string[];
}
```

---

## 🏗️ Applications Layer

### **1. Web Dashboard (@yuzu/web-dashboard)**

```json
{
  "name": "@yuzu/web-dashboard",
  "version": "1.0.0",
  "description": "Main SaaS dashboard for Yuzu platform",
  "private": true,
  "scripts": {
    "dev": "next dev --port 3000",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@yuzu/ui": "workspace:*",
    "@yuzu/core-lead-lifecycle": "workspace:*",
    "@yuzu/core-campaign-management": "workspace:*",
    "@yuzu/api-client": "workspace:*",
    "@yuzu/types": "workspace:*",
    "@tanstack/react-query": "^5.0.0",
    "@tanstack/react-table": "^8.10.0",
    "recharts": "^2.8.0",
    "react-hook-form": "^7.47.0",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@yuzu/tsconfig": "workspace:*",
    "@yuzu/eslint-config": "workspace:*",
    "@types/react": "^18.2.0",
    "typescript": "^5.2.0"
  }
}
```

```typescript
// apps/web-dashboard/src/app/layout.tsx
import { Inter } from 'next/font/google'
import { Providers } from './providers'
import { Sidebar } from '@yuzu/ui/sidebar'
import { Header } from '@yuzu/ui/header'
import '@yuzu/ui/styles.css'

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="flex h-screen bg-gray-50">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
              <Header />
              <main className="flex-1 overflow-auto p-6">
                {children}
              </main>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  )
}
```

```typescript
// apps/web-dashboard/src/app/dashboard/leads/page.tsx
'use client'

import { LeadTable } from '@yuzu/ui/lead-table'
import { LeadFilters } from '@yuzu/ui/lead-filters'
import { LeadMetrics } from '@yuzu/ui/lead-metrics'
import { useLeads } from '@yuzu/api-client/hooks'
import { useState } from 'react'

export default function LeadsPage() {
  const [filters, setFilters] = useState({})
  const { data: leads, isLoading } = useLeads(filters)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Lead Management</h1>
        <LeadImportButton />
      </div>
      
      <LeadMetrics />
      
      <div className="bg-white rounded-lg shadow">
        <LeadFilters onFiltersChange={setFilters} />
        <LeadTable 
          leads={leads || []} 
          loading={isLoading}
          onLeadClick={(lead) => router.push(`/leads/${lead.id}`)}
        />
      </div>
    </div>
  )
}
```

### **2. Mobile App (@yuzu/mobile-app)**

```json
{
  "name": "@yuzu/mobile-app",
  "version": "1.0.0",
  "description": "Yuzu mobile app for lead management on-the-go",
  "private": true,
  "main": "index.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "build:android": "eas build --platform android",
    "build:ios": "eas build --platform ios"
  },
  "dependencies": {
    "expo": "^49.0.0",
    "react": "^18.2.0",
    "react-native": "^0.72.0",
    "@yuzu/core-lead-lifecycle": "workspace:*",
    "@yuzu/api-client": "workspace:*",
    "@yuzu/types": "workspace:*",
    "@react-navigation/native": "^6.1.0",
    "@react-navigation/bottom-tabs": "^6.5.0",
    "react-native-paper": "^5.10.0"
  }
}
```

---

## 📚 Core Business Packages

### **1. Lead Lifecycle Core (@yuzu/core-lead-lifecycle)**

```json
{
  "name": "@yuzu/core-lead-lifecycle",
  "version": "1.0.0",
  "description": "Lead lifecycle management business logic",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    },
    "./scoring": {
      "types": "./dist/scoring/index.d.ts",
      "import": "./dist/scoring/index.mjs", 
      "require": "./dist/scoring/index.js"
    },
    "./progression": {
      "types": "./dist/progression/index.d.ts",
      "import": "./dist/progression/index.mjs",
      "require": "./dist/progression/index.js"
    },
    "./qualification": {
      "types": "./dist/qualification/index.d.ts",
      "import": "./dist/qualification/index.mjs",
      "require": "./dist/qualification/index.js"
    }
  },
  "dependencies": {
    "@yuzu/types": "workspace:*",
    "@yuzu/validation": "workspace:*",
    "@yuzu/utils": "workspace:*",
    "zod": "^3.22.4",
    "date-fns": "^2.30.0"
  }
}
```

```typescript
// packages/core/lead-lifecycle/src/index.ts

// Main exports
export * from './scoring'
export * from './progression'
export * from './qualification'
export * from './lifecycle-engine'
export * from './types'

// Services
export { LeadScoringService } from './scoring/lead-scoring.service'
export { LeadProgressionService } from './progression/lead-progression.service'
export { QualificationService } from './qualification/qualification.service'
export { LeadLifecycleEngine } from './lifecycle-engine'

// Types
export type {
  Lead,
  LeadScore,
  LeadStage,
  ProgressionRule,
  ScoringProfile,
  QualificationCriteria
} from './types'
```

```typescript
// packages/core/lead-lifecycle/src/scoring/lead-scoring.service.ts

import { LeadScore, Lead, ScoringProfile } from '../types'
import { validateLeadData } from '@yuzu/validation'

export class LeadScoringService {
  constructor(
    private defaultProfile: ScoringProfile,
    private customProfiles: Map<string, ScoringProfile> = new Map()
  ) {}

  async scoreLead(lead: Lead, profileId?: string): Promise<LeadScore> {
    // Validate lead data
    const validatedLead = validateLeadData(lead)
    
    // Get scoring profile
    const profile = profileId 
      ? this.customProfiles.get(profileId) || this.defaultProfile
      : this.defaultProfile

    // Calculate individual scores
    const fitScore = this.calculateFitScore(validatedLead, profile)
    const intentScore = this.calculateIntentScore(validatedLead, profile)
    const authorityScore = this.calculateAuthorityScore(validatedLead, profile)
    const budgetScore = this.calculateBudgetScore(validatedLead, profile)

    // Calculate overall score with weights
    const overallScore = Math.round(
      (fitScore * profile.weights.fit +
       intentScore * profile.weights.intent +
       authorityScore * profile.weights.authority +
       budgetScore * profile.weights.budget) / 100
    )

    return {
      overall: overallScore,
      fit: fitScore,
      intent: intentScore,
      authority: authorityScore,
      budget: budgetScore,
      timestamp: new Date(),
      profileUsed: profileId || 'default',
      confidence: this.calculateConfidence(validatedLead)
    }
  }

  private calculateFitScore(lead: Lead, profile: ScoringProfile): number {
    let score = 0
    const criteria = profile.criteria.fit

    // Industry match
    if (criteria.targetIndustries.includes(lead.company.industry)) {
      score += criteria.industryWeight
    }

    // Company size match
    if (this.isCompanySizeInRange(lead.company.size, criteria.companySizeRange)) {
      score += criteria.companySizeWeight
    }

    // Location match
    if (criteria.targetLocations.some(loc => 
      lead.company.location.country === loc.country &&
      (!loc.region || lead.company.location.region === loc.region)
    )) {
      score += criteria.locationWeight
    }

    // Technology stack match
    const techMatches = lead.company.technologies.filter(tech =>
      criteria.targetTechnologies.includes(tech)
    ).length
    
    if (techMatches > 0) {
      score += Math.min(techMatches * criteria.technologyWeight, criteria.maxTechnologyScore)
    }

    return Math.min(score, 100)
  }

  private calculateIntentScore(lead: Lead, profile: ScoringProfile): number {
    let score = 0
    const criteria = profile.criteria.intent

    // Website behavior signals
    if (lead.behaviorData?.websiteVisits) {
      score += Math.min(
        lead.behaviorData.websiteVisits * criteria.websiteVisitWeight,
        criteria.maxWebsiteScore
      )
    }

    // Content engagement
    if (lead.behaviorData?.contentEngagement?.length) {
      score += Math.min(
        lead.behaviorData.contentEngagement.length * criteria.contentEngagementWeight,
        criteria.maxContentScore
      )
    }

    // Search behavior
    if (lead.behaviorData?.searchKeywords?.some(keyword =>
      criteria.buyingKeywords.includes(keyword.toLowerCase())
    )) {
      score += criteria.searchBehaviorWeight
    }

    // Recent job postings (indicates growth/budget)
    if (lead.company.recentJobPostings?.length) {
      score += Math.min(
        lead.company.recentJobPostings.length * criteria.jobPostingWeight,
        criteria.maxJobPostingScore
      )
    }

    return Math.min(score, 100)
  }

  private calculateAuthorityScore(lead: Lead, profile: ScoringProfile): number {
    let score = 0
    const criteria = profile.criteria.authority

    // Job title authority
    const titleAuthority = criteria.titleAuthority[lead.contact.title.toLowerCase()]
    if (titleAuthority) {
      score += titleAuthority
    }

    // Seniority level
    const seniorityScore = criteria.seniorityScores[lead.contact.seniority]
    if (seniorityScore) {
      score += seniorityScore
    }

    // Department influence
    const deptInfluence = criteria.departmentInfluence[lead.contact.department]
    if (deptInfluence) {
      score += deptInfluence
    }

    // Decision maker indicators
    if (lead.contact.canMakeDecisions) {
      score += criteria.decisionMakerBonus
    }

    return Math.min(score, 100)
  }

  private calculateBudgetScore(lead: Lead, profile: ScoringProfile): number {
    let score = 0
    const criteria = profile.criteria.budget

    // Company revenue
    if (lead.company.revenue) {
      const revenueScore = criteria.revenueScores[lead.company.revenue.range]
      if (revenueScore) {
        score += revenueScore
      }
    }

    // Funding stage
    if (lead.company.fundingStage) {
      const fundingScore = criteria.fundingStageScores[lead.company.fundingStage]
      if (fundingScore) {
        score += fundingScore
      }
    }

    // Technology spend indicators
    const expensiveTechCount = lead.company.technologies.filter(tech =>
      criteria.expensiveTechnologies.includes(tech)
    ).length

    if (expensiveTechCount > 0) {
      score += Math.min(
        expensiveTechCount * criteria.expensiveTechWeight,
        criteria.maxExpensiveTechScore
      )
    }

    return Math.min(score, 100)
  }

  async updateScoringProfile(profileId: string, profile: ScoringProfile): Promise<void> {
    this.customProfiles.set(profileId, profile)
  }

  async getScoringProfile(profileId?: string): Promise<ScoringProfile> {
    return profileId 
      ? this.customProfiles.get(profileId) || this.defaultProfile
      : this.defaultProfile
  }
}
```

### **2. Campaign Management Core (@yuzu/core-campaign-management)**

```json
{
  "name": "@yuzu/core-campaign-management",
  "version": "1.0.0", 
  "description": "Campaign management and orchestration business logic",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    },
    "./sequences": {
      "types": "./dist/sequences/index.d.ts",
      "import": "./dist/sequences/index.mjs",
      "require": "./dist/sequences/index.js"
    },
    "./orchestration": {
      "types": "./dist/orchestration/index.d.ts",
      "import": "./dist/orchestration/index.mjs",
      "require": "./dist/orchestration/index.js"
    }
  },
  "dependencies": {
    "@yuzu/types": "workspace:*",
    "@yuzu/validation": "workspace:*",
    "@yuzu/core-lead-lifecycle": "workspace:*",
    "cron-parser": "^4.9.0",
    "date-fns": "^2.30.0"
  }
}
```

```typescript
// packages/core/campaign-management/src/orchestration/campaign-orchestrator.ts

import { Campaign, CampaignRecipient, SequenceStep } from '../types'
import { LeadProgressionService } from '@yuzu/core-lead-lifecycle'

export class CampaignOrchestrator {
  constructor(
    private leadProgressionService: LeadProgressionService,
    private emailService: EmailService,
    private unipileService: UnipileService
  ) {}

  async executeCampaign(campaign: Campaign): Promise<CampaignExecutionResult> {
    const results: CampaignExecutionResult = {
      campaignId: campaign.id,
      totalRecipients: 0,
      successful: 0,
      failed: 0,
      errors: [],
      executedAt: new Date()
    }

    try {
      // Get campaign recipients
      const recipients = await this.getCampaignRecipients(campaign.id)
      results.totalRecipients = recipients.length

      // Execute based on campaign strategy
      switch (campaign.strategy) {
        case 'parallel':
          await this.executeParallelStrategy(campaign, recipients, results)
          break
        case 'sequential':
          await this.executeSequentialStrategy(campaign, recipients, results)
          break
        case 'conditional':
          await this.executeConditionalStrategy(campaign, recipients, results)
          break
      }

      // Update campaign metrics
      await this.updateCampaignMetrics(campaign.id, results)

    } catch (error) {
      results.errors.push({
        type: 'campaign_execution',
        message: error.message,
        timestamp: new Date()
      })
    }

    return results
  }

  private async executeParallelStrategy(
    campaign: Campaign,
    recipients: CampaignRecipient[],
    results: CampaignExecutionResult
  ): Promise<void> {
    // Execute all channels simultaneously for each recipient
    const promises = recipients.map(async (recipient) => {
      try {
        const channelPromises = []

        // Email channel
        if (campaign.channels.email?.enabled) {
          channelPromises.push(
            this.executeEmailSequence(campaign, recipient)
          )
        }

        // LinkedIn channel via Unipile
        if (campaign.channels.linkedin?.enabled) {
          channelPromises.push(
            this.executeLinkedInSequence(campaign, recipient)
          )
        }

        // WhatsApp channel via Unipile
        if (campaign.channels.whatsapp?.enabled) {
          channelPromises.push(
            this.executeWhatsAppSequence(campaign, recipient)
          )
        }

        await Promise.allSettled(channelPromises)
        results.successful++

      } catch (error) {
        results.failed++
        results.errors.push({
          type: 'recipient_execution',
          recipientId: recipient.id,
          message: error.message,
          timestamp: new Date()
        })
      }
    })

    await Promise.allSettled(promises)
  }

  private async executeSequentialStrategy(
    campaign: Campaign,
    recipients: CampaignRecipient[],
    results: CampaignExecutionResult
  ): Promise<void> {
    // Execute channels one after another with delays
    for (const recipient of recipients) {
      try {
        const enabledChannels = this.getEnabledChannels(campaign)
        
        for (let i = 0; i < enabledChannels.length; i++) {
          const channel = enabledChannels[i]
          
          // Execute channel
          await this.executeChannel(campaign, recipient, channel)
          
          // Wait for delay before next channel (except for last channel)
          if (i < enabledChannels.length - 1) {
            const delay = campaign.channelDelays?.[channel] || 24 // hours
            await this.scheduleNextChannelExecution(
              campaign.id,
              recipient.id,
              enabledChannels[i + 1],
              delay
            )
          }
        }
        
        results.successful++

      } catch (error) {
        results.failed++
        results.errors.push({
          type: 'sequential_execution',
          recipientId: recipient.id,
          message: error.message,
          timestamp: new Date()
        })
      }
    }
  }

  private async executeConditionalStrategy(
    campaign: Campaign,
    recipients: CampaignRecipient[],
    results: CampaignExecutionResult
  ): Promise<void> {
    // Execute channels based on recipient response and engagement
    for (const recipient of recipients) {
      try {
        let currentChannel = this.selectInitialChannel(campaign, recipient)
        let executionComplete = false
        let attempts = 0
        const maxAttempts = 5

        while (!executionComplete && attempts < maxAttempts) {
          // Execute current channel
          const channelResult = await this.executeChannel(
            campaign, 
            recipient, 
            currentChannel
          )

          // Check for response/engagement
          const hasResponse = await this.checkForResponse(
            recipient.id,
            currentChannel,
            24 // wait 24 hours for response
          )

          if (hasResponse) {
            // Response received - mark as complete
            executionComplete = true
            
            // Check if should create lead or trigger AI handover
            if (campaign.progressionRules?.createLeadOnResponse) {
              await this.leadProgressionService.progressContactToLead(
                recipient.contactId,
                {
                  source: 'campaign_response',
                  campaignId: campaign.id,
                  channel: currentChannel
                }
              )
            }

            if (campaign.progressionRules?.aiHandoverOnResponse) {
              await this.triggerAIHandover(campaign, recipient, currentChannel)
            }

          } else {
            // No response - try next channel based on conditions
            const nextChannel = this.selectNextChannel(
              campaign,
              recipient,
              currentChannel,
              channelResult
            )

            if (nextChannel) {
              currentChannel = nextChannel
              attempts++
            } else {
              executionComplete = true // No more channels to try
            }
          }
        }

        results.successful++

      } catch (error) {
        results.failed++
        results.errors.push({
          type: 'conditional_execution',
          recipientId: recipient.id,
          message: error.message,
          timestamp: new Date()
        })
      }
    }
  }

  private async executeEmailSequence(
    campaign: Campaign,
    recipient: CampaignRecipient
  ): Promise<ChannelExecutionResult> {
    const emailConfig = campaign.channels.email!
    const sequence = await this.getEmailSequence(emailConfig.sequenceId)

    return await this.emailService.startSequence({
      sequenceId: sequence.id,
      recipientId: recipient.id,
      contactId: recipient.contactId,
      campaignId: campaign.id,
      personalizationData: recipient.personalizationData
    })
  }

  private async executeLinkedInSequence(
    campaign: Campaign,
    recipient: CampaignRecipient
  ): Promise<ChannelExecutionResult> {
    const linkedinConfig = campaign.channels.linkedin!

    // Send connection request via Unipile
    const connectionResult = await this.unipileService.sendLinkedInConnection({
      recipientLinkedInUrl: recipient.contact.linkedInUrl,
      message: this.personalizeMessage(
        linkedinConfig.connectionMessage,
        recipient
      ),
      accountId: linkedinConfig.senderAccountId
    })

    if (connectionResult.success) {
      // Schedule follow-up messages
      await this.scheduleLinkedInFollowUps(
        campaign,
        recipient,
        linkedinConfig.followUpMessages
      )
    }

    return connectionResult
  }

  private async triggerAIHandover(
    campaign: Campaign,
    recipient: CampaignRecipient,
    channel: string
  ): Promise<void> {
    // Create AI conversation handover
    await this.conversationService.createHandover({
      campaignId: campaign.id,
      recipientId: recipient.id,
      contactId: recipient.contactId,
      trigger: 'campaign_response',
      channel: channel,
      context: {
        campaignName: campaign.name,
        lastMessage: recipient.lastMessage,
        leadScore: recipient.leadScore,
        personalizationData: recipient.personalizationData
      },
      goals: campaign.conversationGoals || ['qualify_lead', 'book_appointment'],
      aiPersonality: campaign.aiPersonality || 'professional'
    })
  }
}
```

### **3. Database Package (@yuzu/database)**

```json
{
  "name": "@yuzu/database",
  "version": "1.0.0",
  "description": "Database schemas, migrations, and ORM configuration",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    },
    "./schemas": {
      "types": "./dist/schemas/index.d.ts",
      "import": "./dist/schemas/index.mjs",
      "require": "./dist/schemas/index.js"
    },
    "./migrations": "./migrations",
    "./seeds": "./seeds"
  },
  "scripts": {
    "build": "tsup",
    "generate": "drizzle-kit generate:pg --config=drizzle.config.ts",
    "migrate": "tsx scripts/migrate.ts",
    "studio": "drizzle-kit studio",
    "seed": "tsx seeds/index.ts"
  },
  "dependencies": {
    "drizzle-orm": "^0.29.0",
    "postgres": "^3.4.0",
    "@yuzu/types": "workspace:*"
  },
  "devDependencies": {
    "drizzle-kit": "^0.20.0",
    "tsx": "^4.0.0"
  }
}
```

```typescript
// packages/database/src/schemas/index.ts

// Export all table schemas
export * from './users'
export * from './companies'
export * from './contacts'
export * from './leads'
export * from './opportunities'
export * from './campaigns'
export * from './email-sequences'
export * from './conversations'
export * from './messages'
export * from './connected-accounts'
export * from './analytics'

// Database instance
export { db } from './db'

// Repository patterns
export * from './repositories'
```

```typescript
// packages/database/src/schemas/leads.ts

import { 
  pgTable, 
  uuid, 
  varchar, 
  text, 
  integer, 
  timestamp, 
  jsonb, 
  boolean, 
  decimal,
  index,
  foreignKey
} from 'drizzle-orm/pg-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import { z } from 'zod'
import { companies } from './companies'
import { contacts } from './contacts'
import { users } from './users'

export const leads = pgTable('leads', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  contactId: uuid('contact_id').notNull().references(() => contacts.id, { onDelete: 'cascade' }),
  companyId: uuid('company_id').references(() => companies.id, { onDelete: 'set null' }),

  // Lead source & attribution
  leadSource: varchar('lead_source', { length: 100 }).notNull(),
  sourceDetails: jsonb('source_details').$type<{
    campaign?: string
    utm_source?: string
    utm_medium?: string
    utm_campaign?: string
    referrer_url?: string
    landing_page?: string
  }>().default({}),
  sourceCampaignId: uuid('source_campaign_id'),

  // Lead qualification & scoring
  qualificationStatus: varchar('qualification_status', { length: 50 })
    .notNull()
    .default('unqualified'),
  qualificationScore: integer('qualification_score').default(0),
  qualificationFramework: varchar('qualification_framework', { length: 20 })
    .default('BANT'),

  // BANT qualification data
  bantData: jsonb('bant_data').$type<{
    budget?: {
      range?: string
      confirmed?: boolean
      notes?: string
    }
    authority?: {
      decision_maker?: boolean
      influencer?: boolean
      can_introduce?: boolean
    }
    need?: {
      pain_points?: string[]
      urgency?: 'low' | 'medium' | 'high'
      current_solution?: string
    }
    timeline?: {
      urgency?: string
      implementation_timeline?: string
      decision_timeline?: string
    }
  }>().default({}),

  // Lead progression
  stage: varchar('stage', { length: 50 }).notNull().default('discovery'),
  status: varchar('status', { length: 50 }).notNull().default('new'),

  // Lead scoring
  fitScore: integer('fit_score').default(0),
  intentScore: integer('intent_score').default(0),
  overallScore: integer('overall_score').default(0),

  // Pain points & needs analysis
  painPoints: jsonb('pain_points').$type<Array<{
    category: string
    description: string
    severity: 'low' | 'medium' | 'high' | 'critical'
    discoveredAt: Date
    confidence: number
  }>>().default([]),

  needsAnalysis: jsonb('needs_analysis').$type<{
    primary_need?: string
    secondary_needs?: string[]
    current_solution?: string
    satisfaction_level?: number
    decision_criteria?: string[]
  }>(),

  // Opportunity potential
  estimatedValue: decimal('estimated_value', { precision: 10, scale: 2 }),
  probability: decimal('probability', { precision: 3, scale: 2 }),
  expectedCloseDate: timestamp('expected_close_date'),

  // Assignment & ownership
  assignedTo: uuid('assigned_to').references(() => users.id),
  assignedAt: timestamp('assigned_at'),
  assignmentMethod: varchar('assignment_method', { length: 50 }).default('manual'),

  // Communication tracking
  lastContactedAt: timestamp('last_contacted_at'),
  lastResponseAt: timestamp('last_response_at'),
  nextFollowUpAt: timestamp('next_follow_up_at'),
  followUpReason: text('follow_up_reason'),

  // Conversion tracking
  convertedToOpportunityAt: timestamp('converted_to_opportunity_at'),
  opportunityId: uuid('opportunity_id'),
  disqualifiedAt: timestamp('disqualified_at'),
  disqualificationReason: text('disqualification_reason'),

  // Lead nurturing
  nurtureSequenceId: uuid('nurture_sequence_id'),
  nurtureStage: varchar('nurture_stage', { length: 100 }),
  optInNurture: boolean('opt_in_nurture').default(true),

  // Metadata
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  // Indexes for performance
  userIdIdx: index('leads_user_id_idx').on(table.userId),
  contactIdIdx: index('leads_contact_id_idx').on(table.contactId),
  companyIdIdx: index('leads_company_id_idx').on(table.companyId),
  qualificationStatusIdx: index('leads_qualification_status_idx').on(table.qualificationStatus),
  stageIdx: index('leads_stage_idx').on(table.stage),
  statusIdx: index('leads_status_idx').on(table.status),
  assignedToIdx: index('leads_assigned_to_idx').on(table.assignedTo),
  overallScoreIdx: index('leads_overall_score_idx').on(table.overallScore),
  leadSourceIdx: index('leads_source_idx').on(table.leadSource),
  expectedCloseDateIdx: index('leads_expected_close_date_idx').on(table.expectedCloseDate),
  createdAtIdx: index('leads_created_at_idx').on(table.createdAt),
}))

// Zod schemas for validation
export const insertLeadSchema = createInsertSchema(leads, {
  qualificationScore: z.number().min(0).max(100),
  fitScore: z.number().min(0).max(100),
  intentScore: z.number().min(0).max(100),
  overallScore: z.number().min(0).max(100),
  probability: z.number().min(0).max(1),
  estimatedValue: z.number().positive().optional(),
})

export const selectLeadSchema = createSelectSchema(leads)

export type Lead = z.infer<typeof selectLeadSchema>
export type InsertLead = z.infer<typeof insertLeadSchema>
```

### **4. UI Component Library (@yuzu/ui)**

```json
{
  "name": "@yuzu/ui",
  "version": "1.0.0",
  "description": "Shared UI component library for Yuzu platform",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    },
    "./styles.css": "./dist/styles.css"
  },
  "scripts": {
    "build": "tsup && tailwindcss -i ./src/styles.css -o ./dist/styles.css --minify",
    "dev": "tsup --watch",
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build"
  },
  "dependencies": {
    "@radix-ui/react-accordion": "^1.1.2",
    "@radix-ui/react-alert-dialog": "^1.0.5",
    "@radix-ui/react-avatar": "^1.0.4",
    "@radix-ui/react-button": "^0.1.6",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-popover": "^1.0.7",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-separator": "^1.0.3",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-toast": "^1.1.5",
    "@tanstack/react-table": "^8.10.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "cmdk": "^0.2.0",
    "lucide-react": "^0.294.0",
    "recharts": "^2.8.0",
    "tailwind-merge": "^2.0.0",
    "vaul": "^0.7.0"
  },
  "devDependencies": {
    "@yuzu/tsconfig": "workspace:*",
    "@storybook/addon-essentials": "^7.5.0",
    "@storybook/addon-interactions": "^7.5.0",
    "@storybook/addon-links": "^7.5.0",
    "@storybook/blocks": "^7.5.0",
    "@storybook/react": "^7.5.0",
    "@storybook/react-vite": "^7.5.0",
    "@storybook/testing-library": "^0.2.2",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.31",
    "storybook": "^7.5.0",
    "tailwindcss": "^3.3.6"
  },
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0"
  }
}
```

```typescript
// packages/ui/src/lead-table/lead-table.tsx

import { useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table'
import { Lead } from '@yuzu/types'
import { Button } from '../button'
import { Input } from '../input'
import { Badge } from '../badge'
import { Avatar, AvatarFallback, AvatarImage } from '../avatar'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../table'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '../dropdown-menu'
import { MoreHorizontal, ArrowUpDown, Search } from 'lucide-react'

interface LeadTableProps {
  leads: Lead[]
  loading?: boolean
  onLeadClick?: (lead: Lead) => void
  onLeadUpdate?: (leadId: string, updates: Partial<Lead>) => void
}

export function LeadTable({ 
  leads, 
  loading = false, 
  onLeadClick,
  onLeadUpdate 
}: LeadTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const columns: ColumnDef<Lead>[] = [
    {
      accessorKey: 'contact.firstName',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-8 p-0 hover:bg-transparent"
        >
          Contact
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const lead = row.original
        const fullName = `${lead.contact.firstName} ${lead.contact.lastName}`
        const initials = `${lead.contact.firstName?.[0] || ''}${lead.contact.lastName?.[0] || ''}`
        
        return (
          <div className="flex items-center space-x-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={lead.contact.profilePicture} />
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">{fullName}</div>
              <div className="text-sm text-muted-foreground">
                {lead.contact.title}
              </div>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'company.name',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-8 p-0 hover:bg-transparent"
        >
          Company
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const lead = row.original
        return (
          <div>
            <div className="font-medium">{lead.company.name}</div>
            <div className="text-sm text-muted-foreground">
              {lead.company.industry}
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'overallScore',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-8 p-0 hover:bg-transparent"
        >
          Score
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const score = row.getValue('overallScore') as number
        const getScoreColor = (score: number) => {
          if (score >= 80) return 'bg-green-100 text-green-800'
          if (score >= 60) return 'bg-yellow-100 text-yellow-800'
          if (score >= 40) return 'bg-orange-100 text-orange-800'
          return 'bg-red-100 text-red-800'
        }
        
        return (
          <Badge className={getScoreColor(score)}>
            {score}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as string
        const getStatusColor = (status: string) => {
          switch (status) {
            case 'new': return 'bg-blue-100 text-blue-800'
            case 'contacted': return 'bg-yellow-100 text-yellow-800'
            case 'qualified': return 'bg-green-100 text-green-800'
            case 'unqualified': return 'bg-red-100 text-red-800'
            default: return 'bg-gray-100 text-gray-800'
          }
        }
        
        return (
          <Badge className={getStatusColor(status)}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'leadSource',
      header: 'Source',
      cell: ({ row }) => {
        const source = row.getValue('leadSource') as string
        return (
          <div className="text-sm text-muted-foreground">
            {source.replace('_', ' ')}
          </div>
        )
      },
    },
    {
      accessorKey: 'createdAt',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-8 p-0 hover:bg-transparent"
        >
          Created
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const date = new Date(row.getValue('createdAt'))
        return (
          <div className="text-sm text-muted-foreground">
            {date.toLocaleDateString()}
          </div>
        )
      },
    },
    {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => {
        const lead = row.original
        
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                onClick={() => onLeadClick?.(lead)}
              >
                View details
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onLeadUpdate?.(lead.id, { status: 'contacted' })}
              >
                Mark as contacted
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onLeadUpdate?.(lead.id, { status: 'qualified' })}
              >
                Mark as qualified
              </DropdownMenuItem>
              <DropdownMenuItem className="text-red-600">
                Delete lead
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const table = useReactTable({
    data: leads,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
  })

  if (loading) {
    return <LeadTableSkeleton />
  }

  return (
    <div className="space-y-4">
      {/* Search and filters */}
      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search leads..."
            value={globalFilter ?? ''}
            onChange={(event) => setGlobalFilter(String(event.target.value))}
            className="pl-8"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => onLeadClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No leads found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{' '}
          {table.getFilteredRowModel().rows.length} lead(s) selected.
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

function LeadTableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-10 w-64 bg-muted rounded animate-pulse" />
      <div className="rounded-md border">
        <div className="p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center space-x-4 py-3">
              <div className="h-8 w-8 bg-muted rounded-full animate-pulse" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-1/4 bg-muted rounded animate-pulse" />
                <div className="h-3 w-1/6 bg-muted rounded animate-pulse" />
              </div>
              <div className="h-6 w-16 bg-muted rounded animate-pulse" />
              <div className="h-6 w-20 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
```

---

## 🔌 External Integrations

### **Unipile Integration (@yuzu/integrations-unipile)**

```json
{
  "name": "@yuzu/integrations-unipile",
  "version": "1.0.0",
  "description": "Unipile API integration for multi-channel messaging",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "dependencies": {
    "@yuzu/types": "workspace:*",
    "@yuzu/utils": "workspace:*",
    "axios": "^1.5.0",
    "qs": "^6.11.2"
  }
}
```

```typescript
// integrations/unipile/src/unipile-client.ts

export class UnipileClient {
  constructor(
    private apiKey: string,
    private baseUrl: string = 'https://api.unipile.com/v1'
  ) {}

  // Account management
  async connectAccount(params: ConnectAccountParams): Promise<ConnectedAccount> {
    return this.request('POST', '/accounts/connect', params)
  }

  async getAccounts(): Promise<ConnectedAccount[]> {
    return this.request('GET', '/accounts')
  }

  // Multi-channel messaging
  async sendMessage(params: SendMessageParams): Promise<MessageResult> {
    const { accountId, channel, recipient, content, mediaUrls } = params

    const payload = {
      account_id: accountId,
      [this.getRecipientField(channel)]: recipient,
      text: content,
      media_urls: mediaUrls
    }

    return this.request('POST', `/messaging/${channel}/send`, payload)
  }

  // WhatsApp specific
  async sendWhatsAppMessage(params: WhatsAppMessageParams): Promise<MessageResult> {
    return this.request('POST', '/messaging/whatsapp/send', {
      account_id: params.accountId,
      phone_number: params.phoneNumber,
      text: params.text,
      media_urls: params.mediaUrls,
      template_name: params.templateName,
      template_variables: params.templateVariables
    })
  }

  // LinkedIn specific
  async sendLinkedInConnection(params: LinkedInConnectionParams): Promise<ConnectionResult> {
    return this.request('POST', '/messaging/linkedin/connect', {
      account_id: params.accountId,
      profile_url: params.profileUrl,
      message: params.message
    })
  }

  async sendLinkedInMessage(params: LinkedInMessageParams): Promise<MessageResult> {
    return this.request('POST', '/messaging/linkedin/send', {
      account_id: params.accountId,
      profile_url: params.profileUrl,
      text: params.text
    })
  }

  // Instagram specific
  async sendInstagramMessage(params: InstagramMessageParams): Promise<MessageResult> {
    return this.request('POST', '/messaging/instagram/send', {
      account_id: params.accountId,
      username: params.username,
      text: params.text,
      media_urls: params.mediaUrls
    })
  }

  // Email via connected accounts
  async sendEmail(params: EmailParams): Promise<MessageResult> {
    return this.request('POST', '/messaging/email/send', {
      account_id: params.accountId,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
      attachments: params.attachments
    })
  }

  // Webhook management
  async createWebhook(params: CreateWebhookParams): Promise<Webhook> {
    return this.request('POST', '/webhooks', params)
  }

  async getMessages(accountId: string, cursor?: string): Promise<MessagesResponse> {
    const params = cursor ? { cursor } : {}
    return this.request('GET', `/messaging/${accountId}/messages`, params)
  }

  private async request<T>(
    method: string, 
    endpoint: string, 
    data?: any
  ): Promise<T> {
    try {
      const response = await axios({
        method,
        url: `${this.baseUrl}${endpoint}`,
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        data,
        timeout: 30000
      })

      return response.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new UnipileError(
          error.response?.data?.message || error.message,
          error.response?.status || 500,
          error.response?.data
        )
      }
      throw error
    }
  }

  private getRecipientField(channel: string): string {
    switch (channel) {
      case 'whatsapp': return 'phone_number'
      case 'linkedin': return 'profile_url' 
      case 'instagram': return 'username'
      case 'email': return 'to'
      default: throw new Error(`Unsupported channel: ${channel}`)
    }
  }
}

export class UnipileError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public details?: any
  ) {
    super(message)
    this.name = 'UnipileError'
  }
}
```

---

## ⚙️ Services & Workers

### **API Gateway Service (@yuzu/services-api-gateway)**

```json
{
  "name": "@yuzu/services-api-gateway",
  "version": "1.0.0",
  "description": "Main API gateway for Yuzu platform",
  "main": "./dist/index.js",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsup",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "@<!-- filepath: /home/guido/yuzu/docs/package-architecture.md -->
# 📦 Yuzu Monorepo Package Architecture

**Complete monorepo architectuur voor Yuzu AI-driven sales platform**

**Version:** 4.0
**Status:** Implementation Ready
**Last Updated:** September 2025

> **Geïntegreerde package structuur voor Lead Lifecycle + Campaign Management + AI Conversations + CRM Core**

---

## 📋 Table of Contents

- [🎯 Monorepo Architecture Overview](#-monorepo-architecture-overview)
- [📦 Package Organization Strategy](#-package-organization-strategy)
- [🏗️ Applications Layer](#️-applications-layer)
- [📚 Core Business Packages](#-core-business-packages)
- [🔌 External Integrations](#-external-integrations)
- [⚙️ Services & Workers](#️-services--workers)
- [🛠️ Development Tools](#️-development-tools)
- [🔗 Dependency Management](#-dependency-management)
- [🚀 Build & Development Workflow](#-build--development-workflow)

---

## 🎯 Monorepo Architecture Overview

### **Complete Repository Structure**

```
yuzu/
├── apps/                              # End-user applications
│   ├── web-dashboard/                 # Main SaaS dashboard (Next.js 14)
│   ├── mobile-app/                    # React Native mobile app
│   ├── admin-panel/                   # Admin/superuser interface
│   ├── landing-page/                  # Marketing website
│   └── ai-chat-widget/                # Embeddable chat widget
│
├── packages/                          # Core business logic packages
│   ├── core/                          # Central business logic
│   │   ├── lead-lifecycle/            # Lead progression engine
│   │   ├── campaign-management/       # Campaign orchestration
│   │   ├── conversation-ai/           # AI conversation logic
│   │   ├── analytics/                 # Analytics & attribution
│   │   └── crm-integration/           # CRM sync logic
│   ├── database/                      # Database schemas & migrations
│   ├── ui/                            # Shared UI component library
│   ├── api-client/                    # TypeScript API client
│   ├── types/                         # Shared TypeScript types
│   ├── utils/                         # Utility functions
│   ├── validation/                    # Zod schemas & validators
│   └── testing/                       # Testing utilities & mocks
│
├── services/                          # Microservices (Node.js/Python)
│   ├── api-gateway/                   # Main API gateway (Node.js)
│   ├── lead-discovery/                # Lead discovery service (Python)
│   ├── lead-enrichment/               # Data enrichment service (Python)
│   ├── email-service/                 # Email campaign service (Node.js)
│   ├── conversation-service/          # AI conversation service (Python)
│   ├── analytics-service/             # Analytics processing (Python)
│   ├── webhook-service/               # Webhook handler (Node.js)
│   ├── scheduler-service/             # Campaign scheduling (Node.js)
│   └── notification-service/          # Push/email notifications (Node.js)
│
├── integrations/                      # External platform integrations
│   ├── unipile/                       # Unipile multi-channel integration
│   ├── apollo/                        # Apollo.io lead data
│   ├── clearbit/                      # Clearbit enrichment
│   ├── google-maps/                   # Google Maps scraping
│   ├── crm-connectors/                # CRM integrations
│   │   ├── hubspot/                   # HubSpot connector
│   │   ├── salesforce/                # Salesforce connector
│   │   └── pipedrive/                 # Pipedrive connector
│   ├── calendar/                      # Calendar integrations
│   └── payment/                       # Payment processing (Stripe)
│
├── workers/                           # Background workers (Python)
│   ├── lead-scraper-worker/           # Google Maps scraping
│   ├── enrichment-worker/             # Data enrichment processing
│   ├── ai-conversation-worker/        # AI conversation processing
│   ├── email-sender-worker/           # Email sending worker
│   └── analytics-processor/           # Analytics data processing
│
├── infrastructure/                    # Infrastructure as Code
│   ├── terraform/                     # Terraform configurations
│   ├── kubernetes/                    # K8s manifests
│   ├── docker/                        # Docker configurations
│   └── monitoring/                    # Observability configs
│
├── tools/                            # Development & build tools
│   ├── build-config/                  # Shared build configurations
│   ├── eslint-config/                 # ESLint configuration
│   ├── prettier-config/               # Prettier configuration
│   ├── tsconfig/                      # TypeScript configurations
│   ├── scripts/                       # Utility scripts
│   └── dev-tools/                     # Development utilities
│
├── docs/                             # Project documentation
│   ├── api/                          # API documentation
│   ├── architecture/                 # Architecture docs
│   ├── guides/                       # Development guides
│   └── examples/                     # Code examples
│
├── .github/                          # GitHub workflows & templates
│   ├── workflows/                    # CI/CD workflows
│   ├── ISSUE_TEMPLATE/               # Issue templates
│   └── PULL_REQUEST_TEMPLATE.md      # PR template
│
├── pnpm-workspace.yaml               # PNPM workspace configuration
├── turbo.json                        # Turborepo configuration
├── package.json                      # Root package.json
├── tsconfig.json                     # Root TypeScript config
├── docker-compose.yml                # Local development stack
└── README.md                         # Project overview
```

---

## 📦 Package Organization Strategy

### **Package Classification System**

```typescript
// @repo/types/src/package-types.ts

export type PackageType =
  | 'application'           // End-user facing apps
  | 'core-business'        // Core business logic
  | 'service'              // Microservices
  | 'integration'          // External platform connectors
  | 'worker'               // Background workers
  | 'ui-library'           // UI components
  | 'utility'              // Helper functions
  | 'configuration'        // Config packages
  | 'infrastructure'       // IaC and deployment
  | 'development-tool';    // Dev tooling

export interface PackageManifest {
  name: string;
  type: PackageType;
  category: 'frontend' | 'backend' | 'shared' | 'infrastructure';
  framework: 'nextjs' | 'react-native' | 'nodejs' | 'python' | 'none';
  dependencies: PackageDependency[];
  exports: PackageExport[];
  privacy: 'public' | 'private';
  maturity: 'experimental' | 'beta' | 'stable' | 'deprecated';
  owner: string;
  description: string;
  tags: string[];
}
```

---

## 🏗️ Applications Layer

### **1. Web Dashboard (@yuzu/web-dashboard)**

```json
{
  "name": "@yuzu/web-dashboard",
  "version": "1.0.0",
  "description": "Main SaaS dashboard for Yuzu platform",
  "private": true,
  "scripts": {
    "dev": "next dev --port 3000",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@yuzu/ui": "workspace:*",
    "@yuzu/core-lead-lifecycle": "workspace:*",
    "@yuzu/core-campaign-management": "workspace:*",
    "@yuzu/api-client": "workspace:*",
    "@yuzu/types": "workspace:*",
    "@tanstack/react-query": "^5.0.0",
    "@tanstack/react-table": "^8.10.0",
    "recharts": "^2.8.0",
    "react-hook-form": "^7.47.0",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@yuzu/tsconfig": "workspace:*",
    "@yuzu/eslint-config": "workspace:*",
    "@types/react": "^18.2.0",
    "typescript": "^5.2.0"
  }
}
```

```typescript
// apps/web-dashboard/src/app/layout.tsx
import { Inter } from 'next/font/google'
import { Providers } from './providers'
import { Sidebar } from '@yuzu/ui/sidebar'
import { Header } from '@yuzu/ui/header'
import '@yuzu/ui/styles.css'

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="flex h-screen bg-gray-50">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
              <Header />
              <main className="flex-1 overflow-auto p-6">
                {children}
              </main>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  )
}
```

```typescript
// apps/web-dashboard/src/app/dashboard/leads/page.tsx
'use client'

import { LeadTable } from '@yuzu/ui/lead-table'
import { LeadFilters } from '@yuzu/ui/lead-filters'
import { LeadMetrics } from '@yuzu/ui/lead-metrics'
import { useLeads } from '@yuzu/api-client/hooks'
import { useState } from 'react'

export default function LeadsPage() {
  const [filters, setFilters] = useState({})
  const { data: leads, isLoading } = useLeads(filters)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Lead Management</h1>
        <LeadImportButton />
      </div>
      
      <LeadMetrics />
      
      <div className="bg-white rounded-lg shadow">
        <LeadFilters onFiltersChange={setFilters} />
        <LeadTable 
          leads={leads || []} 
          loading={isLoading}
          onLeadClick={(lead) => router.push(`/leads/${lead.id}`)}
        />
      </div>
    </div>
  )
}
```

### **2. Mobile App (@yuzu/mobile-app)**

```json
{
  "name": "@yuzu/mobile-app",
  "version": "1.0.0",
  "description": "Yuzu mobile app for lead management on-the-go",
  "private": true,
  "main": "index.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "build:android": "eas build --platform android",
    "build:ios": "eas build --platform ios"
  },
  "dependencies": {
    "expo": "^49.0.0",
    "react": "^18.2.0",
    "react-native": "^0.72.0",
    "@yuzu/core-lead-lifecycle": "workspace:*",
    "@yuzu/api-client": "workspace:*",
    "@yuzu/types": "workspace:*",
    "@react-navigation/native": "^6.1.0",
    "@react-navigation/bottom-tabs": "^6.5.0",
    "react-native-paper": "^5.10.0"
  }
}
```

---

## 📚 Core Business Packages

### **1. Lead Lifecycle Core (@yuzu/core-lead-lifecycle)**

```json
{
  "name": "@yuzu/core-lead-lifecycle",
  "version": "1.0.0",
  "description": "Lead lifecycle management business logic",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    },
    "./scoring": {
      "types": "./dist/scoring/index.d.ts",
      "import": "./dist/scoring/index.mjs", 
      "require": "./dist/scoring/index.js"
    },
    "./progression": {
      "types": "./dist/progression/index.d.ts",
      "import": "./dist/progression/index.mjs",
      "require": "./dist/progression/index.js"
    },
    "./qualification": {
      "types": "./dist/qualification/index.d.ts",
      "import": "./dist/qualification/index.mjs",
      "require": "./dist/qualification/index.js"
    }
  },
  "dependencies": {
    "@yuzu/types": "workspace:*",
    "@yuzu/validation": "workspace:*",
    "@yuzu/utils": "workspace:*",
    "zod": "^3.22.4",
    "date-fns": "^2.30.0"
  }
}
```

```typescript
// packages/core/lead-lifecycle/src/index.ts

// Main exports
export * from './scoring'
export * from './progression'
export * from './qualification'
export * from './lifecycle-engine'
export * from './types'

// Services
export { LeadScoringService } from './scoring/lead-scoring.service'
export { LeadProgressionService } from './progression/lead-progression.service'
export { QualificationService } from './qualification/qualification.service'
export { LeadLifecycleEngine } from './lifecycle-engine'

// Types
export type {
  Lead,
  LeadScore,
  LeadStage,
  ProgressionRule,
  ScoringProfile,
  QualificationCriteria
} from './types'
```

```typescript
// packages/core/lead-lifecycle/src/scoring/lead-scoring.service.ts

import { LeadScore, Lead, ScoringProfile } from '../types'
import { validateLeadData } from '@yuzu/validation'

export class LeadScoringService {
  constructor(
    private defaultProfile: ScoringProfile,
    private customProfiles: Map<string, ScoringProfile> = new Map()
  ) {}

  async scoreLead(lead: Lead, profileId?: string): Promise<LeadScore> {
    // Validate lead data
    const validatedLead = validateLeadData(lead)
    
    // Get scoring profile
    const profile = profileId 
      ? this.customProfiles.get(profileId) || this.defaultProfile
      : this.defaultProfile

    // Calculate individual scores
    const fitScore = this.calculateFitScore(validatedLead, profile)
    const intentScore = this.calculateIntentScore(validatedLead, profile)
    const authorityScore = this.calculateAuthorityScore(validatedLead, profile)
    const budgetScore = this.calculateBudgetScore(validatedLead, profile)

    // Calculate overall score with weights
    const overallScore = Math.round(
      (fitScore * profile.weights.fit +
       intentScore * profile.weights.intent +
       authorityScore * profile.weights.authority +
       budgetScore * profile.weights.budget) / 100
    )

    return {
      overall: overallScore,
      fit: fitScore,
      intent: intentScore,
      authority: authorityScore,
      budget: budgetScore,
      timestamp: new Date(),
      profileUsed: profileId || 'default',
      confidence: this.calculateConfidence(validatedLead)
    }
  }

  private calculateFitScore(lead: Lead, profile: ScoringProfile): number {
    let score = 0
    const criteria = profile.criteria.fit

    // Industry match
    if (criteria.targetIndustries.includes(lead.company.industry)) {
      score += criteria.industryWeight
    }

    // Company size match
    if (this.isCompanySizeInRange(lead.company.size, criteria.companySizeRange)) {
      score += criteria.companySizeWeight
    }

    // Location match
    if (criteria.targetLocations.some(loc => 
      lead.company.location.country === loc.country &&
      (!loc.region || lead.company.location.region === loc.region)
    )) {
      score += criteria.locationWeight
    }

    // Technology stack match
    const techMatches = lead.company.technologies.filter(tech =>
      criteria.targetTechnologies.includes(tech)
    ).length
    
    if (techMatches > 0) {
      score += Math.min(techMatches * criteria.technologyWeight, criteria.maxTechnologyScore)
    }

    return Math.min(score, 100)
  }

  private calculateIntentScore(lead: Lead, profile: ScoringProfile): number {
    let score = 0
    const criteria = profile.criteria.intent

    // Website behavior signals
    if (lead.behaviorData?.websiteVisits) {
      score += Math.min(
        lead.behaviorData.websiteVisits * criteria.websiteVisitWeight,
        criteria.maxWebsiteScore
      )
    }

    // Content engagement
    if (lead.behaviorData?.contentEngagement?.length) {
      score += Math.min(
        lead.behaviorData.contentEngagement.length * criteria.contentEngagementWeight,
        criteria.maxContentScore
      )
    }

    // Search behavior
    if (lead.behaviorData?.searchKeywords?.some(keyword =>
      criteria.buyingKeywords.includes(keyword.toLowerCase())
    )) {
      score += criteria.searchBehaviorWeight
    }

    // Recent job postings (indicates growth/budget)
    if (lead.company.recentJobPostings?.length) {
      score += Math.min(
        lead.company.recentJobPostings.length * criteria.jobPostingWeight,
        criteria.maxJobPostingScore
      )
    }

    return Math.min(score, 100)
  }

  private calculateAuthorityScore(lead: Lead, profile: ScoringProfile): number {
    let score = 0
    const criteria = profile.criteria.authority

    // Job title authority
    const titleAuthority = criteria.titleAuthority[lead.contact.title.toLowerCase()]
    if (titleAuthority) {
      score += titleAuthority
    }

    // Seniority level
    const seniorityScore = criteria.seniorityScores[lead.contact.seniority]
    if (seniorityScore) {
      score += seniorityScore
    }

    // Department influence
    const deptInfluence = criteria.departmentInfluence[lead.contact.department]
    if (deptInfluence) {
      score += deptInfluence
    }

    // Decision maker indicators
    if (lead.contact.canMakeDecisions) {
      score += criteria.decisionMakerBonus
    }

    return Math.min(score, 100)
  }

  private calculateBudgetScore(lead: Lead, profile: ScoringProfile): number {
    let score = 0
    const criteria = profile.criteria.budget

    // Company revenue
    if (lead.company.revenue) {
      const revenueScore = criteria.revenueScores[lead.company.revenue.range]
      if (revenueScore) {
        score += revenueScore
      }
    }

    // Funding stage
    if (lead.company.fundingStage) {
      const fundingScore = criteria.fundingStageScores[lead.company.fundingStage]
      if (fundingScore) {
        score += fundingScore
      }
    }

    // Technology spend indicators
    const expensiveTechCount = lead.company.technologies.filter(tech =>
      criteria.expensiveTechnologies.includes(tech)
    ).length

    if (expensiveTechCount > 0) {
      score += Math.min(
        expensiveTechCount * criteria.expensiveTechWeight,
        criteria.maxExpensiveTechScore
      )
    }

    return Math.min(score, 100)
  }

  async updateScoringProfile(profileId: string, profile: ScoringProfile): Promise<void> {
    this.customProfiles.set(profileId, profile)
  }

  async getScoringProfile(profileId?: string): Promise<ScoringProfile> {
    return profileId 
      ? this.customProfiles.get(profileId) || this.defaultProfile
      : this.defaultProfile
  }
}
```

### **2. Campaign Management Core (@yuzu/core-campaign-management)**

```json
{
  "name": "@yuzu/core-campaign-management",
  "version": "1.0.0", 
  "description": "Campaign management and orchestration business logic",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    },
    "./sequences": {
      "types": "./dist/sequences/index.d.ts",
      "import": "./dist/sequences/index.mjs",
      "require": "./dist/sequences/index.js"
    },
    "./orchestration": {
      "types": "./dist/orchestration/index.d.ts",
      "import": "./dist/orchestration/index.mjs",
      "require": "./dist/orchestration/index.js"
    }
  },
  "dependencies": {
    "@yuzu/types": "workspace:*",
    "@yuzu/validation": "workspace:*",
    "@yuzu/core-lead-lifecycle": "workspace:*",
    "cron-parser": "^4.9.0",
    "date-fns": "^2.30.0"
  }
}
```

```typescript
// packages/core/campaign-management/src/orchestration/campaign-orchestrator.ts

import { Campaign, CampaignRecipient, SequenceStep } from '../types'
import { LeadProgressionService } from '@yuzu/core-lead-lifecycle'

export class CampaignOrchestrator {
  constructor(
    private leadProgressionService: LeadProgressionService,
    private emailService: EmailService,
    private unipileService: UnipileService
  ) {}

  async executeCampaign(campaign: Campaign): Promise<CampaignExecutionResult> {
    const results: CampaignExecutionResult = {
      campaignId: campaign.id,
      totalRecipients: 0,
      successful: 0,
      failed: 0,
      errors: [],
      executedAt: new Date()
    }

    try {
      // Get campaign recipients
      const recipients = await this.getCampaignRecipients(campaign.id)
      results.totalRecipients = recipients.length

      // Execute based on campaign strategy
      switch (campaign.strategy) {
        case 'parallel':
          await this.executeParallelStrategy(campaign, recipients, results)
          break
        case 'sequential':
          await this.executeSequentialStrategy(campaign, recipients, results)
          break
        case 'conditional':
          await this.executeConditionalStrategy(campaign, recipients, results)
          break
      }

      // Update campaign metrics
      await this.updateCampaignMetrics(campaign.id, results)

    } catch (error) {
      results.errors.push({
        type: 'campaign_execution',
        message: error.message,
        timestamp: new Date()
      })
    }

    return results
  }

  private async executeParallelStrategy(
    campaign: Campaign,
    recipients: CampaignRecipient[],
    results: CampaignExecutionResult
  ): Promise<void> {
    // Execute all channels simultaneously for each recipient
    const promises = recipients.map(async (recipient) => {
      try {
        const channelPromises = []

        // Email channel
        if (campaign.channels.email?.enabled) {
          channelPromises.push(
            this.executeEmailSequence(campaign, recipient)
          )
        }

        // LinkedIn channel via Unipile
        if (campaign.channels.linkedin?.enabled) {
          channelPromises.push(
            this.executeLinkedInSequence(campaign, recipient)
          )
        }

        // WhatsApp channel via Unipile
        if (campaign.channels.whatsapp?.enabled) {
          channelPromises.push(
            this.executeWhatsAppSequence(campaign, recipient)
          )
        }

        await Promise.allSettled(channelPromises)
        results.successful++

      } catch (error) {
        results.failed++
        results.errors.push({
          type: 'recipient_execution',
          recipientId: recipient.id,
          message: error.message,
          timestamp: new Date()
        })
      }
    })

    await Promise.allSettled(promises)
  }

  private async executeSequentialStrategy(
    campaign: Campaign,
    recipients: CampaignRecipient[],
    results: CampaignExecutionResult
  ): Promise<void> {
    // Execute channels one after another with delays
    for (const recipient of recipients) {
      try {
        const enabledChannels = this.getEnabledChannels(campaign)
        
        for (let i = 0; i < enabledChannels.length; i++) {
          const channel = enabledChannels[i]
          
          // Execute channel
          await this.executeChannel(campaign, recipient, channel)
          
          // Wait for delay before next channel (except for last channel)
          if (i < enabledChannels.length - 1) {
            const delay = campaign.channelDelays?.[channel] || 24 // hours
            await this.scheduleNextChannelExecution(
              campaign.id,
              recipient.id,
              enabledChannels[i + 1],
              delay
            )
          }
        }
        
        results.successful++

      } catch (error) {
        results.failed++
        results.errors.push({
          type: 'sequential_execution',
          recipientId: recipient.id,
          message: error.message,
          timestamp: new Date()
        })
      }
    }
  }

  private async executeConditionalStrategy(
    campaign: Campaign,
    recipients: CampaignRecipient[],
    results: CampaignExecutionResult
  ): Promise<void> {
    // Execute channels based on recipient response and engagement
    for (const recipient of recipients) {
      try {
        let currentChannel = this.selectInitialChannel(campaign, recipient)
        let executionComplete = false
        let attempts = 0
        const maxAttempts = 5

        while (!executionComplete && attempts < maxAttempts) {
          // Execute current channel
          const channelResult = await this.executeChannel(
            campaign, 
            recipient, 
            currentChannel
          )

          // Check for response/engagement
          const hasResponse = await this.checkForResponse(
            recipient.id,
            currentChannel,
            24 // wait 24 hours for response
          )

          if (hasResponse) {
            // Response received - mark as complete
            executionComplete = true
            
            // Check if should create lead or trigger AI handover
            if (campaign.progressionRules?.createLeadOnResponse) {
              await this.leadProgressionService.progressContactToLead(
                recipient.contactId,
                {
                  source: 'campaign_response',
                  campaignId: campaign.id,
                  channel: currentChannel
                }
              )
            }

            if (campaign.progressionRules?.aiHandoverOnResponse) {
              await this.triggerAIHandover(campaign, recipient, currentChannel)
            }

          } else {
            // No response - try next channel based on conditions
            const nextChannel = this.selectNextChannel(
              campaign,
              recipient,
              currentChannel,
              channelResult
            )

            if (nextChannel) {
              currentChannel = nextChannel
              attempts++
            } else {
              executionComplete = true // No more channels to try
            }
          }
        }

        results.successful++

      } catch (error) {
        results.failed++
        results.errors.push({
          type: 'conditional_execution',
          recipientId: recipient.id,
          message: error.message,
          timestamp: new Date()
        })
      }
    }
  }

  private async executeEmailSequence(
    campaign: Campaign,
    recipient: CampaignRecipient
  ): Promise<ChannelExecutionResult> {
    const emailConfig = campaign.channels.email!
    const sequence = await this.getEmailSequence(emailConfig.sequenceId)

    return await this.emailService.startSequence({
      sequenceId: sequence.id,
      recipientId: recipient.id,
      contactId: recipient.contactId,
      campaignId: campaign.id,
      personalizationData: recipient.personalizationData
    })
  }

  private async executeLinkedInSequence(
    campaign: Campaign,
    recipient: CampaignRecipient
  ): Promise<ChannelExecutionResult> {
    const linkedinConfig = campaign.channels.linkedin!

    // Send connection request via Unipile
    const connectionResult = await this.unipileService.sendLinkedInConnection({
      recipientLinkedInUrl: recipient.contact.linkedInUrl,
      message: this.personalizeMessage(
        linkedinConfig.connectionMessage,
        recipient
      ),
      accountId: linkedinConfig.senderAccountId
    })

    if (connectionResult.success) {
      // Schedule follow-up messages
      await this.scheduleLinkedInFollowUps(
        campaign,
        recipient,
        linkedinConfig.followUpMessages
      )
    }

    return connectionResult
  }

  private async triggerAIHandover(
    campaign: Campaign,
    recipient: CampaignRecipient,
    channel: string
  ): Promise<void> {
    // Create AI conversation handover
    await this.conversationService.createHandover({
      campaignId: campaign.id,
      recipientId: recipient.id,
      contactId: recipient.contactId,
      trigger: 'campaign_response',
      channel: channel,
      context: {
        campaignName: campaign.name,
        lastMessage: recipient.lastMessage,
        leadScore: recipient.leadScore,
        personalizationData: recipient.personalizationData
      },
      goals: campaign.conversationGoals || ['qualify_lead', 'book_appointment'],
      aiPersonality: campaign.aiPersonality || 'professional'
    })
  }
}
```

### **3. Database Package (@yuzu/database)**

```json
{
  "name": "@yuzu/database",
  "version": "1.0.0",
  "description": "Database schemas, migrations, and ORM configuration",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    },
    "./schemas": {
      "types": "./dist/schemas/index.d.ts",
      "import": "./dist/schemas/index.mjs",
      "require": "./dist/schemas/index.js"
    },
    "./migrations": "./migrations",
    "./seeds": "./seeds"
  },
  "scripts": {
    "build": "tsup",
    "generate": "drizzle-kit generate:pg --config=drizzle.config.ts",
    "migrate": "tsx scripts/migrate.ts",
    "studio": "drizzle-kit studio",
    "seed": "tsx seeds/index.ts"
  },
  "dependencies": {
    "drizzle-orm": "^0.29.0",
    "postgres": "^3.4.0",
    "@yuzu/types": "workspace:*"
  },
  "devDependencies": {
    "drizzle-kit": "^0.20.0",
    "tsx": "^4.0.0"
  }
}
```

```typescript
// packages/database/src/schemas/index.ts

// Export all table schemas
export * from './users'
export * from './companies'
export * from './contacts'
export * from './leads'
export * from './opportunities'
export * from './campaigns'
export * from './email-sequences'
export * from './conversations'
export * from './messages'
export * from './connected-accounts'
export * from './analytics'

// Database instance
export { db } from './db'

// Repository patterns
export * from './repositories'
```

```typescript
// packages/database/src/schemas/leads.ts

import { 
  pgTable, 
  uuid, 
  varchar, 
  text, 
  integer, 
  timestamp, 
  jsonb, 
  boolean, 
  decimal,
  index,
  foreignKey
} from 'drizzle-orm/pg-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import { z } from 'zod'
import { companies } from './companies'
import { contacts } from './contacts'
import { users } from './users'

export const leads = pgTable('leads', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  contactId: uuid('contact_id').notNull().references(() => contacts.id, { onDelete: 'cascade' }),
  companyId: uuid('company_id').references(() => companies.id, { onDelete: 'set null' }),

  // Lead source & attribution
  leadSource: varchar('lead_source', { length: 100 }).notNull(),
  sourceDetails: jsonb('source_details').$type<{
    campaign?: string
    utm_source?: string
    utm_medium?: string
    utm_campaign?: string
    referrer_url?: string
    landing_page?: string
  }>().default({}),
  sourceCampaignId: uuid('source_campaign_id'),

  // Lead qualification & scoring
  qualificationStatus: varchar('qualification_status', { length: 50 })
    .notNull()
    .default('unqualified'),
  qualificationScore: integer('qualification_score').default(0),
  qualificationFramework: varchar('qualification_framework', { length: 20 })
    .default('BANT'),

  // BANT qualification data
  bantData: jsonb('bant_data').$type<{
    budget?: {
      range?: string
      confirmed?: boolean
      notes?: string
    }
    authority?: {
      decision_maker?: boolean
      influencer?: boolean
      can_introduce?: boolean
    }
    need?: {
      pain_points?: string[]
      urgency?: 'low' | 'medium' | 'high'
      current_solution?: string
    }
    timeline?: {
      urgency?: string
      implementation_timeline?: string
      decision_timeline?: string
    }
  }>().default({}),

  // Lead progression
  stage: varchar('stage', { length: 50 }).notNull().default('discovery'),
  status: varchar('status', { length: 50 }).notNull().default('new'),

  // Lead scoring
  fitScore: integer('fit_score').default(0),
  intentScore: integer('intent_score').default(0),
  overallScore: integer('overall_score').default(0),

  // Pain points & needs analysis
  painPoints: jsonb('pain_points').$type<Array<{
    category: string
    description: string
    severity: 'low' | 'medium' | 'high' | 'critical'
    discoveredAt: Date
    confidence: number
  }>>().default([]),

  needsAnalysis: jsonb('needs_analysis').$type<{
    primary_need?: string
    secondary_needs?: string[]
    current_solution?: string
    satisfaction_level?: number
    decision_criteria?: string[]
  }>(),

  // Opportunity potential
  estimatedValue: decimal('estimated_value', { precision: 10, scale: 2 }),
  probability: decimal('probability', { precision: 3, scale: 2 }),
  expectedCloseDate: timestamp('expected_close_date'),

  // Assignment & ownership
  assignedTo: uuid('assigned_to').references(() => users.id),
  assignedAt: timestamp('assigned_at'),
  assignmentMethod: varchar('assignment_method', { length: 50 }).default('manual'),

  // Communication tracking
  lastContactedAt: timestamp('last_contacted_at'),
  lastResponseAt: timestamp('last_response_at'),
  nextFollowUpAt: timestamp('next_follow_up_at'),
  followUpReason: text('follow_up_reason'),

  // Conversion tracking
  convertedToOpportunityAt: timestamp('converted_to_opportunity_at'),
  opportunityId: uuid('opportunity_id'),
  disqualifiedAt: timestamp('disqualified_at'),
  disqualificationReason: text('disqualification_reason'),

  // Lead nurturing
  nurtureSequenceId: uuid('nurture_sequence_id'),
  nurtureStage: varchar('nurture_stage', { length: 100 }),
  optInNurture: boolean('opt_in_nurture').default(true),

  // Metadata
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  // Indexes for performance
  userIdIdx: index('leads_user_id_idx').on(table.userId),
  contactIdIdx: index('leads_contact_id_idx').on(table.contactId),
  companyIdIdx: index('leads_company_id_idx').on(table.companyId),
  qualificationStatusIdx: index('leads_qualification_status_idx').on(table.qualificationStatus),
  stageIdx: index('leads_stage_idx').on(table.stage),
  statusIdx: index('leads_status_idx').on(table.status),
  assignedToIdx: index('leads_assigned_to_idx').on(table.assignedTo),
  overallScoreIdx: index('leads_overall_score_idx').on(table.overallScore),
  leadSourceIdx: index('leads_source_idx').on(table.leadSource),
  expectedCloseDateIdx: index('leads_expected_close_date_idx').on(table.expectedCloseDate),
  createdAtIdx: index('leads_created_at_idx').on(table.createdAt),
}))

// Zod schemas for validation
export const insertLeadSchema = createInsertSchema(leads, {
  qualificationScore: z.number().min(0).max(100),
  fitScore: z.number().min(0).max(100),
  intentScore: z.number().min(0).max(100),
  overallScore: z.number().min(0).max(100),
  probability: z.number().min(0).max(1),
  estimatedValue: z.number().positive().optional(),
})

export const selectLeadSchema = createSelectSchema(leads)

export type Lead = z.infer<typeof selectLeadSchema>
export type InsertLead = z.infer<typeof insertLeadSchema>
```

### **4. UI Component Library (@yuzu/ui)**

```json
{
  "name": "@yuzu/ui",
  "version": "1.0.0",
  "description": "Shared UI component library for Yuzu platform",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    },
    "./styles.css": "./dist/styles.css"
  },
  "scripts": {
    "build": "tsup && tailwindcss -i ./src/styles.css -o ./dist/styles.css --minify",
    "dev": "tsup --watch",
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build"
  },
  "dependencies": {
    "@radix-ui/react-accordion": "^1.1.2",
    "@radix-ui/react-alert-dialog": "^1.0.5",
    "@radix-ui/react-avatar": "^1.0.4",
    "@radix-ui/react-button": "^0.1.6",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-popover": "^1.0.7",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-separator": "^1.0.3",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-toast": "^1.1.5",
    "@tanstack/react-table": "^8.10.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "cmdk": "^0.2.0",
    "lucide-react": "^0.294.0",
    "recharts": "^2.8.0",
    "tailwind-merge": "^2.0.0",
    "vaul": "^0.7.0"
  },
  "devDependencies": {
    "@yuzu/tsconfig": "workspace:*",
    "@storybook/addon-essentials": "^7.5.0",
    "@storybook/addon-interactions": "^7.5.0",
    "@storybook/addon-links": "^7.5.0",
    "@storybook/blocks": "^7.5.0",
    "@storybook/react": "^7.5.0",
    "@storybook/react-vite": "^7.5.0",
    "@storybook/testing-library": "^0.2.2",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.31",
    "storybook": "^7.5.0",
    "tailwindcss": "^3.3.6"
  },
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0"
  }
}
```

```typescript
// packages/ui/src/lead-table/lead-table.tsx

import { useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table'
import { Lead } from '@yuzu/types'
import { Button } from '../button'
import { Input } from '../input'
import { Badge } from '../badge'
import { Avatar, AvatarFallback, AvatarImage } from '../avatar'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../table'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '../dropdown-menu'
import { MoreHorizontal, ArrowUpDown, Search } from 'lucide-react'

interface LeadTableProps {
  leads: Lead[]
  loading?: boolean
  onLeadClick?: (lead: Lead) => void
  onLeadUpdate?: (leadId: string, updates: Partial<Lead>) => void
}

export function LeadTable({ 
  leads, 
  loading = false, 
  onLeadClick,
  onLeadUpdate 
}: LeadTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const columns: ColumnDef<Lead>[] = [
    {
      accessorKey: 'contact.firstName',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-8 p-0 hover:bg-transparent"
        >
          Contact
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const lead = row.original
        const fullName = `${lead.contact.firstName} ${lead.contact.lastName}`
        const initials = `${lead.contact.firstName?.[0] || ''}${lead.contact.lastName?.[0] || ''}`
        
        return (
          <div className="flex items-center space-x-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={lead.contact.profilePicture} />
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">{fullName}</div>
              <div className="text-sm text-muted-foreground">
                {lead.contact.title}
              </div>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'company.name',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-8 p-0 hover:bg-transparent"
        >
          Company
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const lead = row.original
        return (
          <div>
            <div className="font-medium">{lead.company.name}</div>
            <div className="text-sm text-muted-foreground">
              {lead.company.industry}
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'overallScore',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-8 p-0 hover:bg-transparent"
        >
          Score
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const score = row.getValue('overallScore') as number
        const getScoreColor = (score: number) => {
          if (score >= 80) return 'bg-green-100 text-green-800'
          if (score >= 60) return 'bg-yellow-100 text-yellow-800'
          if (score >= 40) return 'bg-orange-100 text-orange-800'
          return 'bg-red-100 text-red-800'
        }
        
        return (
          <Badge className={getScoreColor(score)}>
            {score}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as string
        const getStatusColor = (status: string) => {
          switch (status) {
            case 'new': return 'bg-blue-100 text-blue-800'
            case 'contacted': return 'bg-yellow-100 text-yellow-800'
            case 'qualified': return 'bg-green-100 text-green-800'
            case 'unqualified': return 'bg-red-100 text-red-800'
            default: return 'bg-gray-100 text-gray-800'
          }
        }
        
        return (
          <Badge className={getStatusColor(status)}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'leadSource',
      header: 'Source',
      cell: ({ row }) => {
        const source = row.getValue('leadSource') as string
        return (
          <div className="text-sm text-muted-foreground">
            {source.replace('_', ' ')}
          </div>
        )
      },
    },
    {
      accessorKey: 'createdAt',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-8 p-0 hover:bg-transparent"
        >
          Created
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const date = new Date(row.getValue('createdAt'))
        return (
          <div className="text-sm text-muted-foreground">
            {date.toLocaleDateString()}
          </div>
        )
      },
    },
    {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => {
        const lead = row.original
        
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                onClick={() => onLeadClick?.(lead)}
              >
                View details
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onLeadUpdate?.(lead.id, { status: 'contacted' })}
              >
                Mark as contacted
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onLeadUpdate?.(lead.id, { status: 'qualified' })}
              >
                Mark as qualified
              </DropdownMenuItem>
              <DropdownMenuItem className="text-red-600">
                Delete lead
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const table = useReactTable({
    data: leads,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
  })

  if (loading) {
    return <LeadTableSkeleton />
  }

  return (
    <div className="space-y-4">
      {/* Search and filters */}
      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search leads..."
            value={globalFilter ?? ''}
            onChange={(event) => setGlobalFilter(String(event.target.value))}
            className="pl-8"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => onLeadClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No leads found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{' '}
          {table.getFilteredRowModel().rows.length} lead(s) selected.
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

function LeadTableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-10 w-64 bg-muted rounded animate-pulse" />
      <div className="rounded-md border">
        <div className="p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center space-x-4 py-3">
              <div className="h-8 w-8 bg-muted rounded-full animate-pulse" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-1/4 bg-muted rounded animate-pulse" />
                <div className="h-3 w-1/6 bg-muted rounded animate-pulse" />
              </div>
              <div className="h-6 w-16 bg-muted rounded animate-pulse" />
              <div className="h-6 w-20 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
```

---

## 🔌 External Integrations

### **Unipile Integration (@yuzu/integrations-unipile)**

```json
{
  "name": "@yuzu/integrations-unipile",
  "version": "1.0.0",
  "description": "Unipile API integration for multi-channel messaging",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "dependencies": {
    "@yuzu/types": "workspace:*",
    "@yuzu/utils": "workspace:*",
    "axios": "^1.5.0",
    "qs": "^6.11.2"
  }
}
```

```typescript
// integrations/unipile/src/unipile-client.ts

export class UnipileClient {
  constructor(
    private apiKey: string,
    private baseUrl: string = 'https://api.unipile.com/v1'
  ) {}

  // Account management
  async connectAccount(params: ConnectAccountParams): Promise<ConnectedAccount> {
    return this.request('POST', '/accounts/connect', params)
  }

  async getAccounts(): Promise<ConnectedAccount[]> {
    return this.request('GET', '/accounts')
  }

  // Multi-channel messaging
  async sendMessage(params: SendMessageParams): Promise<MessageResult> {
    const { accountId, channel, recipient, content, mediaUrls } = params

    const payload = {
      account_id: accountId,
      [this.getRecipientField(channel)]: recipient,
      text: content,
      media_urls: mediaUrls
    }

    return this.request('POST', `/messaging/${channel}/send`, payload)
  }

  // WhatsApp specific
  async sendWhatsAppMessage(params: WhatsAppMessageParams): Promise<MessageResult> {
    return this.request('POST', '/messaging/whatsapp/send', {
      account_id: params.accountId,
      phone_number: params.phoneNumber,
      text: params.text,
      media_urls: params.mediaUrls,
      template_name: params.templateName,
      template_variables: params.templateVariables
    })
  }

  // LinkedIn specific
  async sendLinkedInConnection(params: LinkedInConnectionParams): Promise<ConnectionResult> {
    return this.request('POST', '/messaging/linkedin/connect', {
      account_id: params.accountId,
      profile_url: params.profileUrl,
      message: params.message
    })
  }

  async sendLinkedInMessage(params: LinkedInMessageParams): Promise<MessageResult> {
    return this.request('POST', '/messaging/linkedin/send', {
      account_id: params.accountId,
      profile_url: params.profileUrl,
      text: params.text
    })
  }

  // Instagram specific
  async sendInstagramMessage(params: InstagramMessageParams): Promise<MessageResult> {
    return this.request('POST', '/messaging/instagram/send', {
      account_id: params.accountId,
      username: params.username,
      text: params.text,
      media_urls: params.mediaUrls
    })
  }

  // Email via connected accounts
  async sendEmail(params: EmailParams): Promise<MessageResult> {
    return this.request('POST', '/messaging/email/send', {
      account_id: params.accountId,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
      attachments: params.attachments
    })
  }

  // Webhook management
  async createWebhook(params: CreateWebhookParams): Promise<Webhook> {
    return this.request('POST', '/webhooks', params)
  }

  async getMessages(accountId: string, cursor?: string): Promise<MessagesResponse> {
    const params = cursor ? { cursor } : {}
    return this.request('GET', `/messaging/${accountId}/messages`, params)
  }

  private async request<T>(
    method: string, 
    endpoint: string, 
    data?: any
  ): Promise<T> {
    try {
      const response = await axios({
        method,
        url: `${this.baseUrl}${endpoint}`,
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        data,
        timeout: 30000
      })

      return response.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new UnipileError(
          error.response?.data?.message || error.message,
          error.response?.status || 500,
          error.response?.data
        )
      }
      throw error
    }
  }

  private getRecipientField(channel: string): string {
    switch (channel) {
      case 'whatsapp': return 'phone_number'
      case 'linkedin': return 'profile_url' 
      case 'instagram': return 'username'
      case 'email': return 'to'
      default: throw new Error(`Unsupported channel: ${channel}`)
    }
  }
}

export class UnipileError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public details?: any
  ) {
    super(message)
    this.name = 'UnipileError'
  }
}
```

---

## ⚙️ Services & Workers

### **API Gateway Service (@yuzu/services-api-gateway)**

```json
{
  "name": "@yuzu/services-api-gateway",
  "version": "1.0.0",
  "description": "Main API gateway for Yuzu platform",
  "main": "./dist/index.js",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsup",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "@

Similar code found with 5 license types