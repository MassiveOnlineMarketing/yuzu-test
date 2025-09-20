# AI Agent Integration

**Complete implementatie gids voor conversation AI agents met lead progression**

---

## 🎯 Overview

Dit document beschrijft hoe conversation AI agents geïntegreerd worden met het Lead Lifecycle Management systeem. Alle agents implementeren `ILeadProgressionCapable` voor automatische lead qualification en progressie.

---

## 🏗️ Base Agent Architecture

### Core Interface

```typescript
export interface ILeadProgressionCapable {
  /**
   * Evalueer en progresseer lead door lifecycle
   */
  evaluateLeadProgression(
    conversationId: ConversationId,
    analysis: MessageAnalysis
  ): Promise<ProgressionResult>;
}

export interface IConversationAgent {
  processMessage(request: ConversationRequest): Promise<ConversationResponse>;
  analyzeMessage(message: string, context?: ConversationContext): Promise<MessageAnalysis>;
  generateResponse(analysis: MessageAnalysis, context: ConversationContext): Promise<ResponseResult>;
}
```

### Message Analysis Structure

```typescript
export interface MessageAnalysis {
  // Intent classification
  intent: 'discovery' | 'qualification' | 'pricing_inquiry' | 'demo_request' | 'closing' | 'general_inquiry';
  confidence: number; // 0-100

  // Pain points discovered
  painPoints: Array<{
    category: string;
    description: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    confidence: number;
  }>;

  // Lead qualification data (BANT)
  leadData: {
    company?: string;
    budget?: string;
    timeline?: string;
    decisionMaker?: boolean;
    productInterest?: string[];
  };

  // Conversation metadata
  conversationLength: number;
  currentPhase?: 'situation' | 'problem' | 'implication' | 'need_payoff' | 'closing';

  // Company enrichment (optional)
  companyEnrichment?: CompanyEnrichment;

  // Additional insights
  buyingSignals?: BuyingSignal[];
  competitorMentions?: CompetitorMention[];
  objections?: Objection[];
}
```

### Progression Result

```typescript
export interface ProgressionResult {
  contactToLead?: {
    triggered: boolean;
    leadId?: string;
    reason: string;
    confidence: number;
  };
  leadToOpportunity?: {
    triggered: boolean;
    opportunityId?: string;
    reason: string;
    confidence: number;
    estimatedValue?: number;
  };
  statusUpdates?: Array<{
    entity: 'contact' | 'lead' | 'opportunity';
    field: string;
    oldValue: any;
    newValue: any;
    reason: string;
  }>;
}
```

---

## 🤖 BaseConversationAgent Implementation

### Abstract Base Class

