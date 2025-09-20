# Configurable Scoring Profiles

**Aangepaste lead scoring voor verschillende business models**

---

## 🎯 Het Probleem

One-size-fits-all scoring werkt niet voor alle business models. Een startup accelerator wil **andere scores** dan een enterprise software company. Een healthcare product heeft **andere priorities** dan een developer tool.

**Voorbeeld:**
- **Enterprise Software**: Zoekt grote bedrijven met hoge budgets
- **Startup Tools**: Richt zich op snelgroeiende early-stage companies
- **Healthcare**: Focust op compliance en regulated industries
- **Developer Tools**: Targeting tech companies met moderne stacks

---

## 🏗️ De Oplossing: Configurable Scoring Profiles

**Configurable Scoring Profiles** die aangepast kunnen worden per business model en doelmarkt.

```mermaid
graph TB
    A[Same Lead Data] --> B[Enterprise Profile]
    A --> C[Startup Profile]
    A --> D[Healthcare Profile]
    A --> E[DevTools Profile]

    B --> F[Score: 67<br/>Priority: Medium]
    C --> G[Score: 95<br/>Priority: High]
    D --> H[Score: 45<br/>Priority: Low]
    E --> I[Score: 89<br/>Priority: High]
```

---

## 📋 ScoringProfile Interface

```typescript
interface ScoringProfile {
  name: string;
  companySizePreference: 'startup' | 'enterprise' | 'mixed';
  fundingStagePreference: 'early' | 'late' | 'mixed';

  // Geographic preferences
  geographicPreference?: {
    preferredRegions: string[];           // ['US', 'EU', 'APAC']
    regionWeights: Record<string, number>; // Different scores per region
    timezoneStrategy: 'local_only' | 'global' | 'follow_sun';
  };

  // Industry & vertical focus
  industryPreference?: {
    targetIndustries: string[];           // ['fintech', 'healthcare', 'saas']
    industryWeights: Record<string, number>;
    avoidIndustries: string[];           // Industries to score lower
  };

  // Technology stack preferences
  technologyPreference?: {
    preferredTechStacks: string[];       // ['react', 'aws', 'kubernetes']
    competitorTech: string[];            // Lower score if using competitor
    integrationRequirements: string[];   // Must-have integrations
    techStackWeight: number;             // How much tech stack matters
  };

  // Budget & pricing model preferences
  budgetPreference?: {
    minimumBudget: number;               // Below this = lower score
    optimalBudgetRange: [number, number]; // Sweet spot range
    budgetCycleAlignment: 'q1' | 'q2' | 'q3' | 'q4' | 'rolling';
    priceModel: 'subscription' | 'one_time' | 'usage_based' | 'enterprise';
  };

  // Sales process preferences
  salesProcessPreference?: {
    preferredSalesVelocity: 'fast' | 'medium' | 'enterprise_slow';
    decisionMakerLevel: 'ic' | 'manager' | 'director' | 'vp' | 'c_level';
    teamSizePreference: [number, number]; // Min/max team size
    evaluationComplexity: 'simple' | 'moderate' | 'complex';
  };

  // Channel & source preferences
  channelPreference?: {
    preferredChannels: string[];         // ['website', 'linkedin', 'email']
    channelWeights: Record<string, number>;
    sourceQuality: Record<string, number>; // Weight different lead sources
  };

  // Timing & urgency preferences
  timingPreference?: {
    urgencyWeight: number;               // How much urgency matters
    timelineAlignment: 'immediate' | 'quarterly' | 'annual';
    seasonalFactors: Record<string, number>; // Q4 buying vs Q1 budget planning
  };

  // Competitive landscape preferences
  competitivePreference?: {
    competitorTolerance: 'avoid' | 'convert' | 'neutral';
    switchingCostTolerance: 'low' | 'medium' | 'high';
    loyaltyFactors: string[];            // What makes customers sticky
  };

  // Custom scoring weights
  customWeights: {
    companySize: Record<string, number>;
    fundingStage: Record<string, number>;
    intentSignals: number;
    painPointSeverity: Record<string, number>;
    engagementLevel: number;
    geographicMatch: number;
    industryMatch: number;
    technologyMatch: number;
    budgetFit: number;
    timelineUrgency: number;
    channelQuality: number;
    competitorRisk: number;
  };

  // Advanced scoring rules
  scoringRules?: {
    disqualifiers: string[];             // Auto-reject conditions
    boostConditions: string[];           // Auto-boost conditions
    customFormulas: Record<string, string>; // Custom scoring logic
  };
}
```

