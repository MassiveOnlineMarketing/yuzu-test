# 🧪 Persona-Based Testing Framework

**Version:** 2.0  
**Last Updated:** September 2024

---

## 📋 Table of Contents

- [🎯 Testing Philosophy](#-testing-philosophy)
- [🎭 Business Persona System](#-business-persona-system)
- [🧪 Test Architecture](#-test-architecture)
- [🤖 Persona Agent Implementation](#-persona-agent-implementation)
- [🔄 Test Execution Flow](#-test-execution-flow)
- [📊 Results Analysis](#-results-analysis)
- [📈 Performance Metrics](#-performance-metrics)
- [🚀 Continuous Testing](#-continuous-testing)

---

## 🎯 Testing Philosophy

### **Why Persona-Based Testing?**

Traditional unit tests can't validate the nuanced conversations that are critical for sales success. Our persona-based testing framework simulates real business conversations to ensure:

- **Conversation Quality:** Natural, engaging dialogue
- **SPIN Methodology:** Proper progression through situation → problem → implication → need-payoff → closing
- **Objection Handling:** Appropriate responses to common sales objections
- **Context Continuity:** Maintaining conversation flow across multiple messages
- **Channel Adaptation:** Appropriate tone and formatting per communication channel

### **Testing Pyramid for AI Agents**
```
                    ┌─────────────────┐
                    │  Integration    │  ← 10 personas × 50 conversations
                    │     Tests       │    (500 full scenarios)
                    ├─────────────────┤
                    │  Component      │  ← Individual service testing  
                    │    Tests        │    (100s of focused tests)
                    ├─────────────────┤
                    │  Unit Tests     │  ← Traditional unit tests
                    │                 │    (1000s of quick tests)
                    └─────────────────┘
```

---

## 🎭 Business Persona System

### **Persona Diversity Matrix**

We maintain 10 carefully crafted personas covering:

| Dimension | Coverage |
|-----------|----------|
| **Industry** | Tech, Healthcare, Retail, Manufacturing, Services |
| **Company Size** | Startup (1-10), SME (11-100), Enterprise (100+) |
| **Decision Authority** | Influencer, Manager, C-Level, Owner |
| **Budget Level** | Constrained, Moderate, Flexible |
| **Personality** | Analytical, Relationship-focused, Results-driven, Skeptical |

### **Core Persona Definitions**
```typescript
// @repo/testing/src/personas/definitions.ts

export const BUSINESS_PERSONAS: BusinessPersona[] = [
  {
    id: 'tech-startup-cto',
    name: 'Sarah Chen',
    position: 'CTO',
    company: 'InnovateTech Solutions',
    companyType: 'SaaS Startup',
    industry: 'Technology',
    companySize: '25 employees',
    budget: 'medium',
    decisionAuthority: 'decision_maker',
    
    personalityTraits: ['analytical', 'time-conscious', 'tech-savvy', 'data-driven'],
    painPoints: [
      'Scaling technical infrastructure',
      'Managing technical debt',
      'Team productivity and collaboration',
      'Security and compliance requirements'
    ],
    
    communicationStyle: {
      tone: 'professional',
      formality: 'business_casual',
      responseLength: 'medium',
      preferredChannels: ['linkedin', 'email'],
      decisionFactors: ['technical_specs', 'roi', 'integration_ease', 'support_quality']
    },
    
    behaviorInstructions: `
You are a hands-on CTO who values efficiency and technical excellence. 
- Ask detailed technical questions about implementation
- Be skeptical of marketing claims without technical backing
- Focus on integration capabilities and API quality
- Mention existing tech stack constraints
- Show interest in scalability and performance metrics
- Express concern about security and compliance
- Time-conscious - prefer concise, information-rich responses
    `,
    
    objectionPatterns: [
      { type: 'technical', trigger: 'integration concerns', response: 'How does this integrate with our existing Node.js/PostgreSQL stack?' },
      { type: 'timing', trigger: 'implementation effort', response: 'Our team is already stretched thin with the current roadmap' },
      { type: 'budget', trigger: 'pricing discussion', response: 'We need to see clear ROI metrics before committing budget' }
    ],
    
    conversionTriggers: [
      'Technical demo showing API capabilities',
      'Case studies from similar tech companies',
      'Clear integration documentation',
      'Free trial or proof of concept opportunity'
    ]
  },

  {
    id: 'restaurant-owner-traditional',
    name: 'Marco Rodriguez',
    position: 'Owner',
    company: 'Casa Rodriguez Family Restaurant',
    companyType: 'Family Restaurant',
    industry: 'Food Service',
    companySize: '8 employees',
    budget: 'constrained',
    decisionAuthority: 'decision_maker',
    
    personalityTraits: ['relationship-focused', 'traditional', 'price-conscious', 'family-oriented'],
    painPoints: [
      'Customer acquisition and retention',
      'Competition from delivery apps',
      'Managing costs and margins',
      'Online presence and reviews'
    ],
    
    communicationStyle: {
      tone: 'warm',
      formality: 'casual',
      responseLength: 'short',
      preferredChannels: ['whatsapp', 'phone'],
      decisionFactors: ['price', 'ease_of_use', 'personal_relationship', 'proven_results']
    },
    
    behaviorInstructions: `
You are a hardworking restaurant owner who built your business through personal relationships.
- Express concern about budget and ROI frequently
- Prefer simple, practical solutions over complex technology
- Value personal service and human touch
- Ask for references from other restaurant owners
- Show skepticism about "too good to be true" promises
- Mention family business values and tradition
- Need to see immediate, practical benefits
    `,
    
    objectionPatterns: [
      { type: 'price', trigger: 'cost discussion', response: 'That sounds expensive for a small family business like ours' },
      { type: 'complexity', trigger: 'technical features', response: 'I need something simple - I barely have time to manage the kitchen' },
      { type: 'trust', trigger: 'new provider', response: 'How do I know this will actually work for restaurants like mine?' }
    ],
    
    conversionTriggers: [
      'Success stories from other family restaurants',
      'Simple pricing with clear value',
      'Personal attention and relationship building',
      'Risk-free trial or money-back guarantee'
    ]
  }

  // ... 8 more diverse personas covering different industries and scenarios
];
```

### **Advanced Persona Behaviors**

```typescript
// @repo/testing/src/personas/behaviors/PersonaBehaviorEngine.ts
export class PersonaBehaviorEngine {
  constructor(private persona: BusinessPersona) {}

  shouldObjectToPrice(currentPrice: number): boolean {
    const budgetThresholds = {
      'constrained': 500,
      'moderate': 2000,
      'flexible': 10000
    };
    
    return currentPrice > budgetThresholds[this.persona.budget];
  }

  generateContextualResponse(
    salesMessage: string, 
    conversationContext: TestConversationContext
  ): Promise<string> {
    const behaviorModifiers = [
      this.applyPersonalityTraits(salesMessage),
      this.applyIndustryContext(salesMessage),
      this.applyDecisionPatterns(conversationContext),
      this.applyObjectionTriggers(salesMessage)
    ];

    return this.synthesizeResponse(salesMessage, behaviorModifiers);
  }

  private applyPersonalityTraits(message: string): BehaviorModifier {
    const traits = this.persona.personalityTraits;
    
    if (traits.includes('analytical') && message.includes('benefit')) {
      return { type: 'question', content: 'Can you provide specific metrics or data to support that claim?' };
    }
    
    if (traits.includes('relationship-focused') && this.isFirstContact(message)) {
      return { type: 'relationship', content: 'Tell me a bit about your company first - I like to know who I\'m working with.' };
    }
    
    return { type: 'neutral', content: '' };
  }
}
```

---

## 🧪 Test Architecture

### **Component Overview**
```mermaid
graph TD
    A[Test Runner] --> B[Persona Manager]
    A --> C[Conversation Simulator]
    A --> D[Result Analyzer]
    
    B --> E[10 Business Personas]
    C --> F[SpinAgent]
    C --> G[PersonaAgent]
    
    F --> H[Conversation Orchestrator]
    G --> I[AI Provider]
    
    D --> J[Performance Metrics]
    D --> K[Quality Analysis]
    D --> L[Failure Detection]
```

### **Test Framework Structure**
```
@repo/testing/
├── src/
│   ├── runners/                 # Test execution engines
│   │   ├── PersonaTestRunner.ts
│   │   ├── BatchTestRunner.ts
│   │   └── ContinuousTestRunner.ts
│   │
│   ├── personas/               # Persona definitions and behaviors
│   │   ├── definitions.ts
│   │   ├── behaviors/
│   │   └── scenarios/
│   │
│   ├── simulators/             # Conversation simulation
│   │   ├── ConversationSimulator.ts
│   │   ├── ScenarioGenerator.ts
│   │   └── MessageGenerator.ts
│   │
│   ├── analyzers/              # Results analysis
│   │   ├── ConversationAnalyzer.ts
│   │   ├── SPINProgressionAnalyzer.ts
│   │   └── QualityScorer.ts
│   │
│   ├── reporters/              # Test reporting
│   │   ├── HTMLReporter.ts
│   │   ├── JSONReporter.ts
│   │   └── SlackReporter.ts
│   │
│   └── types/                  # Testing-specific types
└── tests/                      # Meta-tests for the framework
```

---

## 🤖 Persona Agent Implementation

### **PersonaAgent Core**
```typescript
// @repo/testing/src/agents/PersonaAgent.ts
export class PersonaAgent implements IAgent {
  readonly type = 'persona' as const;
  readonly name: string;
  readonly version = '2.0.0';

  constructor(
    private persona: BusinessPersona,
    private aiProvider: IAIProvider,
    private behaviorEngine: PersonaBehaviorEngine,
    private conversationMemory: IConversationMemory
  ) {
    this.name = `${persona.name} (${persona.position})`;
  }

  async processMessage(request: ProcessMessageRequest): Promise<ProcessMessageResponse> {
    // Update conversation memory
    await this.conversationMemory.addMessage(request.leadId, {
      role: 'user',
      content: request.message,
      timestamp: new Date()
    });

    // Generate contextual response based on persona behavior
    const response = await this.generatePersonaResponse(request);
    
    // Update memory with our response
    await this.conversationMemory.addMessage(request.leadId, {
      role: 'assistant',
      content: response.message,
      timestamp: new Date()
    });

    return response;
  }

  private async generatePersonaResponse(
    request: ProcessMessageRequest
  ): Promise<ProcessMessageResponse> {
    const conversationHistory = await this.conversationMemory.getHistory(request.leadId);
    const systemPrompt = this.buildPersonaSystemPrompt();
    const contextPrompt = this.buildContextPrompt(request.message, conversationHistory);

    // Apply behavior modifiers
    const behaviorContext = await this.behaviorEngine.analyzeMessage(
      request.message,
      conversationHistory
    );

    const result = await this.aiProvider.generateText({
      system: systemPrompt,
      prompt: contextPrompt,
      temperature: 0.8, // Higher temperature for varied persona responses
      maxTokens: this.getResponseLength()
    });

    // Apply persona-specific formatting
    const formattedMessage = this.formatForPersona(result.text, behaviorContext);

    return {
      message: formattedMessage,
      confidence: result.confidence || 85
    };
  }

  private buildPersonaSystemPrompt(): string {
    return `You are ${this.persona.name}, a ${this.persona.position} at ${this.persona.company}.

PERSONA DETAILS:
- Industry: ${this.persona.industry}
- Company: ${this.persona.companyType} (${this.persona.companySize})
- Budget: ${this.persona.budget} budget
- Authority: ${this.persona.decisionAuthority}
- Personality: ${this.persona.personalityTraits.join(', ')}

PAIN POINTS YOU EXPERIENCE:
${this.persona.painPoints.map(pain => `- ${pain}`).join('\n')}

COMMUNICATION STYLE:
- Tone: ${this.persona.communicationStyle.tone}
- Formality: ${this.persona.communicationStyle.formality}
- Response Length: ${this.persona.communicationStyle.responseLength}

BEHAVIOR INSTRUCTIONS:
${this.persona.behaviorInstructions}

CRITICAL: Respond as this specific person would in a sales conversation. Be authentic to their industry, role, and personality. Show interest, ask relevant questions, and raise realistic objections based on their situation.`;
  }

  private buildContextPrompt(message: string, history: ConversationMessage[]): string {
    let prompt = `SALES CONVERSATION CONTEXT:\n`;
    
    if (history.length > 0) {
      prompt += `Previous conversation (last 4 messages):\n`;
      history.slice(-4).forEach((msg, idx) => {
        const speaker = msg.role === 'user' ? 'Sales Agent' : this.persona.name;
        prompt += `${idx + 1}. ${speaker}: "${msg.content}"\n`;
      });
      prompt += '\n';
    }

    prompt += `Sales Agent's latest message: "${message}"\n\n`;
    prompt += `Respond as ${this.persona.name} would naturally respond in this sales conversation context.`;

    return prompt;
  }
}
```

### **Behavior Engine**
```typescript
// @repo/testing/src/personas/behaviors/PersonaBehaviorEngine.ts
export class PersonaBehaviorEngine {
  constructor(private persona: BusinessPersona) {}

  async analyzeMessage(
    message: string,
    conversationHistory: ConversationMessage[]
  ): Promise<BehaviorContext> {
    const triggers = this.detectTriggers(message);
    const conversationPhase = this.determinePhase(conversationHistory);
    const objectionLikelihood = this.calculateObjectionLikelihood(message, conversationPhase);
    
    return {
      triggers,
      conversationPhase,
      objectionLikelihood,
      suggestedBehaviors: this.generateBehaviorSuggestions(triggers),
      emotionalState: this.calculateEmotionalState(conversationHistory)
    };
  }

  private detectTriggers(message: string): TriggerEvent[] {
    const triggers: TriggerEvent[] = [];
    
    // Price triggers
    if (/\$|price|cost|budget|expensive|cheap/i.test(message)) {
      triggers.push({
        type: 'price_mention',
        severity: this.persona.budget === 'constrained' ? 'high' : 'medium',
        response: this.persona.objectionPatterns.find(p => p.type === 'price')?.response
      });
    }

    // Timeline triggers
    if (/urgency|deadline|asap|immediately|now/i.test(message)) {
      triggers.push({
        type: 'urgency_pressure',
        severity: this.persona.personalityTraits.includes('time-conscious') ? 'low' : 'high',
        response: "I appreciate urgency, but I need to make sure this is the right fit first."
      });
    }

    // Technical complexity triggers (for non-technical personas)
    if (!this.persona.personalityTraits.includes('tech-savvy') && 
        /API|integration|technical|development/i.test(message)) {
      triggers.push({
        type: 'technical_complexity',
        severity: 'medium',
        response: "That sounds quite technical - can you explain it in simpler terms?"
      });
    }

    return triggers;
  }
}
```

---

## 🔄 Test Execution Flow

### **Test Runner Architecture**
```typescript
// @repo/testing/src/runners/PersonaTestRunner.ts
export class PersonaTestRunner {
  constructor(
    private spinAgent: IAgent,
    private personaManager: IPersonaManager,
    private conversationSimulator: IConversationSimulator,
    private resultAnalyzer: ITestResultAnalyzer,
    private config: TestConfig
  ) {}

  async runFullTestSuite(): Promise<TestSuiteResults> {
    console.log('🚀 Starting Yuzu AI Agent Test Suite');
    console.log(`📊 Testing ${this.config.personaCount} personas × ${this.config.conversationsPerPersona} conversations each`);
    
    const startTime = performance.now();
    const personas = await this.personaManager.getPersonas(this.config.personaCount);
    const allResults: TestResult[] = [];

    // Run tests in controlled batches to avoid overwhelming the system
    const batchSize = this.config.concurrentTests || 3;
    
    for (let i = 0; i < personas.length; i += batchSize) {
      const batch = personas.slice(i, i + batchSize);
      console.log(`📋 Processing personas ${i + 1}-${Math.min(i + batchSize, personas.length)}`);
      
      const batchResults = await Promise.all(
        batch.map(persona => this.runPersonaTests(persona))
      );
      
      allResults.push(...batchResults.flat());
      
      // Brief pause between batches to prevent rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    const totalTime = performance.now() - startTime;
    console.log(`✅ Test suite completed in ${(totalTime / 1000).toFixed(2)}s`);

    // Analyze and report results
    return await this.resultAnalyzer.analyzeResults(allResults, {
      totalTime,
      testConfig: this.config,
      timestamp: new Date()
    });
  }

  private async runPersonaTests(persona: BusinessPersona): Promise<TestResult[]> {
    console.log(`👤 Testing ${persona.name} (${persona.position})`);
    
    const personaAgent = await this.createPersonaAgent(persona);
    const results: TestResult[] = [];

    for (let i = 0; i < this.config.conversationsPerPersona; i++) {
      try {
        const scenario = await this.generateTestScenario(persona, i);
        const result = await this.runConversationTest(
          this.spinAgent,
          personaAgent,
          scenario
        );
        
        results.push(result);
        
        // Log progress
        if ((i + 1) % 10 === 0) {
          console.log(`  💬 Completed ${i + 1}/${this.config.conversationsPerPersona} conversations`);
        }
        
      } catch (error) {
        console.error(`❌ Error in conversation ${i + 1} for ${persona.name}:`, error);
        results.push(this.createErrorResult(persona, i, error));
      }
    }

    return results;
  }

  private async runConversationTest(
    spinAgent: IAgent,
    personaAgent: IAgent,
    scenario: TestScenario
  ): Promise<TestResult> {
    const conversationId = crypto.randomUUID();
    const startTime = performance.now();
    
    try {
      const conversation = await this.conversationSimulator.simulateConversation({
        conversationId,
        spinAgent,
        personaAgent,
        scenario,
        maxTurns: this.config.maxTurnsPerConversation || 20,
        timeout: this.config.conversationTimeout || 300000 // 5 minutes
      });

      const duration = performance.now() - startTime;

      return {
        conversationId,
        persona: personaAgent.name,
        scenario: scenario.name,
        success: true,
        conversation,
        duration,
        metrics: await this.calculateConversationMetrics(conversation),
        timestamp: new Date()
      };

    } catch (error) {
      return {
        conversationId,
        persona: personaAgent.name,
        scenario: scenario.name,
        success: false,
        error: String(error),
        duration: performance.now() - startTime,
        timestamp: new Date()
      };
    }
  }
}
```

### **Conversation Simulation**
```typescript
// @repo/testing/src/simulators/ConversationSimulator.ts
export class ConversationSimulator implements IConversationSimulator {
  async simulateConversation(config: SimulationConfig): Promise<SimulatedConversation> {
    const { spinAgent, personaAgent, scenario, maxTurns } = config;
    const conversation: ConversationTurn[] = [];
    
    // Start with persona's opening message or scenario trigger
    let currentMessage = scenario.openingMessage || this.generateOpeningMessage(scenario);
    let currentSpeaker: 'spin' | 'persona' = 'persona';
    
    for (let turn = 0; turn < maxTurns; turn++) {
      const turnStartTime = performance.now();
      
      try {
        let response: ProcessMessageResponse;
        
        if (currentSpeaker === 'spin') {
          // SpinAgent responds to persona
          response = await spinAgent.processMessage({
            leadId: config.conversationId,
            message: currentMessage,
            channel: scenario.channel || 'whatsapp',
            metadata: { 
              turn,
              scenario: scenario.name,
              persona: personaAgent.name
            }
          });
          currentSpeaker = 'persona';
        } else {
          // PersonaAgent responds to SpinAgent
          response = await personaAgent.processMessage({
            leadId: config.conversationId,
            message: currentMessage,
            channel: scenario.channel || 'whatsapp',
            metadata: {
              turn,
              scenario: scenario.name
            }
          });
          currentSpeaker = 'spin';
        }

        // Record the conversation turn
        conversation.push({
          turn,
          speaker: currentSpeaker === 'spin' ? 'persona' : 'spin', // Previous speaker
          message: currentMessage,
          response: response.message,
          responseTime: performance.now() - turnStartTime,
          toolCalls: response.toolCalls,
          confidence: response.confidence,
          timestamp: new Date()
        });

        // Check for conversation end conditions
        if (this.shouldEndConversation(response, conversation, scenario)) {
          break;
        }

        currentMessage = response.message;
        
      } catch (error) {
        console.error(`Error in conversation turn ${turn}:`, error);
        break;
      }
    }

    return {
      id: config.conversationId,
      scenario: scenario.name,
      turns: conversation,
      outcome: this.determineConversationOutcome(conversation, scenario),
      totalDuration: conversation.reduce((sum, turn) => sum + turn.responseTime, 0)
    };
  }

  private shouldEndConversation(
    response: ProcessMessageResponse,
    conversation: ConversationTurn[],
    scenario: TestScenario
  ): boolean {
    // Check for natural conversation ending patterns
    const endPatterns = [
      /thank you|goodbye|talk soon|follow up|next week/i,
      /book.*appointment|schedule.*meeting|calendar/i,
      /not interested|no thank you|stop|unsubscribe/i
    ];

    const hasEndPattern = endPatterns.some(pattern => 
      pattern.test(response.message)
    );

    // Check if we've reached the scenario goal
    const hasReachedGoal = scenario.successCriteria?.some(criteria =>
      this.evaluateCriteria(criteria, conversation, response)
    );

    return hasEndPattern || hasReachedGoal || false;
  }

  private determineConversationOutcome(
    conversation: ConversationTurn[],
    scenario: TestScenario
  ): ConversationOutcome {
    // Analyze the conversation for outcome
    const lastTurns = conversation.slice(-3);
    const hasBooking = lastTurns.some(turn => 
      /book|appointment|calendar|schedule/.test(turn.response.toLowerCase())
    );
    
    const hasRejection = lastTurns.some(turn =>
      /not interested|no thank you|stop/.test(turn.response.toLowerCase())
    );

    if (hasBooking) {
      return { 
        type: 'appointment_booked', 
        confidence: 0.9,
        reason: 'Conversation ended with successful appointment booking'
      };
    }

    if (hasRejection) {
      return {
        type: 'rejected',
        confidence: 0.8,
        reason: 'Persona explicitly declined the offer'
      };
    }

    return {
      type: 'ongoing',
      confidence: 0.6,
      reason: 'Conversation ended without clear resolution'
    };
  }
}
```

---

## 📊 Results Analysis

### **Comprehensive Analysis Engine**
```typescript
// @repo/testing/src/analyzers/TestResultAnalyzer.ts
export class TestResultAnalyzer implements ITestResultAnalyzer {
  async analyzeResults(
    results: TestResult[], 
    metadata: TestMetadata
  ): Promise<TestSuiteResults> {
    console.log('🔍 Analyzing test results...');
    
    const overview = this.calculateOverviewMetrics(results);
    const spinAnalysis = await this.analyzeSPINProgression(results);
    const personaInsights = this.analyzeByPersona(results);
    const qualityMetrics = await this.calculateQualityMetrics(results);
    const failureAnalysis = this.analyzeFailurePatterns(results);
    const recommendations = await this.generateRecommendations(results);

    return {
      metadata,
      overview,
      spinAnalysis,
      personaInsights,
      qualityMetrics,
      failureAnalysis,
      recommendations,
      rawResults: results
    };
  }

  private calculateOverviewMetrics(results: TestResult[]): OverviewMetrics {
    const successful = results.filter(r => r.success);
    const totalConversations = results.length;
    
    return {
      totalTests: totalConversations,
      successRate: (successful.length / totalConversations) * 100,
      averageConversationLength: this.calculateAverageLength(successful),
      averageResponseTime: this.calculateAverageResponseTime(successful),
      uniquePersonas: new Set(results.map(r => r.persona)).size,
      
      outcomes: {
        appointments_booked: this.countOutcome(successful, 'appointment_booked'),
        rejections: this.countOutcome(successful, 'rejected'),
        ongoing: this.countOutcome(successful, 'ongoing'),
        errors: results.length - successful.length
      }
    };
  }

  private async analyzeSPINProgression(results: TestResult[]): Promise<SPINAnalysis> {
    const progressionData = results
      .filter(r => r.success && r.conversation)
      .map(r => this.extractSPINProgression(r.conversation!));

    return {
      averagePhaseProgression: {
        situation_to_problem: this.calculateAverageProgression(progressionData, 'situation', 'problem'),
        problem_to_implication: this.calculateAverageProgression(progressionData, 'problem', 'implication'),
        implication_to_need_payoff: this.calculateAverageProgression(progressionData, 'implication', 'need_payoff'),
        need_payoff_to_closing: this.calculateAverageProgression(progressionData, 'need_payoff', 'closing')
      },
      
      phaseStuckAnalysis: this.analyzePhaseStuckPatterns(progressionData),
      conversionByPhase: this.calculateConversionByPhase(progressionData),
      
      qualityScores: {
        situation_quality: await this.assessPhaseQuality(results, 'situation'),
        problem_discovery: await this.assessPhaseQuality(results, 'problem'),
        implication_development: await this.assessPhaseQuality(results, 'implication'),
        need_payoff_articulation: await this.assessPhaseQuality(results, 'need_payoff'),
        closing_effectiveness: await this.assessPhaseQuality(results, 'closing')
      }
    };
  }

  private analyzeByPersona(results: TestResult[]): PersonaInsightMap {
    const insights: PersonaInsightMap = {};
    
    const personaGroups = this.groupBy(results, r => r.persona);
    
    for (const [personaName, personaResults] of personaGroups) {
      const successful = personaResults.filter(r => r.success);
      
      insights[personaName] = {
        totalTests: personaResults.length,
        successRate: (successful.length / personaResults.length) * 100,
        averageConversationLength: this.calculateAverageLength(successful),
        
        commonObjections: this.extractCommonObjections(successful),
        conversionTriggers: this.identifyConversionTriggers(successful),
        failureReasons: this.analyzeFailureReasons(personaResults.filter(r => !r.success)),
        
        performanceByScenario: this.analyzeScenarioPerformance(personaResults),
        improvementAreas: this.identifyImprovementAreas(personaResults)
      };
    }
    
    return insights;
  }

  private async calculateQualityMetrics(results: TestResult[]): Promise<QualityMetrics> {
    const successful = results.filter(r => r.success && r.conversation);
    
    return {
      conversationFlow: {
        naturalness: await this.assessNaturalness(successful),
        contextContinuity: this.assessContextContinuity(successful),
        responseRelevance: await this.assessResponseRelevance(successful)
      },
      
      salesEffectiveness: {
        objectionHandling: this.assessObjectionHandling(successful),
        valuePropositionClarity: await this.assessValuePropClarity(successful),
        closingAttemptTiming: this.assessClosingTiming(successful)
      },
      
      technicalPerformance: {
        responseTime: this.calculateResponseTimeMetrics(successful),
        errorRate: ((results.length - successful.length) / results.length) * 100,
        toolUsageSuccess: this.calculateToolUsageSuccess(successful)
      }
    };
  }
}
```

---

## 📈 Performance Metrics

### **Real-Time Dashboard Metrics**
```typescript
// @repo/testing/src/metrics/MetricsCollector.ts
export class TestMetricsCollector {
  private metrics: TestMetrics = {
    realTime: {
      activeTests: 0,
      completedToday: 0,
      successRate: 0,
      averageResponseTime: 0
    },
    historical: {
      dailyStats: [],
      weeklyTrends: [],
      monthlyAggregates: []
    },
    alerts: []
  };

  async collectMetrics(testResult: TestResult): Promise<void> {
    // Update real-time metrics
    this.updateRealTimeMetrics(testResult);
    
    // Store historical data
    await this.storeHistoricalMetrics(testResult);
    
    // Check for alerts
    await this.checkAlerts(testResult);
    
    // Update dashboard
    await this.publishMetrics();
  }

  private updateRealTimeMetrics(testResult: TestResult): void {
    this.metrics.realTime.completedToday++;
    
    if (testResult.success) {
      this.metrics.realTime.successRate = 
        (this.metrics.realTime.successRate * (this.metrics.realTime.completedToday - 1) + 100) / 
        this.metrics.realTime.completedToday;
    } else {
      this.metrics.realTime.successRate = 
        (this.metrics.realTime.successRate * (this.metrics.realTime.completedToday - 1)) / 
        this.metrics.realTime.completedToday;
    }
    
    // Update response time rolling average
    if (testResult.duration) {
      this.metrics.realTime.averageResponseTime = 
        (this.metrics.realTime.averageResponseTime * 0.9) + (testResult.duration * 0.1);
    }
  }

  private async checkAlerts(testResult: TestResult): Promise<void> {
    const alerts: TestAlert[] = [];
    
    // Success rate dropped below threshold
    if (this.metrics.realTime.successRate < 80) {
      alerts.push({
        type: 'success_rate_low',
        severity: 'warning',
        message: `Success rate dropped to ${this.metrics.realTime.successRate.toFixed(1)}%`,
        timestamp: new Date()
      });
    }
    
    // Response time increased significantly
    if (testResult.duration && testResult.duration > 10000) { // 10 seconds
      alerts.push({
        type: 'response_time_high',
        severity: 'warning',
        message: `Slow response detected: ${(testResult.duration / 1000).toFixed(2)}s`,
        timestamp: new Date()
      });
    }
    
    // Pattern of failures for specific persona
    const recentFailures = await this.getRecentFailures(testResult.persona, 10);
    if (recentFailures.length >= 3) {
      alerts.push({
        type: 'persona_pattern_failure',
        severity: 'error',
        message: `${testResult.persona} has failed ${recentFailures.length} recent tests`,
        timestamp: new Date()
      });
    }
    
    // Publish alerts if any
    if (alerts.length > 0) {
      await this.publishAlerts(alerts);
    }
  }
}
```

### **Performance Benchmarks**
```typescript
// @repo/testing/src/benchmarks/PerformanceBenchmarks.ts
export const PERFORMANCE_BENCHMARKS = {
  responseTime: {
    excellent: 2000,  // < 2 seconds
    good: 5000,       // < 5 seconds  
    acceptable: 10000, // < 10 seconds
    poor: 15000       // > 15 seconds
  },
  
  conversationLength: {
    tooShort: 3,      // < 3 turns (might indicate poor engagement)
    optimal: [5, 15], // 5-15 turns (good engagement and progression)
    tooLong: 25       // > 25 turns (might indicate inefficiency)
  },
  
  spinProgression: {
    fastProgression: 2,    // Moves to next phase in 2 turns
    normalProgression: 4,  // Moves to next phase in 4 turns
    slowProgression: 8,    // Takes 8+ turns to progress phases
  },
  
  qualityScores: {
    excellent: 90,
    good: 75,
    acceptable: 60,
    poor: 40
  }
};
```

---

## 🚀 Continuous Testing

### **Automated Test Scheduling**
```typescript
// @repo/testing/src/scheduler/TestScheduler.ts
export class ContinuousTestScheduler {
  private schedule: Map<string, NodeJS.Timeout> = new Map();

  constructor(
    private testRunner: PersonaTestRunner,
    private metricsCollector: TestMetricsCollector,
    private alertManager: IAlertManager
  ) {}

  startContinuousTests(config: ContinuousTestConfig): void {
    // Full test suite every 6 hours
    this.scheduleTest('full-suite', config.fullSuiteInterval || '0 */6 * * *', async () => {
      console.log('🔄 Running scheduled full test suite');
      const results = await this.testRunner.runFullTestSuite();
      await this.metricsCollector.recordTestSuite(results);
      
      if (results.overview.successRate < 85) {
        await this.alertManager.sendAlert({
          type: 'quality_degradation',
          message: `Test success rate dropped to ${results.overview.successRate}%`,
          results
        });
      }
    });

    // Quick smoke tests every 30 minutes
    this.scheduleTest('smoke-test', config.smokeTestInterval || '*/30 * * * *', async () => {
      console.log('💨 Running smoke test');
      const results = await this.testRunner.runSmokeTest();
      await this.metricsCollector.recordSmokeTest(results);
    });

    // Regression tests on code changes
    this.scheduleTest('regression', 'on-demand', async () => {
      console.log('🔍 Running regression tests');
      const results = await this.testRunner.runRegressionSuite();
      return results;
    });
  }

  async triggerRegressionTest(): Promise<TestSuiteResults> {
    console.log('🚨 Triggering immediate regression test');
    return await this.testRunner.runRegressionSuite();
  }
}
```

### **Integration with CI/CD**
```yaml
# .github/workflows/ai-testing.yml
name: AI Agent Testing
on:
  push:
    branches: [main, develop]
    paths: ['packages/agents/**', 'packages/conversation/**']
  
  schedule:
    - cron: '0 */6 * * *' # Every 6 hours

jobs:
  ai-agent-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: pnpm install
        
      - name: Build packages
        run: pnpm build
        
      - name: Run AI Agent Tests
        run: pnpm test:ai-agents
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
          REDIS_URL: ${{ secrets.REDIS_URL }}
          
      - name: Upload Test Results
        uses: actions/upload-artifact@v3
        with:
          name: ai-test-results
          path: test-results/
          
      - name: Notify Slack on Failure
        if: failure()
        uses: 8398a7/action-slack@v3
        with:
          status: failure
          text: "AI Agent tests failed! Check the results."
```

---

## 🔗 Related Documentation

### **Testing Integration**
- **[🤖 Multi-Agent Architecture](./08-multi-agent-architecture.md)**: Testing all 15+ specialized agents with personas
- **[🤖 Agent Architecture](./03-agent-architecture.md)**: Testing service-oriented components
- **[💬 Message Batching](./06-message-batching.md)**: Persona testing with batching scenarios

### **Implementation Context**
- **[📈 Migration Strategy](./05-migration-strategy.md)**: Testing implementation in Phase 4
- **[📦 Package Structure](./01-package-structure.md)**: Testing package organization
- **[🎯 Core Interfaces](./02-core-interfaces.md)**: Interface mocking for testing

### **Operations & Monitoring**
- **[📊 Monitoring Strategy](./07-monitoring-strategy.md)**: Testing metrics integration
- **[🏗️ Architecture Overview](./00-overview.md)**: Testing strategy rationale

---

## 🎯 Testing Summary

Deze testing framework geeft je:

✅ **10 realistische business persona's**
✅ **500+ geautomatiseerde conversatie tests**
✅ **SPIN methodology validatie**
✅ **Real-time performance monitoring**
✅ **Continuous quality assurance**
✅ **Detailed failure analysis**
✅ **CI/CD integratie**

Het systeem draait automatisch en waarschuwt je direct als de AI agent prestaties dalen of nieuwe problemen ontstaan.

**Multi-Agent Support**: This testing framework validates all agent types in the **[Multi-Agent Architecture](./08-multi-agent-architecture.md)**, ensuring quality across healthcare, e-commerce, SaaS, and other specialized agents.