import { LeadStatus, SpinPhase, LeadContext } from '../types';
import { updateStatus, updatePhase } from '../persistence/contextStore';
import { logger } from './logger';

export class StatusManager {
  private static readonly STATUS_PROGRESSION: Record<LeadStatus, LeadStatus[]> = {
    'new': ['contacted', 'closed_lost'],
    'contacted': ['qualified', 'nurture', 'closed_lost'],
    'qualified': ['proposal', 'nurture', 'closed_lost'],
    'proposal': ['negotiation', 'nurture', 'closed_lost'],
    'negotiation': ['closed_won', 'closed_lost', 'proposal'],
    'closed_won': [],
    'closed_lost': [],
    'nurture': ['contacted', 'qualified', 'closed_lost']
  };

  private static readonly PHASE_PROGRESSION: Record<SpinPhase, SpinPhase[]> = {
    'situation': ['problem', 'closing'],
    'problem': ['implication', 'situation', 'closing'],
    'implication': ['need_payoff', 'problem', 'closing'],
    'need_payoff': ['closing', 'implication'],
    'closing': ['situation', 'problem', 'implication', 'need_payoff']
  };

  static canTransitionStatus(from: LeadStatus, to: LeadStatus): boolean {
    return this.STATUS_PROGRESSION[from].includes(to);
  }

  static canTransitionPhase(from: SpinPhase, to: SpinPhase): boolean {
    return this.PHASE_PROGRESSION[from].includes(to);
  }

  static async transitionStatus(leadId: string, newStatus: LeadStatus, reason?: string): Promise<LeadContext | undefined> {
    const context = await updateStatus(leadId, newStatus);
    
    if (context) {
      logger.info('Status transition completed', {
        leadId,
        previousStatus: context.status,
        newStatus,
        reason
      }, {
        leadId,
        action: 'status_transition'
      });
    }

    return context;
  }

  static async transitionPhase(leadId: string, newPhase: SpinPhase, reason?: string): Promise<LeadContext | undefined> {
    const context = await updatePhase(leadId, newPhase);
    
    if (context) {
      logger.info('Phase transition completed', {
        leadId,
        previousPhase: context.currentPhase,
        newPhase,
        reason
      }, {
        leadId,
        action: 'phase_transition'
      });
    }

    return context;
  }

  static getNextPossibleStatuses(currentStatus: LeadStatus): LeadStatus[] {
    return this.STATUS_PROGRESSION[currentStatus] || [];
  }

  static getNextPossiblePhases(currentPhase: SpinPhase): SpinPhase[] {
    return this.PHASE_PROGRESSION[currentPhase] || [];
  }