---

## 🏢 Pre-Built Profiles

### 1. Enterprise-Focused Profile (Default)

```typescript
const ENTERPRISE_FOCUSED_PROFILE: ScoringProfile = {
  name: 'enterprise_focused',
  companySizePreference: 'enterprise',
  fundingStagePreference: 'late',

  industryPreference: {
    targetIndustries: ['enterprise', 'financial', 'healthcare', 'manufacturing'],
    industryWeights: {
      'enterprise': 25,
      'financial': 22,
      'healthcare': 20,
      'manufacturing': 18,
      'other': 10
    },
    avoidIndustries: ['consumer', 'gaming']
  },

  budgetPreference: {
    minimumBudget: 50000,
    optimalBudgetRange: [100000, 1000000],
    budgetCycleAlignment: 'q1',
    priceModel: 'enterprise'
  },

  salesProcessPreference: {
    preferredSalesVelocity: 'enterprise_slow',
    decisionMakerLevel: 'vp',
    teamSizePreference: [500, 10000],
    evaluationComplexity: 'complex'
  },

  customWeights: {
    companySize: {
      'startup': 5,        // Lowest priority
      'small': 8,
      'medium': 12,
      'large': 18,
      'enterprise': 25     // Highest priority
    },
    fundingStage: {
      'seed': 3,
      'series-a': 6,
      'series-b': 10,
      'series-c': 15,
      'ipo': 20           // Highest priority for mature companies
    },
    intentSignals: 5,
    painPointSeverity: {
      'efficiency': 15,
      'compliance': 25,   // Enterprise cares about compliance
      'security': 25,     // Security is critical
      'cost': 20
    },
    geographicMatch: 10,
    industryMatch: 20,
    technologyMatch: 15,
    budgetFit: 25,      // Budget fit very important
    timelineUrgency: 10,
    channelQuality: 15,
    competitorRisk: 15,
    engagementLevel: 10
  }
};
```

### 2. Startup-Focused Profile

```typescript
const STARTUP_FOCUSED_PROFILE: ScoringProfile = {
  name: 'startup_focused',
  companySizePreference: 'startup',
  fundingStagePreference: 'early',

  geographicPreference: {
    preferredRegions: ['US', 'EU', 'UK'],
    regionWeights: {
      'US': 25,           // Strong startup ecosystem
      'EU': 20,
      'UK': 18,
      'Other': 10
    },
    timezoneStrategy: 'global'
  },

  industryPreference: {
    targetIndustries: ['saas', 'fintech', 'health_tech', 'edtech', 'marketplace'],
    industryWeights: {
      'saas': 25,
      'fintech': 22,
      'health_tech': 20,
      'edtech': 18,
      'marketplace': 16,
      'other': 8
    },
    avoidIndustries: ['hardware', 'manufacturing', 'government']
  },

  budgetPreference: {
    minimumBudget: 5000,
    optimalBudgetRange: [10000, 100000],
    budgetCycleAlignment: 'rolling',
    priceModel: 'subscription'
  },

  salesProcessPreference: {
    preferredSalesVelocity: 'fast',
    decisionMakerLevel: 'manager',
    teamSizePreference: [5, 100],
    evaluationComplexity: 'simple'
  },

  customWeights: {
    companySize: {
      'startup': 25,       // Highest priority - inverse of enterprise
      'small': 18,
      'medium': 12,
      'large': 8,
      'enterprise': 5      // Lowest priority
    },
    fundingStage: {
      'seed': 20,          // Highest priority for early stage
      'series-a': 18,
      'series-b': 15,
      'series-c': 10,
      'ipo': 3            // Lowest priority - too mature
    },
    intentSignals: 10,    // Higher weight - startups change fast
    painPointSeverity: {
      'growth': 25,       // Growth is critical for startups
      'efficiency': 20,
      'cost': 15,         // Cost optimization important
      'compliance': 5     // Less important for early stage
    },
    geographicMatch: 15,
    industryMatch: 20,
    technologyMatch: 18,  // Tech stack matters for startups
    budgetFit: 15,
    timelineUrgency: 20,  // Startups move fast
    channelQuality: 12,
    competitorRisk: 10,
    engagementLevel: 15
  },

  scoringRules: {
    boostConditions: [
      'recent_funding_round',
      'high_growth_signals',
      'tech_stack_modern'
    ],
    disqualifiers: [
      'enterprise_size',
      'government_industry'
    ]
  }
};
```