```typescript
export abstract class BaseConversationAgent implements IConversationAgent, ILeadProgressionCapable {
  protected lifecycleService: LeadLifecycleService;
  protected contextService: IContextService;
  protected enrichmentService: IEnrichmentService;

  constructor(companyId: string, scoringProfile?: ScoringProfile) {
    this.lifecycleService = new LeadLifecycleService(db, companyId, scoringProfile);
    this.contextService = new ContextService(db);
    this.enrichmentService = new EnrichmentService();
  }

  // Abstract methods that must be implemented by specific agents
  abstract analyzeMessage(message: string, context?: ConversationContext): Promise<MessageAnalysis>;
  abstract generateResponse(analysis: MessageAnalysis, context: ConversationContext): Promise<ResponseResult>;

  /**
   * Main method that processes messages and handles lead progression
   */
  async processMessage(request: ConversationRequest): Promise<ConversationResponse> {
    const startTime = Date.now();

    try {
      // 1. Load conversation context
      const context = await this.contextService.loadContext(request.conversationId);

      // 2. Analyze incoming message
      const analysis = await this.analyzeMessage(request.message, context);

      // 3. Enrich with company data if available
      if (analysis.leadData.company && !analysis.companyEnrichment) {
        analysis.companyEnrichment = await this.enrichmentService.enrichCompany(
          analysis.leadData.company
        );
      }

      // 4. Generate response using agent-specific methodology
      const responseResult = await this.generateResponse(analysis, context);

      // 5. Evaluate lead progression
      const progressionResult = await this.evaluateLeadProgression(request.conversationId, analysis);

      // 6. Update conversation context
      await this.contextService.updateContext(request.conversationId, {
        lastMessage: request.message,
        lastResponse: responseResult.response,
        currentPhase: analysis.currentPhase,
        totalInteractions: (context?.totalInteractions || 0) + 1,
        progressionEvents: progressionResult,
        leadData: analysis.leadData,
        companyEnrichment: analysis.companyEnrichment
      });

      // 7. Log progression events
      await this.logProgressionEvents(request.conversationId, progressionResult);

      // 8. Return response with progression metadata
      return {
        conversationId: request.conversationId,
        message: responseResult.response,
        channel: request.channel,
        timestamp: new Date(),
        metadata: {
          agent: this.constructor.name.toLowerCase(),
          confidence: responseResult.confidence,
          currentPhase: analysis.currentPhase,
          progression: progressionResult,
          processingTime: Date.now() - startTime,
          leadScore: analysis.companyEnrichment
            ? this.lifecycleService.calculateLeadScore(this.convertToConversationAnalysis(context, analysis))
            : undefined
        }
      };
    } catch (error) {
      console.error('Error in BaseConversationAgent processMessage:', error);

      return {
        conversationId: request.conversationId,
        message: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment.",
        channel: request.channel,
        timestamp: new Date(),
        metadata: {
          agent: this.constructor.name.toLowerCase(),
          error: error.message,
          processingTime: Date.now() - startTime
        }
      };
    }
  }

  /**
   * Core lead progression evaluation logic
   */
  async evaluateLeadProgression(
    conversationId: ConversationId,
    analysis: MessageAnalysis
  ): Promise<ProgressionResult> {
    const context = await this.contextService.loadContext(conversationId);
    if (!context) {
      return {
        contactToLead: {
          triggered: false,
          reason: 'No conversation context found',
          confidence: 0
        }
      };
    }

    const result: ProgressionResult = {};
    const conversationAnalysis = this.convertToConversationAnalysis(context, analysis);

    // Check Contact → Lead progression
    if (!context.leadId) {
      const shouldBecomeLead = await this.lifecycleService.shouldProgressToLead(
        context.contactId,
        conversationAnalysis
      );

      if (shouldBecomeLead) {
        const lead = await this.lifecycleService.progressContactToLead(context.contactId, {
          source: 'conversation_ai',
          agentType: this.constructor.name,
          triggerEvent: analysis.intent,
          summary: `${analysis.intent} conversation with ${analysis.painPoints.length} pain points identified`,
          assignedTo: context.agentId,
          campaignId: context.campaignId,
          confidence: analysis.confidence,
          enrichmentData: analysis.companyEnrichment
        });

        result.contactToLead = {
          triggered: true,
          leadId: lead.id,
          reason: `Qualified through conversation: ${analysis.intent}`,
          confidence: analysis.confidence
        };

        // Update context with new lead ID
        context.leadId = lead.id;
      }
    }

    // Check Lead → Opportunity progression
    if (context.leadId) {
      const shouldBecomeOpportunity = await this.lifecycleService.shouldProgressToOpportunity(
        context.leadId,
        conversationAnalysis
      );

      if (shouldBecomeOpportunity) {
        const estimatedValue = this.estimateOpportunityValue(analysis);
        const expectedCloseDate = this.calculateExpectedCloseDate(analysis);

        const opportunity = await this.lifecycleService.progressLeadToOpportunity(context.leadId, {
          opportunityName: `${context.company || analysis.leadData.company} - AI Qualified`,
          description: `AI-qualified opportunity from ${this.constructor.name} conversation`,
          estimatedValue: estimatedValue,
          expectedCloseDate: expectedCloseDate,
          productInterest: analysis.leadData.productInterest || [],
          source: 'conversation_ai',
          agentType: this.constructor.name
        });

        result.leadToOpportunity = {
          triggered: true,
          opportunityId: opportunity.id,
          reason: `BANT qualified through conversation`,
          confidence: analysis.confidence,
          estimatedValue: opportunity.value
        };
      }
    }

    return result;
  }

  /**
   * Convert analysis to format expected by lifecycle service
   */
  private convertToConversationAnalysis(
    context: ConversationContext,
    analysis: MessageAnalysis
  ): ConversationAnalysis {
    return {
      intent: analysis.intent,
      confidence: analysis.confidence,
      painPoints: analysis.painPoints,
      leadData: analysis.leadData,
      companyEnrichment: analysis.companyEnrichment,
      conversationLength: context.totalInteractions || 0,
      currentPhase: analysis.currentPhase,
      buyingSignals: analysis.buyingSignals,
      competitorMentions: analysis.competitorMentions,
      objections: analysis.objections
    };
  }

  /**
   * Estimate opportunity value based on conversation analysis
   */
  private estimateOpportunityValue(analysis: MessageAnalysis): number {
    let baseValue = 10000; // Default base value

    // Budget-based estimation (most accurate)
    if (analysis.leadData.budget) {
      const budgetMatch = analysis.leadData.budget.match(/[\d,]+/);
      if (budgetMatch) {
        baseValue = parseInt(budgetMatch[0].replace(/,/g, ''));
      }
    }

    // Use lifecycle service for advanced valuation
    return this.lifecycleService.estimateOpportunityValue(
      this.convertToConversationAnalysis({} as ConversationContext, analysis)
    );
  }

  /**
   * Calculate expected close date based on analysis
   */
  private calculateExpectedCloseDate(analysis: MessageAnalysis): Date {
    const baseDate = new Date();
    let daysToAdd = 90; // Default 3 months

    // Timeline-based adjustment
    if (analysis.leadData.timeline) {
      const timeline = analysis.leadData.timeline.toLowerCase();
      if (timeline.includes('urgent') || timeline.includes('asap')) {
        daysToAdd = 30;
      } else if (timeline.includes('month')) {
        const monthMatch = timeline.match(/(\d+)\s*month/);
        if (monthMatch) {
          daysToAdd = parseInt(monthMatch[1]) * 30;
        }
      } else if (timeline.includes('quarter')) {
        daysToAdd = 90;
      } else if (timeline.includes('year')) {
        daysToAdd = 365;
      }
    }

    // Company size adjustment
    if (analysis.companyEnrichment?.employeeRange) {
      switch (analysis.companyEnrichment.employeeRange) {
        case 'startup':
        case 'small':
          daysToAdd *= 0.7; // Faster decision making
          break;
        case 'large':
        case 'enterprise':
          daysToAdd *= 1.5; // Slower enterprise sales
          break;
      }
    }

    baseDate.setDate(baseDate.getDate() + Math.round(daysToAdd));
    return baseDate;
  }

  /**
   * Log progression events for analytics and notifications
   */
  private async logProgressionEvents(
    conversationId: ConversationId,
    progressionResult: ProgressionResult
  ): Promise<void> {
    if (progressionResult.contactToLead?.triggered) {
      console.log('🎯 Contact progressed to Lead:', {
        conversationId,
        leadId: progressionResult.contactToLead.leadId,
        reason: progressionResult.contactToLead.reason,
        confidence: progressionResult.contactToLead.confidence,
        agent: this.constructor.name
      });

      // Send notification to sales team
      await this.notificationService?.sendLeadQualifiedNotification({
        leadId: progressionResult.contactToLead.leadId!,
        conversationId,
        agent: this.constructor.name,
        confidence: progressionResult.contactToLead.confidence
      });
    }

    if (progressionResult.leadToOpportunity?.triggered) {
      console.log('💰 Lead progressed to Opportunity:', {
        conversationId,
        opportunityId: progressionResult.leadToOpportunity.opportunityId,
        estimatedValue: progressionResult.leadToOpportunity.estimatedValue,
        reason: progressionResult.leadToOpportunity.reason,
        agent: this.constructor.name
      });

      // Send high-priority notification for opportunities
      await this.notificationService?.sendOpportunityCreatedNotification({
        opportunityId: progressionResult.leadToOpportunity.opportunityId!,
        conversationId,
        estimatedValue: progressionResult.leadToOpportunity.estimatedValue!,
        agent: this.constructor.name
      });
    }
  }
}
```

