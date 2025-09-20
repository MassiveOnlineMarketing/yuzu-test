# Progression Rules & Business Logic

**BANT qualification & automatische progressie regels**

---

## 🎯 Overview

Dit document beschrijft de business logic voor automatische progressie van contacts naar leads naar opportunities. Het systeem gebruikt intelligente regels gebaseerd op conversation analysis en BANT (Budget, Authority, Need, Timeline) qualification.

---

## 🔄 Progressie Flow

```mermaid
stateDiagram-v2
    [*] --> Contact
    Contact --> Lead : Qualification Rules
    Lead --> Opportunity : BANT Complete
    Lead --> Nurture : Not Ready
    Nurture --> Lead : Re-engagement
    Opportunity --> ClosedWon : Deal Won
    Opportunity --> ClosedLost : Deal Lost

    state Contact {
        [*] --> New
        New --> Engaged : AI Conversation
    }

    state Lead {
        [*] --> Discovery
        Discovery --> Enrichment
        Enrichment --> Qualification
        Qualification --> Qualified
        Qualified --> Opportunity_Ready
    }

    state Opportunity {
        [*] --> Discovery_Opp
        Discovery_Opp --> Proposal
        Proposal --> Negotiation
        Negotiation --> Contract_Review
        Contract_Review --> Closed
    }
```

---

## 1️⃣ Contact → Lead Progressie Rules

Een **Contact** wordt automatisch een **Lead** wanneer voldoende qualification criteria zijn voldaan.

### Qualification Criteria

```typescript
export class ProgressionRules {
  static contactToLeadRules(analysis: ConversationAnalysis): {
    score: number;
    reasons: string[];
    shouldProgress: boolean;
  } {
    const criteria = {
      hasBusinessInterest: analysis.intent === 'qualification' ||
                          analysis.intent === 'pricing_inquiry' ||
                          analysis.intent === 'demo_request',
      hasPainPoints: analysis.painPoints.length > 0,
      hasEngagement: analysis.conversationLength >= 3,
      hasBusinessContext: !!analysis.leadData.company,
      isQualified: analysis.confidence >= 70
    };

    const reasons = [];
    let score = 0;

    // Business Interest Scoring (25 points)
    if (criteria.hasBusinessInterest) {
      score += 25;
      reasons.push(`Business interest detected: ${analysis.intent}`);
    }

    // Pain Points Scoring (20-30 points)
    if (criteria.hasPainPoints) {
      score += 20;
      const highSeverity = analysis.painPoints.filter(p =>
        p.severity === 'high' || p.severity === 'critical'
      ).length;
      if (highSeverity > 0) {
        score += 10;
        reasons.push(`${highSeverity} high-severity pain points identified`);
      }
    }

    // Engagement Scoring (15 points)
    if (criteria.hasEngagement) {
      score += 15;
      reasons.push(`Sustained engagement (${analysis.conversationLength} messages)`);
    }

    // Business Context Scoring (20 points)
    if (criteria.hasBusinessContext) {
      score += 20;
      reasons.push(`Business context provided: ${analysis.leadData.company}`);
    }

    // Confidence Scoring (20 points)
    if (criteria.isQualified) {
      score += 20;
      reasons.push(`High confidence analysis (${analysis.confidence}%)`);
    }

    return {
      score,
      reasons,
      shouldProgress: score >= 60 // Require 60+ points to progress
    };
  }
}
```

### Scoring Breakdown

| Criteria | Points | Description |
|----------|--------|-------------|
| **Business Interest** | 25 | Intent shows sales interest (qualification, pricing, demo) |
| **Pain Points** | 20-30 | Has identified problems (extra points for high severity) |
| **Engagement** | 15 | Sustained conversation (3+ messages) |
| **Business Context** | 20 | Company information provided |
| **AI Confidence** | 20 | Analysis confidence ≥70% |
| **Threshold** | 60 | Minimum points needed to progress |

### Intent Priority Mapping

```typescript
const IntentScores = {
  'closing': 35,           // Highest - ready to buy
  'demo_request': 30,      // High - wants to see product
  'pricing_inquiry': 25,   // High - budget discussions
  'qualification': 20,     // Medium - needs assessment
  'discovery': 15,         // Medium - exploring options
  'general_inquiry': 10    // Low - just asking questions
};
```