### 3. Healthcare-Focused Profile

```typescript
const HEALTHCARE_FOCUSED_PROFILE: ScoringProfile = {
  name: 'healthcare_focused',
  companySizePreference: 'mixed',
  fundingStagePreference: 'mixed',

  // Geographic focus - healthcare regulations vary by region
  geographicPreference: {
    preferredRegions: ['US', 'EU', 'Canada'],
    regionWeights: {
      'US': 25,           // Strong healthcare market
      'EU': 20,           // GDPR compliance expertise
      'Canada': 18,
      'Other': 5          // Lower priority
    },
    timezoneStrategy: 'local_only'  // Healthcare needs local support
  },

  // Industry specificity is crucial for healthcare
  industryPreference: {
    targetIndustries: ['healthcare', 'medical_devices', 'pharma', 'health_tech'],
    industryWeights: {
      'healthcare': 25,
      'medical_devices': 22,
      'pharma': 20,
      'health_tech': 18,
      'other': 2          // Very low score for non-healthcare
    },
    avoidIndustries: ['gaming', 'entertainment', 'social_media']
  },

  // Technology stack - healthcare has specific requirements
  technologyPreference: {
    preferredTechStacks: ['HL7', 'FHIR', 'Epic', 'Cerner', 'AWS_HIPAA'],
    competitorTech: ['competitor_emr'],
    integrationRequirements: ['HL7_integration', 'HIPAA_compliance'],
    techStackWeight: 15   // High weight - integrations are critical
  },

  // Budget preferences - healthcare has longer cycles but higher values
  budgetPreference: {
    minimumBudget: 50000,  // Healthcare solutions are typically expensive
    optimalBudgetRange: [100000, 500000],
    budgetCycleAlignment: 'q1',  // Healthcare budgets in Q1
    priceModel: 'subscription'
  },

  // Sales process - healthcare is complex and slow
  salesProcessPreference: {
    preferredSalesVelocity: 'enterprise_slow',  // Long evaluation cycles
    decisionMakerLevel: 'director',  // Usually department heads decide
    teamSizePreference: [20, 1000],  // Significant organizations
    evaluationComplexity: 'complex'  // Compliance, security reviews
  },

  customWeights: {
    companySize: {
      'startup': 15,       // Health-tech startups
      'small': 12,
      'medium': 18,        // Clinics, practices
      'large': 20,         // Hospitals
      'enterprise': 22     // Hospital systems, pharma
    },
    fundingStage: {
      'seed': 10,
      'series-a': 15,
      'series-b': 18,      // Mature enough for compliance
      'series-c': 20,
      'ipo': 15           // Lower - might be slow to adopt
    },
    intentSignals: 3,     // Lower weight - healthcare is more private
    painPointSeverity: {
      'compliance': 30,   // Critical in healthcare
      'security': 28,     // HIPAA requirements
      'efficiency': 15,
      'cost': 10
    },
    geographicMatch: 18,  // Region matters for regulations
    industryMatch: 30,    // Must be healthcare-focused
    technologyMatch: 25,  // Integration capabilities crucial
    budgetFit: 20,        // Budget alignment important
    timelineUrgency: 8,   // Less weight - healthcare is slow
    channelQuality: 10,
    competitorRisk: 12,
    engagementLevel: 12
  },

  scoringRules: {
    disqualifiers: [
      'industry_not_healthcare',
      'budget_below_50k',
      'no_compliance_requirements'
    ],
    boostConditions: [
      'hipaa_compliance_needed',
      'hl7_integration_required',
      'existing_epic_cerner'
    ]
  }
};
```