---

## 🎯 SpinSalesAgent Implementation

### SPIN Methodology Integration

```typescript
export class SpinSalesAgent extends BaseConversationAgent {
  private spinPhases = ['situation', 'problem', 'implication', 'need_payoff', 'closing'];

  constructor(companyId: string, scoringProfile?: ScoringProfile) {
    super(companyId, scoringProfile);
  }

  /**
   * Analyze message using SPIN methodology
   */
  async analyzeMessage(message: string, context?: ConversationContext): Promise<MessageAnalysis> {
    const analysis = await this.performNLPAnalysis(message, context);

    // Determine current SPIN phase
    const currentPhase = this.determineSpinPhase(analysis, context);

    // Extract BANT information based on current phase
    const bantData = this.extractBANTInformation(analysis, currentPhase);

    // Identify buying signals
    const buyingSignals = this.identifyBuyingSignals(analysis, message);

    // Detect competitor mentions
    const competitorMentions = this.detectCompetitorMentions(message);

    // Analyze objections
    const objections = this.analyzeObjections(message, context);

    return {
      intent: analysis.intent,
      confidence: analysis.confidence,
      painPoints: analysis.painPoints,
      leadData: bantData,
      conversationLength: (context?.totalInteractions || 0) + 1,
      currentPhase: currentPhase,
      buyingSignals,
      competitorMentions,
      objections
    };
  }

  /**
   * Generate SPIN-based response
   */
  async generateResponse(analysis: MessageAnalysis, context: ConversationContext): Promise<ResponseResult> {
    const currentPhase = analysis.currentPhase || 'situation';
    let response: string;
    let confidence: number;

    switch (currentPhase) {
      case 'situation':
        response = await this.generateSituationQuestions(analysis, context);
        confidence = 85;
        break;

      case 'problem':
        response = await this.generateProblemQuestions(analysis, context);
        confidence = 88;
        break;

      case 'implication':
        response = await this.generateImplicationQuestions(analysis, context);
        confidence = 90;
        break;

      case 'need_payoff':
        response = await this.generateNeedPayoffQuestions(analysis, context);
        confidence = 92;
        break;

      case 'closing':
        response = await this.generateClosingResponse(analysis, context);
        confidence = 95;
        break;

      default:
        response = await this.generateGenericResponse(analysis, context);
        confidence = 80;
    }

    return {
      response,
      confidence,
      nextPhase: this.determineNextPhase(currentPhase, analysis),
      suggestedActions: this.suggestNextActions(analysis, currentPhase)
    };
  }

  /**
   * Determine current SPIN phase based on conversation analysis
   */
  private determineSpinPhase(analysis: any, context?: ConversationContext): string {
    // Early conversation - gather situation
    if (!context || context.totalInteractions < 3) {
      return 'situation';
    }

    // If we have company info but no pain points - explore problems
    if (analysis.leadData.company && analysis.painPoints.length === 0) {
      return 'problem';
    }

    // If we have pain points but no buying signals - discuss implications
    if (analysis.painPoints.length > 0 && !analysis.buyingSignals?.length) {
      return 'implication';
    }

    // If we have strong pain points and some buying intent - need payoff
    if (analysis.painPoints.some(p => p.severity === 'high' || p.severity === 'critical') &&
        (analysis.intent === 'demo_request' || analysis.intent === 'pricing_inquiry')) {
      return 'need_payoff';
    }

    // If BANT criteria are being discussed - closing
    if (analysis.leadData.budget || analysis.leadData.timeline || analysis.leadData.decisionMaker) {
      return 'closing';
    }

    return 'situation';
  }

  /**
   * Extract BANT information based on current phase
   */
  private extractBANTInformation(analysis: any, currentPhase: string): any {
    const bantData: any = {};

    // Extract company information
    const companyMatch = analysis.text?.match(/(?:work at|company|organization|business)\s+(.+?)(?:\.|,|$)/i);
    if (companyMatch) {
      bantData.company = companyMatch[1].trim();
    }

    // Extract budget information
    const budgetPatterns = [
      /budget.*?(\$|\€|£)?\s*([\d,]+)/i,
      /(\$|\€|£)\s*([\d,]+).*?budget/i,
      /spend.*?(\$|\€|£)?\s*([\d,]+)/i,
      /allocated.*?(\$|\€|£)?\s*([\d,]+)/i
    ];

    for (const pattern of budgetPatterns) {
      const match = analysis.text?.match(pattern);
      if (match) {
        const currency = match[1] || '€';
        const amount = match[2].replace(/,/g, '');
        bantData.budget = `${currency}${amount}`;
        break;
      }
    }

    // Extract timeline information
    const timelinePatterns = [
      /need.*?by\s+(.+?)(?:\.|,|$)/i,
      /timeline.*?(\d+\s*(?:days?|weeks?|months?|years?))/i,
      /urgent|asap|immediate/i,
      /this\s+(week|month|quarter|year)/i
    ];

    for (const pattern of timelinePatterns) {
      const match = analysis.text?.match(pattern);
      if (match) {
        bantData.timeline = match[1] || match[0];
        break;
      }
    }

    // Detect decision maker authority
    const authorityPatterns = [
      /i\s+make\s+the\s+decision/i,
      /i\s+decide/i,
      /my\s+decision/i,
      /i\s+choose/i,
      /i'm\s+responsible\s+for/i,
      /ceo|cto|cfo|founder|owner|director|manager/i
    ];

    for (const pattern of authorityPatterns) {
      if (analysis.text?.match(pattern)) {
        bantData.decisionMaker = true;
        break;
      }
    }

    return bantData;
  }

  /**
   * Identify buying signals in the conversation
   */
  private identifyBuyingSignals(analysis: any, message: string): BuyingSignal[] {
    const signals: BuyingSignal[] = [];
    const text = message.toLowerCase();

    // Budget mentioned
    if (text.match(/budget|cost|price|spend|invest|afford/)) {
      signals.push({
        type: 'budget_mentioned',
        description: 'Budget or pricing discussions initiated',
        strength: 'medium',
        discoveredAt: new Date(),
        confidence: 80
      });
    }

    // Timeline discussed
    if (text.match(/when|timeline|deadline|urgent|soon|schedule/)) {
      signals.push({
        type: 'timeline_discussed',
        description: 'Timeline or urgency mentioned',
        strength: 'medium',
        discoveredAt: new Date(),
        confidence: 75
      });
    }

    // Demo requested
    if (text.match(/demo|demonstration|show|see.*product|trial/)) {
      signals.push({
        type: 'demo_requested',
        description: 'Product demonstration requested',
        strength: 'strong',
        discoveredAt: new Date(),
        confidence: 90
      });
    }

    // Decision maker identified
    if (text.match(/i\s+decide|my\s+decision|i\s+choose|i'm\s+responsible/)) {
      signals.push({
        type: 'decision_maker_identified',
        description: 'Decision making authority confirmed',
        strength: 'strong',
        discoveredAt: new Date(),
        confidence: 85
      });
    }

    return signals;
  }

  /**
   * Generate situation questions (SPIN Phase 1)
   */
  private async generateSituationQuestions(analysis: MessageAnalysis, context: ConversationContext): Promise<string> {
    const questions = [
      "Tell me about your current setup - what tools are you using now?",
      "How is your team currently handling this process?",
      "What's your role in the organization?",
      "How many people are involved in this process?",
      "What does your current workflow look like?"
    ];

    // Choose question based on what we don't know yet
    if (!analysis.leadData.company) {
      return "What company are you with?";
    }

    if (!context.totalInteractions || context.totalInteractions < 2) {
      return "Tell me about your current setup - what tools or processes are you using now?";
    }

    return questions[Math.floor(Math.random() * questions.length)];
  }

  /**
   * Generate problem questions (SPIN Phase 2)
   */
  private async generateProblemQuestions(analysis: MessageAnalysis, context: ConversationContext): Promise<string> {
    const problemQuestions = [
      "What challenges are you facing with your current solution?",
      "Are there any issues or bottlenecks in your current process?",
      "What's not working well with your existing setup?",
      "Where do you see room for improvement?",
      "What's causing the biggest headaches for your team?"
    ];

    return problemQuestions[Math.floor(Math.random() * problemQuestions.length)];
  }

  /**
   * Generate implication questions (SPIN Phase 3)
   */
  private async generateImplicationQuestions(analysis: MessageAnalysis, context: ConversationContext): Promise<string> {
    if (analysis.painPoints.length > 0) {
      const painPoint = analysis.painPoints[0];
      const implications = [
        `How is the ${painPoint.category} issue affecting your team's productivity?`,
        `What's the cost impact of the ${painPoint.category} challenges you mentioned?`,
        `How much time does your team spend dealing with these ${painPoint.category} issues?`,
        `What happens if these ${painPoint.category} problems aren't resolved?`
      ];

      return implications[Math.floor(Math.random() * implications.length)];
    }

    return "What's the impact of these challenges on your business goals?";
  }

  /**
   * Generate need-payoff questions (SPIN Phase 4)
   */
  private async generateNeedPayoffQuestions(analysis: MessageAnalysis, context: ConversationContext): Promise<string> {
    const needPayoffQuestions = [
      "How valuable would it be to solve these challenges?",
      "What would it mean for your team if we could eliminate these issues?",
      "How much time could you save with the right solution?",
      "What would be the ROI of fixing these problems?",
      "How would solving this impact your overall business objectives?"
    ];

    return needPayoffQuestions[Math.floor(Math.random() * needPayoffQuestions.length)];
  }

  /**
   * Generate closing response (SPIN Phase 5)
   */
  private async generateClosingResponse(analysis: MessageAnalysis, context: ConversationContext): Promise<string> {
    const closingResponses = [
      "Based on what you've shared, I think we can help. Would you like to see a demo of how our solution addresses these specific challenges?",
      "It sounds like there's a strong fit here. What would be the best next step?",
      "Given your timeline and requirements, I'd love to show you how we can solve these exact problems. When would be a good time for a demo?",
      "I understand your challenges and timeline. Let me show you how we've helped similar companies. Can we schedule a 15-minute demo?"
    ];

    return closingResponses[Math.floor(Math.random() * closingResponses.length)];
  }

  /**
   * Suggest next actions based on analysis
   */
  private suggestNextActions(analysis: MessageAnalysis, currentPhase: string): string[] {
    const actions: string[] = [];

    if (currentPhase === 'closing' && analysis.leadData.timeline) {
      actions.push('Schedule demo');
      actions.push('Send pricing information');
    }

    if (analysis.painPoints.length > 2) {
      actions.push('Prepare case study');
      actions.push('Involve solution engineer');
    }

    if (analysis.leadData.budget) {
      actions.push('Prepare custom proposal');
    }

    return actions;
  }
}
```

---

## 🏥 HealthcareAgent Implementation

### Compliance-Focused Conversation

```typescript
export class HealthcareAgent extends BaseConversationAgent {
  constructor(companyId: string) {
    super(companyId, HEALTHCARE_FOCUSED_PROFILE);
  }