---

## 2️⃣ Lead → Opportunity Progressie Rules (BANT)

Een **Lead** wordt automatisch een **Opportunity** wanneer alle BANT criteria zijn voldaan.

### BANT Qualification

```typescript
static leadToOpportunityRules(analysis: ConversationAnalysis): {
  bantScore: number;
  reasons: string[];
  shouldProgress: boolean;
} {
  const bant = {
    budget: !!analysis.leadData.budget,
    authority: !!analysis.leadData.decisionMaker,
    need: analysis.painPoints.length >= 2,
    timeline: !!analysis.leadData.timeline
  };

  const reasons = [];
  let bantScore = 0;

  // Budget (25 points)
  if (bant.budget) {
    bantScore += 25;
    reasons.push(`Budget identified: ${analysis.leadData.budget}`);
  }

  // Authority (25 points)
  if (bant.authority) {
    bantScore += 25;
    reasons.push('Decision maker confirmed');
  }

  // Need (25-40 points)
  if (bant.need) {
    bantScore += 25;
    const criticalPainPoints = analysis.painPoints.filter(p =>
      p.severity === 'critical'
    ).length;
    if (criticalPainPoints > 0) {
      bantScore += 15;
      reasons.push(`Strong need: ${criticalPainPoints} critical pain points`);
    }
  }

  // Timeline (25 points)
  if (bant.timeline) {
    bantScore += 25;
    reasons.push(`Timeline defined: ${analysis.leadData.timeline}`);
  }

  // Buying Intent Bonus (10 points)
  if (analysis.intent === 'closing' || analysis.intent === 'pricing_inquiry') {
    bantScore += 10;
    reasons.push(`Buying intent: ${analysis.intent}`);
  }

  return {
    bantScore,
    reasons,
    shouldProgress: bantScore >= 75 // Need strong BANT score (3/4 + extras)
  };
}
```

### BANT Scoring Breakdown

| BANT Criteria | Points | Requirements |
|---------------|--------|-------------|
| **Budget** | 25 | Budget range or amount mentioned |
| **Authority** | 25 | Decision maker role confirmed |
| **Need** | 25-40 | 2+ pain points (extra for critical severity) |
| **Timeline** | 25 | Purchase timeline mentioned |
| **Buying Intent** | 10 | Bonus for closing/pricing intent |
| **Threshold** | 75 | Minimum BANT score to create opportunity |

### BANT Examples

#### ✅ **Qualified Opportunity**
```typescript
const qualifiedAnalysis = {
  leadData: {
    budget: "€50,000 annually",      // ✅ Budget: 25 points
    decisionMaker: true,             // ✅ Authority: 25 points
    timeline: "Within 3 months"      // ✅ Timeline: 25 points
  },
  painPoints: [
    { severity: 'critical' },       // ✅ Need: 25 + 15 = 40 points
    { severity: 'high' }
  ],
  intent: 'pricing_inquiry'          // ✅ Buying Intent: 10 points
};
// Total: 125 points ≥ 75 threshold → CREATE OPPORTUNITY
```

#### ❌ **Not Ready for Opportunity**
```typescript
const notReadyAnalysis = {
  leadData: {
    budget: undefined,               // ❌ No Budget: 0 points
    decisionMaker: false,            // ❌ No Authority: 0 points
    timeline: "Maybe next year"      // ✅ Timeline: 25 points
  },
  painPoints: [
    { severity: 'medium' }           // ✅ Need: 25 points
  ],
  intent: 'general_inquiry'          // ❌ Low Intent: 0 bonus
};
// Total: 50 points < 75 threshold → STAY AS LEAD
```

---

## 3️⃣ Lead Scoring Algorithm

### Base Scoring Logic