### 4. Developer Tools Profile

```typescript
const DEVELOPER_TOOLS_PROFILE: ScoringProfile = {
  name: 'developer_tools',
  companySizePreference: 'mixed',
  fundingStagePreference: 'early',

  geographicPreference: {
    preferredRegions: ['US', 'EU', 'UK', 'Canada'],
    regionWeights: {
      'US': 25,           // Strong tech market
      'EU': 18,
      'UK': 16,
      'Canada': 14,
      'Other': 10
    },
    timezoneStrategy: 'follow_sun'
  },

  industryPreference: {
    targetIndustries: ['saas', 'fintech', 'tech', 'startup', 'software'],
    industryWeights: {
      'saas': 25,
      'fintech': 22,
      'tech': 20,
      'startup': 18,
      'software': 16,
      'other': 5
    },
    avoidIndustries: ['healthcare', 'government', 'manufacturing']
  },

  technologyPreference: {
    preferredTechStacks: [
      'react', 'vue', 'angular',
      'node', 'python', 'go', 'rust',
      'aws', 'gcp', 'azure',
      'kubernetes', 'docker',
      'github', 'gitlab'
    ],
    competitorTech: ['legacy_systems', 'proprietary_tools'],
    integrationRequirements: ['api_first', 'webhook_support', 'ci_cd'],
    techStackWeight: 20   // Very high - tech stack is crucial
  },

  budgetPreference: {
    minimumBudget: 2000,
    optimalBudgetRange: [5000, 50000],
    budgetCycleAlignment: 'rolling',
    priceModel: 'subscription'
  },

  salesProcessPreference: {
    preferredSalesVelocity: 'fast',
    decisionMakerLevel: 'manager',
    teamSizePreference: [5, 200],
    evaluationComplexity: 'moderate'
  },

  customWeights: {
    companySize: {
      'startup': 22,       // High priority - early adopters
      'small': 20,
      'medium': 16,
      'large': 12,
      'enterprise': 8      // Lower priority - slow adoption
    },
    fundingStage: {
      'seed': 18,          // High priority - need efficiency tools
      'series-a': 22,      // Highest - scaling fast
      'series-b': 18,
      'series-c': 12,
      'ipo': 8
    },
    intentSignals: 15,    // Very high - tech companies signal intent online
    painPointSeverity: {
      'efficiency': 25,   // Developer productivity crucial
      'integration': 22,  // Integration challenges common
      'scaling': 20,      // Scaling issues matter
      'cost': 15
    },
    geographicMatch: 12,
    industryMatch: 18,
    technologyMatch: 25,  // Tech stack compatibility crucial
    budgetFit: 12,
    timelineUrgency: 18,  // Developers want quick solutions
    channelQuality: 15,
    competitorRisk: 10,
    engagementLevel: 18
  },

  scoringRules: {
    boostConditions: [
      'modern_tech_stack',
      'active_github_presence',
      'developer_focused_company'
    ],
    disqualifiers: [
      'legacy_tech_only',
      'no_development_team'
    ]
  }
};
```

### 5. Global SaaS B2B Profile