  async analyzeMessage(message: string, context?: ConversationContext): Promise<MessageAnalysis> {
    const analysis = await this.performNLPAnalysis(message, context);

    // Healthcare-specific pain point detection
    const healthcarePainPoints = this.detectHealthcarePainPoints(message);

    // Compliance requirements detection
    const complianceRequirements = this.detectComplianceRequirements(message);

    // Patient safety concerns
    const patientSafetyConcerns = this.detectPatientSafetyConcerns(message);

    return {
      ...analysis,
      painPoints: [...analysis.painPoints, ...healthcarePainPoints],
      complianceRequirements,
      patientSafetyConcerns,
      currentPhase: this.determineHealthcarePhase(analysis, context)
    };
  }

  private detectHealthcarePainPoints(message: string): PainPoint[] {
    const painPoints: PainPoint[] = [];
    const text = message.toLowerCase();

    // HIPAA compliance issues
    if (text.match(/hipaa|privacy|patient.*data|phi|protected.*health/)) {
      painPoints.push({
        category: 'compliance',
        description: 'HIPAA compliance and patient data privacy concerns',
        severity: 'critical',
        confidence: 90
      });
    }

    // Integration with EMR systems
    if (text.match(/emr|ehr|epic|cerner|integration|medical.*record/)) {
      painPoints.push({
        category: 'integration',
        description: 'EMR/EHR system integration challenges',
        severity: 'high',
        confidence: 85
      });
    }

    // Patient workflow efficiency
    if (text.match(/patient.*flow|workflow|appointment|scheduling|efficiency/)) {
      painPoints.push({
        category: 'efficiency',
        description: 'Patient workflow and scheduling inefficiencies',
        severity: 'medium',
        confidence: 80
      });
    }

    return painPoints;
  }