```typescript
static calculateLeadScore(analysis: ConversationAnalysis, scoringProfile?: ScoringProfile): number {
  let score = 50; // Base score

  // Intent scoring (5-35 points)
  const intentScores = {
    'qualification': 20,
    'pricing_inquiry': 25,
    'demo_request': 30,
    'closing': 35,
    'discovery': 15,
    'general_inquiry': 10
  };
  score += intentScores[analysis.intent] || 5;

  // Pain point scoring (variable)
  analysis.painPoints.forEach(painPoint => {
    const severityScores = {
      'low': 2,
      'medium': 5,
      'high': 10,
      'critical': 15
    };
    score += severityScores[painPoint.severity] || 1;
  });

  // Business context scoring (50 points total)
  if (analysis.leadData.company) score += 10;
  if (analysis.leadData.budget) score += 15;
  if (analysis.leadData.timeline) score += 10;
  if (analysis.leadData.decisionMaker) score += 15;

  // Company enrichment scoring (configurable)
  if (analysis.companyEnrichment) {
    score += calculateEnrichmentScore(analysis.companyEnrichment, scoringProfile);
  }

  // Engagement scoring (15 points)
  if (analysis.conversationLength >= 5) score += 10;
  if (analysis.conversationLength >= 10) score += 5;

  // Confidence adjustment (-6 to +6 points)
  const confidenceAdjustment = (analysis.confidence - 70) * 0.2;
  score += confidenceAdjustment;

  return Math.min(Math.max(score, 0), 100); // Clamp between 0-100
}
```

### Company Enrichment Scoring

```typescript
function calculateEnrichmentScore(
  company: CompanyEnrichment,
  scoringProfile?: ScoringProfile
): number {
  let enrichmentScore = 0;

  // Company size scoring (configurable based on business model)
  const sizeScores = scoringProfile?.customWeights?.companySize || {
    'startup': 5,
    'small': 8,
    'medium': 12,
    'large': 18,
    'enterprise': 25
  };
  enrichmentScore += sizeScores[company.employeeRange] || 0;

  // Intent signals scoring (recent signals matter more)
  const recentIntentSignals = company.intentSignals?.filter(signal =>
    new Date(signal.detectedAt).getTime() > Date.now() - (30 * 24 * 60 * 60 * 1000)
  ) || [];

  const intentSignalsWeight = scoringProfile?.customWeights?.intentSignals || 5;
  enrichmentScore += Math.min(recentIntentSignals.length * intentSignalsWeight, 20);

  // Funding stage scoring (configurable based on target market)
  if (company.fundingInfo?.stage) {
    const fundingScores = scoringProfile?.customWeights?.fundingStage || {
      'seed': 3,
      'series-a': 6,
      'series-b': 10,
      'series-c': 15,
      'ipo': 20
    };
    enrichmentScore += fundingScores[company.fundingInfo.stage] || 0;
  }

  // Technology stack relevance (3 points per relevant tech, max 12)
  const relevantTechnologies = company.technologies?.filter(tech =>
    ['CRM', 'Sales', 'Marketing', 'Analytics'].includes(tech.category)
  ) || [];
  enrichmentScore += Math.min(relevantTechnologies.length * 3, 12);

  return enrichmentScore;
}
```

---

## 4️⃣ Advanced Progression Rules

### Time-Based Rules

```typescript
interface TimeBasedRules {
  // Auto-qualification windows
  fastTrackWindow: number;    // Minutes for high-intent leads
  standardWindow: number;     // Minutes for normal qualification

  // Re-engagement rules
  coldLeadThreshold: number;  // Days before lead goes cold
  reEngagementTrigger: number; // Days before re-engagement

  // Opportunity decay
  opportunityStaleThreshold: number; // Days before opportunity review
}

const DEFAULT_TIME_RULES: TimeBasedRules = {
  fastTrackWindow: 15,        // High-intent leads qualified within 15 minutes
  standardWindow: 120,        // Standard leads qualified within 2 hours
  coldLeadThreshold: 14,      // Leads go cold after 2 weeks
  reEngagementTrigger: 30,    // Re-engage after 30 days
  opportunityStaleThreshold: 45 // Review opportunities after 45 days
};
```

### Engagement-Based Rules

```typescript
function calculateEngagementScore(analysis: ConversationAnalysis): number {
  let engagementScore = 0;

  // Message depth scoring
  const messageDepthScore = Math.min(analysis.conversationLength * 2, 20);
  engagementScore += messageDepthScore;

  // Response time scoring (faster responses = higher engagement)
  if (analysis.averageResponseTime) {
    if (analysis.averageResponseTime <= 60) engagementScore += 10;      // < 1 hour
    else if (analysis.averageResponseTime <= 240) engagementScore += 5; // < 4 hours
    // No bonus for slower responses
  }

  // Question engagement scoring
  const questionsAsked = analysis.conversationContext?.questionsAsked?.length || 0;
  engagementScore += Math.min(questionsAsked * 3, 15);

  // Information sharing scoring
  const informationShared = analysis.conversationContext?.informationProvided?.length || 0;
  engagementScore += Math.min(informationShared * 2, 10);

  return Math.min(engagementScore, 50); // Cap at 50 points
}
```