```typescript
const GLOBAL_SAAS_B2B_PROFILE: ScoringProfile = {
  name: 'global_saas_b2b',
  companySizePreference: 'mixed',
  fundingStagePreference: 'mixed',

  // Global reach strategy
  geographicPreference: {
    preferredRegions: ['US', 'EU', 'UK', 'Canada', 'Australia'],
    regionWeights: {
      'US': 25,           // Largest market
      'EU': 20,           // Strong growth
      'UK': 18,
      'Canada': 15,
      'Australia': 12,
      'Other': 8
    },
    timezoneStrategy: 'follow_sun'  // 24/7 global coverage
  },

  // Industry agnostic but avoid certain verticals
  industryPreference: {
    targetIndustries: ['saas', 'fintech', 'ecommerce', 'marketing', 'sales'],
    industryWeights: {
      'saas': 20,         // Understands SaaS challenges
      'fintech': 18,
      'ecommerce': 16,
      'other': 12
    },
    avoidIndustries: ['government', 'defense', 'heavily_regulated']
  },

  // Modern tech stack preference
  technologyPreference: {
    preferredTechStacks: ['react', 'node', 'aws', 'gcp', 'kubernetes', 'stripe'],
    competitorTech: ['legacy_systems'],
    integrationRequirements: ['api_first', 'webhook_support'],
    techStackWeight: 12
  },

  // Flexible budget, subscription model
  budgetPreference: {
    minimumBudget: 10000,
    optimalBudgetRange: [25000, 200000],
    budgetCycleAlignment: 'rolling',  // SaaS has flexible budgets
    priceModel: 'subscription'
  },

  // Fast sales velocity
  salesProcessPreference: {
    preferredSalesVelocity: 'fast',    // SaaS buyers move quickly
    decisionMakerLevel: 'manager',     // Mid-level decision makers
    teamSizePreference: [10, 500],     // SMB to mid-market
    evaluationComplexity: 'moderate'   // Some evaluation but not complex
  },

  customWeights: {
    companySize: {
      'startup': 18,
      'small': 20,        // Sweet spot for SaaS
      'medium': 22,       // Best fit
      'large': 15,
      'enterprise': 10    // Slower, more complex
    },
    fundingStage: {
      'seed': 15,
      'series-a': 22,     // Perfect timing for SaaS tools
      'series-b': 20,
      'series-c': 15,
      'ipo': 12
    },
    intentSignals: 12,    // SaaS companies signal intent online
    painPointSeverity: {
      'efficiency': 20,
      'growth': 25,       // SaaS cares about growth
      'integration': 18,
      'cost': 15
    },
    geographicMatch: 12,
    industryMatch: 15,
    technologyMatch: 18,
    budgetFit: 20,
    timelineUrgency: 18,  // SaaS moves fast
    channelQuality: 15,
    competitorRisk: 12,
    engagementLevel: 15
  }
};
```

---

## 🎯 Advanced Scoring Logic

### Geographic Scoring

```typescript
static calculateGeographicScore(analysis: ConversationAnalysis, profile: ScoringProfile): number {
  if (!profile.geographicPreference || !analysis.leadData.company) return 0;

  const companyRegion = detectRegion(analysis.leadData.company);
  const regionWeight = profile.geographicPreference.regionWeights[companyRegion] || 0;

  // Timezone alignment bonus
  const timezoneBonus = profile.geographicPreference.timezoneStrategy === 'local_only'
    ? (isLocalTimezone(companyRegion) ? 5 : -10)
    : 0;

  return regionWeight + timezoneBonus;
}
```

### Industry Fit Scoring

```typescript
static calculateIndustryScore(analysis: ConversationAnalysis, profile: ScoringProfile): number {
  if (!profile.industryPreference || !analysis.companyEnrichment?.industry) return 0;

  const industry = analysis.companyEnrichment.industry;

  // Check for disqualifying industries
  if (profile.industryPreference.avoidIndustries.includes(industry)) {
    return -20; // Negative score for avoided industries
  }

  // Target industry bonus
  const industryWeight = profile.industryPreference.industryWeights[industry] || 5;

  // Sub-industry alignment bonus
  const subIndustryBonus = analysis.companyEnrichment.subIndustry
    ? profile.industryPreference.targetIndustries.includes(analysis.companyEnrichment.subIndustry) ? 5 : 0
    : 0;

  return industryWeight + subIndustryBonus;
}
```

### Technology Stack Compatibility