  async generateResponse(analysis: MessageAnalysis, context: ConversationContext): Promise<ResponseResult> {
    // Healthcare-specific response generation
    const phase = analysis.currentPhase || 'discovery';

    if (phase === 'compliance_assessment') {
      return this.generateComplianceQuestions(analysis, context);
    }

    if (phase === 'integration_discussion') {
      return this.generateIntegrationQuestions(analysis, context);
    }

    // Default to SPIN methodology with healthcare context
    return super.generateResponse(analysis, context);
  }

  private async generateComplianceQuestions(analysis: MessageAnalysis, context: ConversationContext): Promise<ResponseResult> {
    const questions = [
      "What compliance frameworks do you need to adhere to - HIPAA, HITECH, or others?",
      "How do you currently handle patient data security and access controls?",
      "What's your experience been with compliance audits?",
      "Are there specific security requirements your IT department has outlined?"
    ];

    return {
      response: questions[Math.floor(Math.random() * questions.length)],
      confidence: 90,
      nextPhase: 'integration_discussion',
      suggestedActions: ['Prepare HIPAA compliance documentation', 'Schedule security review']
    };
  }
}
```

---

## 🚀 DeveloperToolsAgent Implementation

### Tech-Focused Conversation

```typescript
export class DeveloperToolsAgent extends BaseConversationAgent {
  constructor(companyId: string) {
    super(companyId, DEVELOPER_TOOLS_PROFILE);
  }