### Industry-Specific Rules

```typescript
interface IndustryRules {
  industryName: string;
  requiredComplianceSignals: string[];
  minimumCompanySize: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  budgetThresholds: {
    minimum: number;
    typical: number;
    enterprise: number;
  };
  salesCycleMultiplier: number;
}

const HEALTHCARE_RULES: IndustryRules = {
  industryName: 'healthcare',
  requiredComplianceSignals: ['HIPAA', 'GDPR', 'compliance'],
  minimumCompanySize: 'small',
  budgetThresholds: {
    minimum: 25000,
    typical: 100000,
    enterprise: 500000
  },
  salesCycleMultiplier: 2.5 // Healthcare sales take 2.5x longer
};

const FINTECH_RULES: IndustryRules = {
  industryName: 'fintech',
  requiredComplianceSignals: ['SOC2', 'PCI', 'security'],
  minimumCompanySize: 'startup',
  budgetThresholds: {
    minimum: 10000,
    typical: 50000,
    enterprise: 250000
  },
  salesCycleMultiplier: 1.8 // FinTech has moderately long cycles
};
```

---

## 5️⃣ Opportunity Value Estimation

### Value Calculation Algorithm

```typescript
function estimateOpportunityValue(
  analysis: ConversationAnalysis,
  scoringProfile?: ScoringProfile
): number {
  let baseValue = 10000; // Default base value

  // Budget-based estimation (most accurate)
  if (analysis.leadData.budget) {
    const budgetMatch = analysis.leadData.budget.match(/[\d,]+/);
    if (budgetMatch) {
      baseValue = parseInt(budgetMatch[0].replace(/,/g, ''));
    }
  }

  // Company size multiplier (configurable based on business model)
  let sizeMultiplier = 1.0;
  if (analysis.companyEnrichment?.employeeRange) {
    const profileBasedMultipliers = getCompanySizeMultipliers(scoringProfile);
    sizeMultiplier = profileBasedMultipliers[analysis.companyEnrichment.employeeRange] || 1.0;
  }
  baseValue *= sizeMultiplier;

  // Revenue-based adjustment
  if (analysis.companyEnrichment?.annualRevenue) {
    const revenue = analysis.companyEnrichment.annualRevenue;
    if (revenue > 100000000) baseValue *= 2.5;      // >$100M
    else if (revenue > 10000000) baseValue *= 1.8;  // >$10M
    else if (revenue > 1000000) baseValue *= 1.3;   // >$1M
  }

  // Funding stage multiplier
  if (analysis.companyEnrichment?.fundingInfo?.stage) {
    const fundingMultipliers = getFundingStageMultipliers(scoringProfile);
    const fundingMultiplier = fundingMultipliers[analysis.companyEnrichment.fundingInfo.stage] || 1.0;
    baseValue *= fundingMultiplier;
  }

  // Intent signals boost
  if (analysis.companyEnrichment?.intentSignals) {
    const recentSignals = analysis.companyEnrichment.intentSignals.filter(signal =>
      new Date(signal.detectedAt).getTime() > Date.now() - (30 * 24 * 60 * 60 * 1000)
    );

    const highConfidenceSignals = recentSignals.filter(signal => signal.confidence > 80);
    const intentSignalWeight = scoringProfile?.customWeights?.intentSignals || 0.15;
    baseValue *= (1 + (highConfidenceSignals.length * intentSignalWeight));
  }

  // Pain point severity multiplier
  const criticalPainPoints = analysis.painPoints.filter(p => p.severity === 'critical').length;
  const highPainPoints = analysis.painPoints.filter(p => p.severity === 'high').length;
  const painMultiplier = 1 + (criticalPainPoints * 0.3) + (highPainPoints * 0.2);
  baseValue *= painMultiplier;

  return Math.round(baseValue);
}
```

### Company Size Multipliers by Business Model

