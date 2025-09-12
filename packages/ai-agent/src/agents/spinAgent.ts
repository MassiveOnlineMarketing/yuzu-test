import { generateObject, generateText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';
import { 
  LeadContext, 
  BusinessContext, 
  ChannelType, 
  SpinPhase
} from '../types';
import { 
  saveContext, 
  loadContext, 
  addPainPoint, 
  addObjection, 
  addConversationMessage,
  updateLeadData 
} from '../persistence/contextStore';
import { ChannelFormatter } from '../channels/formatter';
import { StatusManager } from '../lib/statusManager';
import { logger } from '../lib/logger';

const ContextAnalysisSchema = z.object({
  painPoints: z.array(z.object({
    category: z.enum(['operational', 'financial', 'strategic', 'technical', 'compliance', 'other']),
    description: z.string(),
    severity: z.enum(['low', 'medium', 'high', 'critical']),
    impact: z.string().optional()
  })),
  objections: z.array(z.object({
    type: z.enum(['price', 'timing', 'authority', 'need', 'competition', 'other']),
    description: z.string(),
    response: z.string().optional(),
    resolved: z.boolean().default(false)
  })),
  leadDataUpdates: z.object({
    name: z.string().optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    company: z.string().optional(),
    position: z.string().optional(),
    industry: z.string().optional(),
    companySize: z.string().optional(),
    budget: z.string().optional(),
    timeline: z.string().optional(),
    decisionMaker: z.boolean().optional()
  }),
  nextPhase: z.enum(['situation', 'problem', 'implication', 'need_payoff', 'closing']).optional(),
  confidence: z.number().min(0).max(100)
});

const StatusProgressionSchema = z.object({
  recommendedStatus: z.enum(['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost', 'nurture']).optional(),
  recommendedPhase: z.enum(['situation', 'problem', 'implication', 'need_payoff', 'closing']).optional(),
  statusReason: z.string().optional(),
  phaseReason: z.string().optional(),
  qualificationAssessment: z.object({
    budget: z.enum(['unknown', 'low', 'medium', 'high']),
    authority: z.enum(['unknown', 'influencer', 'decision_maker', 'gatekeeper']),
    need: z.enum(['none', 'low', 'medium', 'high', 'critical']),
    timeline: z.enum(['unknown', 'no_urgency', 'future', 'near_term', 'immediate']),
    overall_score: z.number().min(0).max(100)
  }),
  nextActions: z.array(z.string()).optional(),
  confidence: z.number().min(0).max(100)
});

export class SpinSalesAgent {
  private businessContext: BusinessContext;
  private model = openai('gpt-4o');

  constructor(businessContext: BusinessContext) {
    this.businessContext = businessContext;
  }

  async processMessage(
    leadId: string, 
    message: string, 
    channel: ChannelType
  ): Promise<string> {
    const startTime = Date.now();
    
    try {
      logger.info('Processing message', { 
        messageLength: message.length, 
        channel 
      }, { 
        leadId, 
        action: 'message_process_start' 
      });

      let context = await loadContext(leadId);
      
      if (!context) {
        context = await this.createNewLeadContext(leadId, channel);
      }

      console.log('Loaded context:', context);

      await addConversationMessage(leadId, 'user', message, channel);

      // Analyze message with fallback
      let contextAnalysis: z.infer<typeof ContextAnalysisSchema>;
      try {
        contextAnalysis = await this.analyzeMessage(context, message);
      } catch (error) {
        logger.warn('Message analysis failed, using basic fallback', {
          error: String(error)
        }, {
          leadId,
          action: 'analysis_fallback'
        });
        
        contextAnalysis = {
          painPoints: [],
          objections: [],
          leadDataUpdates: {},
          nextPhase: undefined,
          confidence: 30
        };
      }
      
      await this.updateContextFromAnalysis(leadId, contextAnalysis);
      
      context = await loadContext(leadId);
      if (!context) {
        throw new Error('Context lost after updates');
      }

      // Generate response with fallback
      let response: string;
      try {
        response = await this.generateResponse(context, message, channel);
      } catch (error) {
        logger.warn('Response generation failed, using fallback', {
          error: String(error)
        }, {
          leadId,
          action: 'response_fallback'
        });
        
        response = this.getFallbackResponse(context, channel);
      }
      
      await addConversationMessage(leadId, 'assistant', response, channel);

      // AI-driven progression analysis
      try {
        const progressionAnalysis = await this.analyzeStatusProgression(context, message);
        
        logger.debug('AI progression analysis', {
          currentStatus: context.status,
          currentPhase: context.currentPhase,
          recommendedStatus: progressionAnalysis.recommendedStatus,
          recommendedPhase: progressionAnalysis.recommendedPhase,
          statusReason: progressionAnalysis.statusReason,
          phaseReason: progressionAnalysis.phaseReason,
          qualificationAssessment: progressionAnalysis.qualificationAssessment,
          confidence: progressionAnalysis.confidence
        }, {
          leadId,
          action: 'ai_progression_analysis'
        });

        // Apply AI-recommended phase progression
        if (progressionAnalysis.recommendedPhase && 
            progressionAnalysis.recommendedPhase !== context.currentPhase &&
            progressionAnalysis.confidence >= 70) {
          
          if (StatusManager.canTransitionPhase(context.currentPhase, progressionAnalysis.recommendedPhase)) {
            await StatusManager.transitionPhase(leadId, progressionAnalysis.recommendedPhase, 
              progressionAnalysis.phaseReason || 'AI-recommended phase transition');
            
            logger.info('AI-progressed SPIN phase', {
              newPhase: progressionAnalysis.recommendedPhase,
              reason: progressionAnalysis.phaseReason,
              confidence: progressionAnalysis.confidence
            }, {
              leadId,
              action: 'ai_phase_progression'
            });
          }
        }
        
        // Apply AI-recommended status progression
        if (progressionAnalysis.recommendedStatus && 
            progressionAnalysis.recommendedStatus !== context.status &&
            progressionAnalysis.confidence >= 75) {
          
          if (StatusManager.canTransitionStatus(context.status, progressionAnalysis.recommendedStatus)) {
            await StatusManager.transitionStatus(leadId, progressionAnalysis.recommendedStatus, 
              progressionAnalysis.statusReason || 'AI-recommended status transition');
            
            logger.info('AI-progressed lead status', {
              newStatus: progressionAnalysis.recommendedStatus,
              reason: progressionAnalysis.statusReason,
              confidence: progressionAnalysis.confidence
            }, {
              leadId,
              action: 'ai_status_progression'
            });
          }
        }
        
        // Update qualification score based on AI assessment
        if (progressionAnalysis.qualificationAssessment) {
          const updatedContext = await loadContext(leadId);
          if (updatedContext) {
            updatedContext.qualificationScore = progressionAnalysis.qualificationAssessment.overall_score;
            await saveContext(updatedContext);
          }
        }
        
      } catch (error) {
        logger.warn('AI progression analysis failed, falling back to rule-based', {
          error: String(error)
        }, {
          leadId,
          action: 'ai_progression_fallback'
        });
        
        // Fallback to the old rule-based system
        const progressionSuggestion = StatusManager.shouldAutoProgress(context);
        if (progressionSuggestion.phase) {
          await StatusManager.transitionPhase(leadId, progressionSuggestion.phase, progressionSuggestion.reason);
        }
        if (progressionSuggestion.status) {
          await StatusManager.transitionStatus(leadId, progressionSuggestion.status, progressionSuggestion.reason);
        }
      }

      logger.performance('Message processed successfully', startTime, {}, {
        leadId,
        action: 'message_process_complete'
      });

      return response;

    } catch (error) {
      logger.error('Critical error processing message', { 
        leadId, 
        channel, 
        error: String(error),
        stack: error instanceof Error ? error.stack : undefined
      }, {
        leadId,
        action: 'message_process_error',
        duration: Date.now() - startTime
      });
      
      return this.getErrorResponse(channel);
    }
  }

  private async createNewLeadContext(leadId: string, channel: ChannelType): Promise<LeadContext> {
    const now = new Date();
    const newContext: LeadContext = {
      id: leadId,
      leadData: {
        id: leadId,
        createdAt: now,
        updatedAt: now
      },
      status: 'new',
      currentPhase: 'situation',
      channel,
      conversationHistory: [],
      painPoints: [],
      objections: [],
      businessContext: this.businessContext.companyName,
      lastInteraction: now,
      createdAt: now,
      updatedAt: now
    };

    await saveContext(newContext);
    logger.info('Created new lead context', { leadId, channel });
    return newContext;
  }

  private async analyzeMessage(context: LeadContext, message: string): Promise<z.infer<typeof ContextAnalysisSchema>> {
    const systemPrompt = `
You are analyzing a sales conversation to extract important information.

IMPORTANT: You MUST return a valid JSON object that matches the exact schema, even if no information is found.

Business Context:
- Company: ${this.businessContext.companyName}
- Industry: ${this.businessContext.industry}
- Value Prop: ${this.businessContext.valueProposition}

Current Lead Context:
- Status: ${context.status}
- SPIN Phase: ${context.currentPhase}
- Existing Pain Points: ${context.painPoints.length}
- Existing Objections: ${context.objections.length}

From the user's message, identify:
1. Pain points (operational, financial, strategic, technical, compliance, other)
2. Objections (price, timing, authority, need, competition, other)
3. Lead data updates (name, email, phone, company, position, industry, companySize, budget, timeline, decisionMaker)
4. Whether we should progress to the next SPIN phase
5. Your confidence level in this analysis (0-100)

If no information is found for a field, use empty arrays or undefined values.
Always provide a confidence score between 0-100.

Only extract information explicitly mentioned or strongly implied in the message.
`;

    try {
      const result = await generateObject({
        model: this.model,
        system: systemPrompt,
        prompt: `User message: "${message}"`,
        schema: ContextAnalysisSchema,
      });

      return result.object;
    } catch (error) {
      logger.warn('AI schema validation failed, using fallback analysis', {
        error: String(error),
        message: message.substring(0, 100)
      }, {
        leadId: context.id,
        action: 'schema_fallback'
      });

      // Fallback: return minimal valid schema
      return {
        painPoints: [],
        objections: [],
        leadDataUpdates: {},
        nextPhase: undefined,
        confidence: 50
      };
    }
  }

  private async analyzeStatusProgression(context: LeadContext, message: string): Promise<z.infer<typeof StatusProgressionSchema>> {
    const systemPrompt = `
You are an expert sales AI analyzing a conversation to determine the optimal lead status and SPIN phase progression.

IMPORTANT: You MUST return a valid JSON object that matches the exact schema.

Current Context:
- Lead Status: ${context.status}
- SPIN Phase: ${context.currentPhase}
- Conversation Length: ${context.conversationHistory.length}
- Pain Points: ${context.painPoints.length} (${context.painPoints.map(p => `${p.severity} ${p.category}`).join(', ')})
- Objections: ${context.objections.length} (${context.objections.map(o => o.type).join(', ')})
- Current Qualification Score: ${context.qualificationScore || 0}

Lead Data Available:
- Company: ${context.leadData.company || 'unknown'}
- Position: ${context.leadData.position || 'unknown'}
- Budget Info: ${context.leadData.budget ? 'provided' : 'unknown'}
- Timeline: ${context.leadData.timeline || 'unknown'}
- Decision Maker: ${context.leadData.decisionMaker ? 'confirmed' : 'unknown'}

Conversation History (last 3 messages):
${context.conversationHistory.slice(-3).map(msg => 
  `${msg.role}: ${msg.content.substring(0, 150)}...`
).join('\n')}

TASK: Based on this conversation context and the latest message, analyze:

1. Should we progress the lead STATUS? Consider:
   - new → contacted (after meaningful engagement)
   - contacted → qualified (sufficient BANT information gathered)
   - qualified → proposal (strong need identified, ready for solution)
   - proposal → negotiation (objections raised, discussing terms)
   - Any status to closed_won/closed_lost/nurture as appropriate

2. Should we progress the SPIN PHASE? Consider:
   - situation → problem (enough situational info, problems emerging)
   - problem → implication (problems identified, need to explore impact)
   - implication → need_payoff (impact understood, ready for benefits)
   - need_payoff → closing (benefits established, ready for next steps)

3. Assess BANT qualification:
   - Budget: unknown/low/medium/high
   - Authority: unknown/influencer/decision_maker/gatekeeper  
   - Need: none/low/medium/high/critical
   - Timeline: unknown/no_urgency/future/near_term/immediate

4. Provide your confidence level (0-100) for these recommendations.

Only recommend changes if there's clear evidence from the conversation. When in doubt, maintain current status/phase.
`;

    try {
      const result = await generateObject({
        model: this.model,
        system: systemPrompt,
        prompt: `Latest user message: "${message}"

Analyze this message in context and provide your assessment of where this lead should be in the sales process.`,
        schema: StatusProgressionSchema,
      });

      return result.object;
    } catch (error) {
      logger.warn('AI status progression analysis failed, using minimal fallback', {
        error: String(error),
        message: message.substring(0, 100)
      }, {
        leadId: context.id,
        action: 'status_progression_fallback'
      });

      // Fallback: return minimal valid schema with low confidence
      return {
        recommendedStatus: undefined,
        recommendedPhase: undefined,
        statusReason: undefined,
        phaseReason: undefined,
        qualificationAssessment: {
          budget: 'unknown',
          authority: 'unknown',
          need: 'low',
          timeline: 'unknown',
          overall_score: context.qualificationScore || 0
        },
        nextActions: [],
        confidence: 0
      };
    }
  }

  private async updateContextFromAnalysis(leadId: string, analysis: z.infer<typeof ContextAnalysisSchema>) {
    for (const painPoint of analysis.painPoints) {
      await addPainPoint(leadId, painPoint);
    }

    for (const objection of analysis.objections) {
      await addObjection(leadId, objection);
    }

    const leadDataKeys = Object.keys(analysis.leadDataUpdates) as Array<keyof typeof analysis.leadDataUpdates>;
    const hasUpdates = leadDataKeys.some(key => analysis.leadDataUpdates[key] !== undefined);
    
    if (hasUpdates) {
      await updateLeadData(leadId, analysis.leadDataUpdates);
    }

    if (analysis.nextPhase) {
      await StatusManager.transitionPhase(leadId, analysis.nextPhase, 'AI-suggested phase progression');
    }
  }

  private async generateResponse(context: LeadContext, message: string, channel: ChannelType): Promise<string> {
    const formatter = new ChannelFormatter(channel);
    const channelPrompt = formatter.getSystemPrompt();

    const conversationContext = this.buildConversationContext(context);
    const spinPrompt = this.getSpinPhasePrompt(context.currentPhase);
    const businessPrompt = this.getBusinessContextPrompt();
    const contextPrompt = this.getLeadContextPrompt(context);

    const systemPrompt = `<role>
You are an expert sales representative for ${this.businessContext.companyName} using the SPIN methodology.
</role>

<channel_context>
${channelPrompt}
</channel_context>

<business_context>
${businessPrompt}
</business_context>

<lead_context>
${contextPrompt}
</lead_context>

<conversation_history>
${conversationContext}
</conversation_history>

<current_spin_phase>
${spinPrompt}
</current_spin_phase>

<critical_instructions>
**VERY IMPORTANT - CONVERSATION CONTINUITY:**
- NEVER ask questions that have already been answered in the conversation history
- ALWAYS build on previous information shared by the prospect
- If they've already explained their situation/problems, acknowledge that and move forward
- Reference specific details they mentioned to show you're listening

**SPIN PHASE AWARENESS:**
- Current phase: ${context.currentPhase.toUpperCase()}
- Don't regress to earlier phases unless absolutely necessary
- If in CLOSING phase and they ask about price/costs, provide specific pricing information

**OBJECTION HANDLING:**
${context.objections.length > 0 ? 
  `Active objections to address: ${context.objections.map(o => `${o.type} - ${o.description}`).join(', ')}` :
  'No active objections'
}

**PAIN POINTS TO LEVERAGE:**
${context.painPoints.length > 0 ? 
  `Known pain points: ${context.painPoints.map(p => `${p.severity} ${p.category} - ${p.description}`).join(', ')}` :
  'No pain points identified yet'
}
</critical_instructions>

<response_guidelines>
- Keep responses natural and conversational for ${channel}
- Be helpful and consultative, not pushy
- Use specific business context naturally
- Progress the conversation toward next logical step
- If they ask for pricing, provide it - don't deflect
- Acknowledge and build on what they've already shared
</response_guidelines>`;

    const result = await generateText({
      model: this.model,
      system: systemPrompt,
      prompt: `User's latest message: "${message}"

Based on the conversation history and current context, provide an appropriate response that moves the sales process forward naturally.`,
    });

    return formatter.formatMessage(result.text);
  }

  private buildConversationContext(context: LeadContext): string {
    if (context.conversationHistory.length === 0) {
      return "No previous conversation history.";
    }

    const recentHistory = context.conversationHistory.slice(-6); // Last 6 messages for context
    
    let conversationText = "**RECENT CONVERSATION HISTORY:**\n";
    conversationText += "CRITICAL: Use this information to maintain conversation continuity and avoid repeating questions.\n\n";
    
    recentHistory.forEach((msg, index) => {
      const timestamp = new Date(msg.timestamp).toLocaleTimeString();
      conversationText += `${index + 1}. [${timestamp}] ${msg.role.toUpperCase()}: ${msg.content}\n`;
    });

    conversationText += "\n**IMPORTANT REMINDERS:**\n";
    conversationText += "- The prospect has already shared information above - don't ask for it again\n";
    conversationText += "- Build on what they've told you and reference specific details\n";
    conversationText += "- Move the conversation forward based on their responses\n";

    return conversationText;
  }

  private getSpinPhasePrompt(phase: SpinPhase): string {
    const prompts = {
      situation: `
**SITUATION Phase - Current Status Assessment:**
ONLY if you don't have enough situational context yet:
- Ask about their current processes, tools, and workflows
- Understand their business context and environment  
- Learn about their team structure and responsibilities
- Focus on fact-finding, not selling yet

**CRITICAL:** If they've already explained their situation, acknowledge it and move to PROBLEM phase.`,

      problem: `
**PROBLEM Phase - Pain Point Discovery:**
Based on their situation, explore challenges:
- Ask about specific challenges with their current tools/processes
- Explore pain points and frustrations they experience
- Identify gaps in their current solution
- Focus on uncovering problems, not offering solutions yet

**CRITICAL:** Build on situational info they've already shared. Don't re-ask for context.`,

      implication: `
**IMPLICATION Phase - Impact Exploration:**
Now that problems are identified, explore consequences:
- Ask about the impact of their problems on business operations
- Discuss costs (time, money, resources, opportunities) of current issues
- Explore how problems affect other areas of their business
- Make problems feel urgent and important
- Quantify the pain where possible

**CRITICAL:** Reference specific problems they mentioned. Don't re-discover pain points.`,

      need_payoff: `
**NEED-PAYOFF Phase - Value Realization:**
Help them articulate the value of solving their problems:
- Ask how solving their specific problems would help them
- Let them describe the value and benefits they'd gain
- Get them to articulate ROI and business impact
- Make them sell themselves on the need for change
- Connect benefits to their specific situation

**CRITICAL:** Reference their specific pain points and implications discussed earlier.`,

      closing: `
**CLOSING Phase - Solution & Next Steps:**
Present solution and move toward commitment:
- Present your solution based on their stated needs and pain points
- Address any final objections with specific responses
- Provide pricing when asked - don't deflect or avoid
- Propose specific next steps (demo, trial, meeting, purchase)
- Create urgency and commitment
- Summarize value proposition tailored to their needs

**CRITICAL:** If they ask for pricing, provide it. Use their pain points to justify value.`
    };

    return prompts[phase];
  }

  private getBusinessContextPrompt(): string {
    let prompt = `
      Business Context:
      - Company: ${this.businessContext.companyName}
      - Industry: ${this.businessContext.industry}
      - Value Proposition: ${this.businessContext.valueProposition}
      - Target Market: ${this.businessContext.targetMarket}
    `;

    if (this.businessContext.competitiveAdvantages.length > 0) {
      prompt += `- Key Advantages: ${this.businessContext.competitiveAdvantages.join(', ')}\n`;
    }

    if (this.businessContext.products.length > 0) {
      prompt += '\nProducts/Services:\n';
      this.businessContext.products.forEach(product => {
        prompt += `- ${product.name}: ${product.description}\n`;
        if (product.benefits.length > 0) {
          prompt += `  Benefits: ${product.benefits.join(', ')}\n`;
        }
      });
    }

    return prompt;
  }

  private getLeadContextPrompt(context: LeadContext): string {
    let prompt = `
      Lead Context:
      - Status: ${context.status}
      - Current SPIN Phase: ${context.currentPhase}
      - Channel: ${context.channel}
    `;

    if (context.leadData.company) {
      prompt += `- Company: ${context.leadData.company}`;
      if (context.leadData.position) prompt += ` (${context.leadData.position})`;
      prompt += '\n';
    }

    if (context.painPoints.length > 0) {
      prompt += '\nIdentified Pain Points:\n';
      context.painPoints.forEach(pain => {
        prompt += `- ${pain.category} (${pain.severity}): ${pain.description}\n`;
      });
    }

    if (context.objections.length > 0) {
      prompt += '\nPrevious Objections:\n';
      context.objections.forEach(obj => {
        prompt += `- ${obj.type}: ${obj.description}\n`;
        if (obj.response) prompt += `  Response: ${obj.response}\n`;
      });
    }

    if (context.qualificationScore) {
      prompt += `\nQualification Score: ${context.qualificationScore}/100\n`;
    }

    return prompt;
  }

  private getFallbackResponse(context: LeadContext, channel: ChannelType): string {
    const formatter = new ChannelFormatter(channel);
    
    // Generate a contextual fallback based on SPIN phase
    const phaseResponses = {
      situation: "I'd love to learn more about your current situation. Can you tell me about your business and what challenges you're facing?",
      problem: "It sounds like you're dealing with some challenges. What's the biggest problem you're experiencing right now?",
      implication: "Those issues you mentioned - how are they affecting your business operations and costs?",
      need_payoff: "If we could solve these problems for you, what impact would that have on your business?",
      closing: "Based on what you've shared, I believe we can help. Would you like to discuss the next steps?"
    };
    
    const message = phaseResponses[context.currentPhase] || phaseResponses.situation;
    return formatter.formatMessage(message);
  }

  private getErrorResponse(channel: ChannelType): string {
    const formatter = new ChannelFormatter(channel);
    const message = "I apologize, but I'm experiencing a technical issue right now. Could you please try again in a moment?";
    return formatter.formatMessage(message);
  }

  async getLeadContext(leadId: string): Promise<LeadContext | undefined> {
    return await loadContext(leadId);
  }

  async updateQualificationScore(leadId: string): Promise<number | undefined> {
    const context = await loadContext(leadId);
    if (!context) return undefined;

    const score = StatusManager.calculateQualificationScore(context);
    
    // Update the context with the new score
    const updatedContext = {
      ...context,
      qualificationScore: score,
      updatedAt: new Date()
    };
    
    await saveContext(updatedContext);
    
    logger.info('Updated qualification score', { 
      leadId, 
      score, 
      previousScore: context.qualificationScore,
      painPoints: context.painPoints.length,
      objections: context.objections.length,
      phase: context.currentPhase
    }, {
      leadId,
      action: 'qualification_score_update'
    });
    
    return score;
  }
}