  async analyzeMessage(message: string, context?: ConversationContext): Promise<MessageAnalysis> {
    const analysis = await this.performNLPAnalysis(message, context);

    // Tech stack detection
    const techStack = this.detectTechStack(message);

    // Development pain points
    const devPainPoints = this.detectDeveloperPainPoints(message);

    // Integration requirements
    const integrationNeeds = this.detectIntegrationNeeds(message);

    return {
      ...analysis,
      painPoints: [...analysis.painPoints, ...devPainPoints],
      techStack,
      integrationNeeds,
      currentPhase: this.determineDeveloperPhase(analysis, context)
    };
  }

  private detectTechStack(message: string): string[] {
    const techKeywords = [
      'react', 'vue', 'angular', 'node', 'python', 'go', 'rust', 'java',
      'aws', 'gcp', 'azure', 'kubernetes', 'docker',
      'github', 'gitlab', 'jenkins', 'ci/cd'
    ];

    const detectedTech: string[] = [];
    const text = message.toLowerCase();

    for (const tech of techKeywords) {
      if (text.includes(tech)) {
        detectedTech.push(tech);
      }
    }

    return detectedTech;
  }

  private detectDeveloperPainPoints(message: string): PainPoint[] {
    const painPoints: PainPoint[] = [];
    const text = message.toLowerCase();

    // Deployment and CI/CD issues
    if (text.match(/deploy|deployment|ci\/cd|pipeline|build/)) {
      painPoints.push({
        category: 'deployment',
        description: 'Deployment and CI/CD pipeline challenges',
        severity: 'high',
        confidence: 85
      });
    }

    // Code quality and review processes
    if (text.match(/code.*review|quality|testing|bugs|technical.*debt/)) {
      painPoints.push({
        category: 'code_quality',
        description: 'Code quality and review process issues',
        severity: 'medium',
        confidence: 80
      });
    }

    // Developer productivity
    if (text.match(/productivity|slow|inefficient|workflow|tool.*switching/)) {
      painPoints.push({
        category: 'productivity',
        description: 'Developer productivity and workflow inefficiencies',
        severity: 'high',
        confidence: 85
      });
    }

    return painPoints;
  }

