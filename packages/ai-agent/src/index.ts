export * from './types';
export * from './agents/spinAgent';
export * from './channels/formatter';
export * from './lib/statusManager';
export * from './lib/logger';
export * from './persistence/contextStore';

export { SpinSalesAgent } from './agents/spinAgent';
export { ChannelFormatter, DEFAULT_CHANNEL_CONFIGS } from './channels/formatter';
export { StatusManager } from './lib/statusManager';
export { logger } from './lib/logger';
export {
  saveContext,
  loadContext,
  updateLeadData,
  addObjection,
  addPainPoint,
  updatePhase,
  updateStatus,
  addConversationMessage,
  getAllContexts,
  deleteContext
} from './persistence/contextStore';