```typescript
function getCompanySizeMultipliers(scoringProfile?: ScoringProfile): Record<string, number> {
  if (scoringProfile?.companySizePreference === 'startup') {
    return {
      'startup': 2.0,    // Startup-focused: higher value for startups
      'small': 1.5,
      'medium': 1.0,
      'large': 0.7,
      'enterprise': 0.5  // Lower value for enterprise
    };
  } else if (scoringProfile?.companySizePreference === 'enterprise') {
    return {
      'startup': 0.3,    // Enterprise-focused: lower value for startups
      'small': 0.6,
      'medium': 1.0,
      'large': 2.0,
      'enterprise': 4.0  // Higher value for enterprise
    };
  } else {
    return {
      'startup': 0.5,    // Default mixed approach
      'small': 0.7,
      'medium': 1.0,
      'large': 1.5,
      'enterprise': 2.5
    };
  }
}
```

---

## 6️⃣ Progressive Disclosure Rules

### Information Gathering Strategy

```typescript
interface ProgressiveDisclosureStrategy {
  phase: 'discovery' | 'qualification' | 'closing';
  requiredInfo: string[];
  optionalInfo: string[];
  nextPhaseRequirements: string[];
}

const SPIN_PROGRESSION: ProgressiveDisclosureStrategy[] = [
  {
    phase: 'discovery',
    requiredInfo: ['company', 'role', 'department'],
    optionalInfo: ['team_size', 'current_solution'],
    nextPhaseRequirements: ['pain_point_identified']
  },
  {
    phase: 'qualification',
    requiredInfo: ['pain_points', 'current_impact', 'desired_outcome'],
    optionalInfo: ['budget_range', 'timeline', 'decision_process'],
    nextPhaseRequirements: ['bant_criteria_met']
  },
  {
    phase: 'closing',
    requiredInfo: ['budget', 'timeline', 'decision_maker', 'approval_process'],
    optionalInfo: ['implementation_requirements', 'success_metrics'],
    nextPhaseRequirements: ['proposal_request']
  }
];
```

---

## 7️⃣ Exception Handling Rules

### Override Conditions

```typescript
interface ExceptionRules {
  // Force progression despite low scores
  forceProgression: {
    condition: string;
    reason: string;
    requiredApproval?: string;
  }[];

  // Block progression despite high scores
  blockProgression: {
    condition: string;
    reason: string;
    overrideLevel?: 'manager' | 'director' | 'vp';
  }[];
}

const DEFAULT_EXCEPTIONS: ExceptionRules = {
  forceProgression: [
    {
      condition: 'enterprise_account_flag',
      reason: 'Strategic enterprise account',
      requiredApproval: 'sales_director'
    },
    {
      condition: 'referral_from_existing_customer',
      reason: 'High-quality referral source'
    }
  ],

  blockProgression: [
    {
      condition: 'competitor_employee',
      reason: 'Potential competitor intelligence gathering',
      overrideLevel: 'director'
    },
    {
      condition: 'unqualified_industry',
      reason: 'Outside target market focus',
      overrideLevel: 'manager'
    }
  ]
};
```

---

## 📊 Rule Performance Metrics

### Tracking Progression Accuracy

```typescript
interface ProgressionMetrics {
  // Rule performance
  contactToLeadAccuracy: number;      // % of progressed leads that convert
  leadToOpportunityAccuracy: number;  // % of progressed opportunities that close
  falsePositiveRate: number;          // % of bad progressions
  falseNegativeRate: number;          // % of missed opportunities

  // Business impact
  averageTimeToProgression: number;   // Hours from contact to lead
  conversionVelocity: number;         // Days from lead to opportunity
  opportunityValue: number;           // Average deal size

  // Rule calibration
  scoreDistribution: Record<number, number>; // Score ranges and frequencies
  thresholdOptimization: {
    currentThreshold: number;
    recommendedThreshold: number;
    confidenceInterval: number;
  };
}
```

---

## 🚀 Next Steps

1. **Scoring Profiles** - Review [Configurable Scoring Profiles](04-scoring-profiles.md)
2. **AI Integration** - Study [AI Agent Integration](05-ai-agent-integration.md)
3. **Examples** - Check [Practical Examples](07-examples.md)

---

**Continue to:** [Scoring Profiles →](04-scoring-profiles.md)