  async generateResponse(analysis: MessageAnalysis, context: ConversationContext): Promise<ResponseResult> {
    const phase = analysis.currentPhase || 'tech_discovery';

    if (phase === 'tech_discovery') {
      return this.generateTechStackQuestions(analysis, context);
    }

    if (phase === 'integration_planning') {
      return this.generateIntegrationQuestions(analysis, context);
    }

    // Default to SPIN with developer context
    return super.generateResponse(analysis, context);
  }

  private async generateTechStackQuestions(analysis: MessageAnalysis, context: ConversationContext): Promise<ResponseResult> {
    const questions = [
      "What's your current tech stack? Are you using React, Vue, Angular, or something else?",
      "How do you handle deployments currently? Any CI/CD pipelines in place?",
      "What development tools is your team using for code review and collaboration?",
      "Are you using any containerization like Docker or orchestration like Kubernetes?"
    ];

    return {
      response: questions[Math.floor(Math.random() * questions.length)],
      confidence: 90,
      nextPhase: 'integration_planning',
      suggestedActions: ['Prepare technical demo', 'Schedule engineering call']
    };
  }
}
```

---

## 📊 Agent Performance Monitoring

### Agent Metrics

```typescript
interface AgentMetrics {
  // Conversation performance
  averageConversationLength: number;
  averageResponseTime: number;
  conversationCompletionRate: number;