```typescript
static calculateTechnologyScore(analysis: ConversationAnalysis, profile: ScoringProfile): number {
  if (!profile.technologyPreference || !analysis.companyEnrichment?.technologies) return 0;

  const companyTech = analysis.companyEnrichment.technologies.map(t => t.name.toLowerCase());

  // Preferred tech stack bonus
  const preferredMatches = profile.technologyPreference.preferredTechStacks.filter(tech =>
    companyTech.includes(tech.toLowerCase())
  ).length;

  // Competitor tech penalty
  const competitorMatches = profile.technologyPreference.competitorTech.filter(tech =>
    companyTech.includes(tech.toLowerCase())
  ).length;

  // Integration requirements check
  const integrationMatches = profile.technologyPreference.integrationRequirements.filter(req =>
    companyTech.some(tech => tech.includes(req.toLowerCase()))
  ).length;

  const baseScore = (preferredMatches * 3) - (competitorMatches * 5) + (integrationMatches * 4);
  return Math.min(baseScore * profile.technologyPreference.techStackWeight / 10, 25);
}
```

### Budget Alignment Scoring

```typescript
static calculateBudgetScore(analysis: ConversationAnalysis, profile: ScoringProfile): number {
  if (!profile.budgetPreference || !analysis.leadData.budget) return 0;

  const mentionedBudget = extractBudgetAmount(analysis.leadData.budget);
  if (!mentionedBudget) return 0;

  // Below minimum threshold
  if (mentionedBudget < profile.budgetPreference.minimumBudget) {
    return -15; // Negative score for too-low budget
  }

  // Within optimal range
  const [minOptimal, maxOptimal] = profile.budgetPreference.optimalBudgetRange;
  if (mentionedBudget >= minOptimal && mentionedBudget <= maxOptimal) {
    return 20; // High score for perfect budget fit
  }

  // Above optimal range (might be good, might be too expensive)
  if (mentionedBudget > maxOptimal) {
    return mentionedBudget > maxOptimal * 3 ? 5 : 15; // Diminishing returns for very high budgets
  }

  // Between minimum and optimal
  return 10;
}
```

---

## 📊 Complete Enhanced Scoring Algorithm

```typescript
static calculateLeadScore(analysis: ConversationAnalysis, scoringProfile?: ScoringProfile): number {
  const profile = scoringProfile || DEFAULT_ENTERPRISE_PROFILE;
  let score = 50; // Base score

  // Core scoring (existing)
  score += this.calculateIntentScore(analysis);
  score += this.calculatePainPointScore(analysis, profile);
  score += this.calculateEngagementScore(analysis, profile);
  score += this.calculateCompanyEnrichmentScore(analysis, profile);

  // Advanced multi-dimensional scoring (NEW)
  score += this.calculateGeographicScore(analysis, profile) * (profile.customWeights.geographicMatch / 10);
  score += this.calculateIndustryScore(analysis, profile) * (profile.customWeights.industryMatch / 10);
  score += this.calculateTechnologyScore(analysis, profile) * (profile.customWeights.technologyMatch / 10);
  score += this.calculateBudgetScore(analysis, profile) * (profile.customWeights.budgetFit / 10);
  score += this.calculateSalesProcessScore(analysis, profile) * (profile.customWeights.timelineUrgency / 10);
  score += this.calculateChannelScore(analysis, profile) * (profile.customWeights.channelQuality / 10);
  score += this.calculateCompetitiveRisk(analysis, profile) * (profile.customWeights.competitorRisk / 10);

  // Apply disqualifiers
  if (profile.scoringRules?.disqualifiers) {
    for (const disqualifier of profile.scoringRules.disqualifiers) {
      if (this.checkDisqualifier(analysis, disqualifier)) {
        return Math.min(score * 0.3, 25); // Heavy penalty for disqualifiers
      }
    }
  }

  // Apply boost conditions
  if (profile.scoringRules?.boostConditions) {
    let boostMultiplier = 1.0;
    for (const boostCondition of profile.scoringRules.boostConditions) {
      if (this.checkBoostCondition(analysis, boostCondition)) {
        boostMultiplier += 0.2; // 20% boost per condition
      }
    }
    score *= Math.min(boostMultiplier, 2.0); // Cap at 2x boost
  }

  return Math.min(Math.max(score, 0), 100); // Clamp between 0-100
}
```

