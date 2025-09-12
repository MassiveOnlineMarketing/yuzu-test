import { LeadContext, LeadData, Objection, PainPoint, SpinPhase, LeadStatus } from '../types';
import { logger } from '../lib/logger';

const store = new Map<string, LeadContext>();

export async function saveContext(ctx: LeadContext): Promise<void> {
  logger.info('Saving context to store', { 
    leadId: ctx.id, 
    status: ctx.status,
    phase: ctx.currentPhase,
    channel: ctx.channel
  }, { 
    leadId: ctx.id, 
    action: 'context_save' 
  });
  
  const updatedContext = {
    ...ctx,
    updatedAt: new Date()
  };
  
  store.set(ctx.id, updatedContext);
}

export async function loadContext(id: string): Promise<LeadContext | undefined> {
  const context = store.get(id);
  logger.info('Loading context from store', { 
    leadId: id, 
    found: !!context,
    status: context?.status,
    phase: context?.currentPhase
  }, { 
    leadId: id, 
    action: 'context_load' 
  });
  return context;
}

export async function updateLeadData(leadId: string, updates: Partial<LeadData>): Promise<LeadContext | undefined> {
  const context = store.get(leadId);
  if (!context) {
    logger.warn('Attempted to update lead data for non-existent context', { leadId });
    return undefined;
  }

  const updatedContext = {
    ...context,
    leadData: {
      ...context.leadData,
      ...updates,
      updatedAt: new Date()
    },
    updatedAt: new Date()
  };

  store.set(leadId, updatedContext);
  logger.info('Updated lead data', { leadId, updates }, { leadId, action: 'lead_data_update' });
  
  return updatedContext;
}

export async function addObjection(leadId: string, objection: Omit<Objection, 'timestamp'>): Promise<LeadContext | undefined> {
  const context = store.get(leadId);
  if (!context) {
    logger.warn('Attempted to add objection to non-existent context', { leadId });
    return undefined;
  }

  const newObjection: Objection = {
    ...objection,
    timestamp: new Date()
  };

  const updatedContext = {
    ...context,
    objections: [...context.objections, newObjection],
    updatedAt: new Date()
  };

  store.set(leadId, updatedContext);
  logger.info('Added objection to context', { 
    leadId, 
    objectionType: objection.type,
    description: objection.description 
  }, { 
    leadId, 
    action: 'objection_add' 
  });
  
  return updatedContext;
}

export async function addPainPoint(leadId: string, painPoint: Omit<PainPoint, 'timestamp'>): Promise<LeadContext | undefined> {
  const context = store.get(leadId);
  if (!context) {
    logger.warn('Attempted to add pain point to non-existent context', { leadId });
    return undefined;
  }

  const newPainPoint: PainPoint = {
    ...painPoint,
    timestamp: new Date()
  };

  const updatedContext = {
    ...context,
    painPoints: [...context.painPoints, newPainPoint],
    updatedAt: new Date()
  };

  store.set(leadId, updatedContext);
  logger.info('Added pain point to context', { 
    leadId, 
    category: painPoint.category,
    severity: painPoint.severity,
    description: painPoint.description 
  }, { 
    leadId, 
    action: 'pain_point_add' 
  });
  
  return updatedContext;
}

export async function updatePhase(leadId: string, phase: SpinPhase): Promise<LeadContext | undefined> {
  const context = store.get(leadId);
  if (!context) {
    logger.warn('Attempted to update phase for non-existent context', { leadId });
    return undefined;
  }

  const updatedContext = {
    ...context,
    currentPhase: phase,
    updatedAt: new Date()
  };

  store.set(leadId, updatedContext);
  logger.info('Updated SPIN phase', { 
    leadId, 
    previousPhase: context.currentPhase,
    newPhase: phase 
  }, { 
    leadId, 
    action: 'phase_update' 
  });
  
  return updatedContext;
}

export async function updateStatus(leadId: string, status: LeadStatus): Promise<LeadContext | undefined> {
  const context = store.get(leadId);
  if (!context) {
    logger.warn('Attempted to update status for non-existent context', { leadId });
    return undefined;
  }

  const updatedContext = {
    ...context,
    status: status,
    updatedAt: new Date()
  };

  store.set(leadId, updatedContext);
  logger.info('Updated lead status', { 
    leadId, 
    previousStatus: context.status,
    newStatus: status 
  }, { 
    leadId, 
    action: 'status_update' 
  });
  
  return updatedContext;
}

export async function addConversationMessage(
  leadId: string, 
  role: 'user' | 'assistant', 
  content: string, 
  channel: string
): Promise<LeadContext | undefined> {
  const context = store.get(leadId);
  if (!context) {
    logger.warn('Attempted to add message to non-existent context', { leadId });
    return undefined;
  }

  const message = {
    role,
    content,
    timestamp: new Date(),
    channel: channel as any
  };

  const updatedContext = {
    ...context,
    conversationHistory: [...context.conversationHistory, message],
    lastInteraction: new Date(),
    updatedAt: new Date()
  };

  store.set(leadId, updatedContext);
  logger.debug('Added conversation message', { 
    leadId, 
    role,
    channel,
    messageLength: content.length 
  }, { 
    leadId, 
    action: 'message_add' 
  });
  
  return updatedContext;
}

export async function getAllContexts(): Promise<LeadContext[]> {
  return Array.from(store.values());
}

export async function deleteContext(leadId: string): Promise<boolean> {
  const deleted = store.delete(leadId);
  if (deleted) {
    logger.info('Deleted context', { leadId }, { leadId, action: 'context_delete' });
  }
  return deleted;
}