  static shouldAutoProgress(context: LeadContext): {
    status?: LeadStatus;
    phase?: SpinPhase;
    reason?: string;
  } {
    const progressionSuggestion: { status?: LeadStatus; phase?: SpinPhase; reason?: string } = {};

    // Status progression logic
    const currentScore = context.qualificationScore || 0;
    const conversationLength = context.conversationHistory.length;
    const painPointsCount = context.painPoints.length;
    const hasObjections = context.objections.length > 0;

    // New → Contacted (after first exchange)
    if (context.status === 'new' && conversationLength >= 2) {
      progressionSuggestion.status = 'contacted';
      progressionSuggestion.reason = 'Initial conversation established';
    }
    
    // Contacted → Qualified (when sufficient qualification info is gathered)
    else if (context.status === 'contacted' && currentScore >= 50 && painPointsCount >= 2) {
      progressionSuggestion.status = 'qualified';
      progressionSuggestion.reason = 'Sufficient qualification information gathered';
    }
    
    // Qualified → Proposal (when reaching closing phase with high score)
    else if (context.status === 'qualified' && context.currentPhase === 'closing' && currentScore >= 70) {
      progressionSuggestion.status = 'proposal';
      progressionSuggestion.reason = 'High qualification score and ready for proposal';
    }
    
    // Proposal → Negotiation (when objections are raised during closing)
    else if (context.status === 'proposal' && hasObjections && context.currentPhase === 'closing') {
      progressionSuggestion.status = 'negotiation';
      progressionSuggestion.reason = 'Objections raised during proposal phase';
    }

    if (context.currentPhase === 'situation') {
      const situationQuestions = this.countPhaseQuestions(context, 'situation');
      if (situationQuestions >= 3) {
        progressionSuggestion.phase = 'problem';
        progressionSuggestion.reason = 'Sufficient situation questions completed';
      }
    }

    if (context.currentPhase === 'problem') {
      const problemQuestions = this.countPhaseQuestions(context, 'problem');
      const painPointsIdentified = context.painPoints.length > 0;
      if (problemQuestions >= 2 && painPointsIdentified) {
        progressionSuggestion.phase = 'implication';
        progressionSuggestion.reason = 'Problems identified and pain points discovered';
      }
    }

    if (context.currentPhase === 'implication') {
      const implicationQuestions = this.countPhaseQuestions(context, 'implication');
      const highSeverityPainPoints = context.painPoints.filter(p => 
        p.severity === 'high' || p.severity === 'critical'
      ).length > 0;
      
      if (implicationQuestions >= 2 && highSeverityPainPoints) {
        progressionSuggestion.phase = 'need_payoff';
        progressionSuggestion.reason = 'Implications explored and critical pain points identified';
      }
    }

    if (context.currentPhase === 'need_payoff') {
      const needPayoffQuestions = this.countPhaseQuestions(context, 'need_payoff');
      if (needPayoffQuestions >= 2) {
        progressionSuggestion.phase = 'closing';
        progressionSuggestion.reason = 'Need-payoff benefits established';
      }
    }

    return progressionSuggestion;
  }

  static calculateQualificationScore(context: LeadContext): number {
    let score = 0;

    // BANT Scoring
    if (context.leadData.budget) score += 25;
    if (context.leadData.timeline) score += 20;
    if (context.leadData.decisionMaker === true) score += 25;
    if (context.leadData.company && context.leadData.position) score += 10; // Authority indicator
    
    // Pain Points (weighted by severity)
    const painPointScore = context.painPoints.reduce((total, painPoint) => {
      const severityWeights = { low: 2, medium: 4, high: 6, critical: 8 };
      return total + (severityWeights[painPoint.severity] || 2);
    }, 0);
    score += Math.min(painPointScore, 15);
    
    // Engagement Score
    const conversationScore = Math.min(context.conversationHistory.length * 1, 10);
    score += conversationScore;
    
    // SPIN Phase Progression Bonus
    const phaseBonus = {
      situation: 0,
      problem: 5,
      implication: 10,
      need_payoff: 15,
      closing: 20
    };
    score += phaseBonus[context.currentPhase] || 0;
    
    // Objection Handling (slight deduction for unresolved objections)
    const unresolvedObjections = context.objections.filter(obj => !obj.resolved).length;
    score -= Math.min(unresolvedObjections * 2, 10);

    return Math.max(0, Math.min(score, 100));
  }

  private static countPhaseQuestions(context: LeadContext, phase: SpinPhase): number {
    return context.conversationHistory.filter(msg => 
      msg.role === 'assistant' && 
      msg.content.includes('?') && 
      this.messageMatchesPhase(msg.content, phase)
    ).length;
  }

  private static messageMatchesPhase(content: string, phase: SpinPhase): boolean {
    const phaseKeywords = {
      situation: ['current', 'how do you', 'what is your', 'tell me about', 'describe'],
      problem: ['challenge', 'problem', 'difficulty', 'issue', 'pain', 'struggle'],
      implication: ['impact', 'affect', 'consequence', 'result', 'cost', 'what happens'],
      need_payoff: ['benefit', 'value', 'improve', 'help', 'solution', 'better'],
      closing: ['ready', 'next step', 'move forward', 'proceed', 'decision']
    };

    const keywords = phaseKeywords[phase] || [];
    const lowerContent = content.toLowerCase();
    
    return keywords.some(keyword => lowerContent.includes(keyword));
  }
}