---

## 🔧 Implementation & Usage

### Service Configuration

```typescript
export class LeadLifecycleService implements ILeadLifecycleService {
  constructor(
    private db: Database,
    private companyId: string,
    private scoringProfile: ScoringProfile = ENTERPRISE_FOCUSED_PROFILE
  ) {}

  calculateLeadScore(analysis: ConversationAnalysis): number {
    return ProgressionRules.calculateLeadScore(analysis, this.scoringProfile);
  }

  estimateOpportunityValue(analysis: ConversationAnalysis): number {
    return ProgressionRules.estimateOpportunityValue(analysis, this.scoringProfile);
  }
}
```

### Usage Examples

```typescript
// Enterprise SaaS company
const enterpriseService = new LeadLifecycleService(db, companyId, ENTERPRISE_FOCUSED_PROFILE);

// Startup accelerator
const startupService = new LeadLifecycleService(db, companyId, STARTUP_FOCUSED_PROFILE);

// Developer tools company
const devToolsService = new LeadLifecycleService(db, companyId, DEVELOPER_TOOLS_PROFILE);

// Healthcare software
const healthcareService = new LeadLifecycleService(db, companyId, HEALTHCARE_FOCUSED_PROFILE);

// Global SaaS B2B
const globalSaaSService = new LeadLifecycleService(db, companyId, GLOBAL_SAAS_B2B_PROFILE);
```

---

## 📊 Profile Impact Example

**Same Lead, Different Scores:**

```typescript
const analysis = {
  intent: 'demo_request',
  painPoints: [{ category: 'efficiency', severity: 'high' }],
  leadData: { company: 'TechStartup Inc' },
  companyEnrichment: {
    employeeRange: 'startup',
    fundingInfo: { stage: 'seed' },
    intentSignals: [{ type: 'hiring', confidence: 90 }]
  },
  confidence: 85,
  conversationLength: 8
};

// Enterprise Profile Score: 67 points
// - Startup company: +5 points (low value)
// - Seed funding: +3 points (low value)
// Result: Moderate lead

// Startup Profile Score: 89 points
// - Startup company: +25 points (high value)
// - Seed funding: +20 points (high value)
// Result: High-priority lead!

// Developer Tools Profile Score: 92 points
// - Startup company: +22 points (early adopters)
// - Seed funding: +18 points (need efficiency tools)
// - Intent signals: +15 points (tech companies signal online)
// Result: Very high-priority lead!
```

### Resultaat Vergelijking

| Profile | Lead Score | Priority Level | Deal Value Estimate |
|---------|------------|----------------|-------------------|
| Enterprise | 67 | Medium | €12,500 |
| Startup | 89 | **High** | €42,000 |
| Developer Tools | 92 | **Very High** | €38,000 |
| Healthcare | 45 | Low | €8,000 |

**Conclusie**: Dezelfde lead wordt **completely different** geëvalueerd afhankelijk van het business model!

---

## 🚀 Benefits of Configurable Profiles

1. **🎯 Targeted Scoring**: Scores aligned with your actual ideal customer profile
2. **💰 Better ROI**: Focus sales efforts on leads that match your business model
3. **⚡ Faster Conversion**: Higher quality leads convert faster
4. **📊 Accurate Forecasting**: Better pipeline predictions based on realistic scoring
5. **🔧 Customizable**: Easily adjust weights and rules as your business evolves
6. **🌍 Multi-Market**: Different profiles for different markets or products

---

## 📚 Next Steps

1. **AI Integration** - Study [AI Agent Integration](05-ai-agent-integration.md)
2. **Sales Intelligence** - Review [Sales Intelligence](06-sales-intelligence.md)
3. **Examples** - Check [Practical Examples](07-examples.md)

---

**Continue to:** [AI Agent Integration →](05-ai-agent-integration.md)