  // Lead progression performance
  contactToLeadConversionRate: number;
  leadToOpportunityConversionRate: number;
  averageLeadScore: number;
  averageOpportunityValue: number;

  // Agent-specific metrics
  spinPhaseProgression?: {
    situationToProblems: number;
    problemsToImplications: number;
    implicationsToNeedPayoff: number;
    needPayoffToClosing: number;
  };

  complianceDetectionRate?: number; // For healthcare agents
  techStackDetectionRate?: number;  // For developer tools agents
}
```

### Performance Tracking

```typescript
export class AgentPerformanceTracker {
  async trackAgentInteraction(
    agentType: string,
    conversationId: string,
    analysis: MessageAnalysis,
    progressionResult: ProgressionResult
  ): Promise<void> {
    await this.db.agentMetrics.create({
      agentType,
      conversationId,
      timestamp: new Date(),
      intent: analysis.intent,
      confidence: analysis.confidence,
      painPointsDetected: analysis.painPoints.length,
      leadScoreCalculated: analysis.leadScore,
      progressionTriggered: !!(progressionResult.contactToLead?.triggered || progressionResult.leadToOpportunity?.triggered),
      responseTime: analysis.processingTime
    });
  }

  async generateAgentReport(agentType: string, timeframe: string): Promise<AgentMetrics> {
    // Generate comprehensive performance report
    // Implementation details...
  }
}
```

---

## 🔧 Agent Configuration

### Environment-Specific Profiles

```typescript
// Development environment - lower thresholds for testing
const DEV_ENTERPRISE_PROFILE = {
  ...ENTERPRISE_FOCUSED_PROFILE,
  customWeights: {
    ...ENTERPRISE_FOCUSED_PROFILE.customWeights,
    // Lower minimum scores for easier testing
    companySize: { startup: 10, small: 15, medium: 20, large: 25, enterprise: 30 }
  }
};

// Production environment - stricter qualification
const PROD_ENTERPRISE_PROFILE = {
  ...ENTERPRISE_FOCUSED_PROFILE,
  customWeights: {
    ...ENTERPRISE_FOCUSED_PROFILE.customWeights,
    // Higher minimum scores for quality leads
    companySize: { startup: 2, small: 5, medium: 10, large: 20, enterprise: 30 }
  }
};
```

### Multi-Tenant Agent Factory

```typescript
export class AgentFactory {
  static createAgent(
    agentType: 'spin-sales' | 'healthcare' | 'developer-tools' | 'general',
    companyId: string,
    config?: AgentConfig
  ): BaseConversationAgent {
    const scoringProfile = this.getScoringProfile(agentType, config);

    switch (agentType) {
      case 'spin-sales':
        return new SpinSalesAgent(companyId, scoringProfile);
      case 'healthcare':
        return new HealthcareAgent(companyId);
      case 'developer-tools':
        return new DeveloperToolsAgent(companyId);
      default:
        return new GeneralConversationAgent(companyId, scoringProfile);
    }
  }

  private static getScoringProfile(agentType: string, config?: AgentConfig): ScoringProfile {
    // Return appropriate scoring profile based on agent type and configuration
    // Implementation details...
  }
}
```

---

## 🚀 Next Steps

1. **Sales Intelligence** - Review [Sales Intelligence](06-sales-intelligence.md)
2. **Examples** - Study [Practical Examples](07-examples.md)
3. **Implementation** - Check [Implementation Guide](09-implementation-guide.md)

---

**Continue to:** [Sales Intelligence →](06-sales-intelligence.md)