import { z } from 'zod';

export const ChannelType = z.enum(['whatsapp', 'email', 'webchat', 'social']);
export type ChannelType = z.infer<typeof ChannelType>;

export const LeadStatus = z.enum([
  'new',
  'contacted', 
  'qualified',
  'proposal',
  'negotiation',
  'closed_won',
  'closed_lost',
  'nurture'
]);
export type LeadStatus = z.infer<typeof LeadStatus>;

export const SpinPhase = z.enum([
  'situation',
  'problem', 
  'implication',
  'need_payoff',
  'closing'
]);
export type SpinPhase = z.infer<typeof SpinPhase>;

export const ObjectionSchema = z.object({
  type: z.enum(['price', 'timing', 'authority', 'need', 'competition', 'other']),
  description: z.string(),
  response: z.string().optional(),
  resolved: z.boolean().default(false),
  timestamp: z.date()
});
export type Objection = z.infer<typeof ObjectionSchema>;

export const PainPointSchema = z.object({
  category: z.enum(['operational', 'financial', 'strategic', 'technical', 'compliance', 'other']),
  description: z.string(),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  impact: z.string().optional(),
  timestamp: z.date()
});
export type PainPoint = z.infer<typeof PainPointSchema>;

export const LeadDataSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
  position: z.string().optional(),
  industry: z.string().optional(),
  companySize: z.string().optional(),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  decisionMaker: z.boolean().optional(),
  createdAt: z.date(),
  updatedAt: z.date()
});
export type LeadData = z.infer<typeof LeadDataSchema>;

export const LeadContextSchema = z.object({
  id: z.string(),
  leadData: LeadDataSchema,
  status: LeadStatus,
  currentPhase: SpinPhase,
  channel: ChannelType,
  conversationHistory: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
    timestamp: z.date(),
    channel: ChannelType
  })),
  painPoints: z.array(PainPointSchema),
  objections: z.array(ObjectionSchema),
  businessContext: z.string().optional(),
  qualificationScore: z.number().min(0).max(100).optional(),
  nextSteps: z.array(z.string()).optional(),
  notes: z.string().optional(),
  lastInteraction: z.date(),
  createdAt: z.date(),
  updatedAt: z.date()
});
export type LeadContext = z.infer<typeof LeadContextSchema>;

export const BusinessContextSchema = z.object({
  companyName: z.string(),
  industry: z.string(),
  valueProposition: z.string(),
  targetMarket: z.string(),
  competitiveAdvantages: z.array(z.string()),
  products: z.array(z.object({
    name: z.string(),
    description: z.string(),
    benefits: z.array(z.string()),
    pricing: z.string().optional()
  })),
  salesProcessSteps: z.array(z.string()).optional(),
  commonObjections: z.array(z.object({
    objection: z.string(),
    response: z.string()
  })).optional()
});
export type BusinessContext = z.infer<typeof BusinessContextSchema>;

export const ChannelConfigSchema = z.object({
  type: ChannelType,
  maxMessageLength: z.number(),
  supportsFormatting: z.boolean(),
  preferredTone: z.enum(['casual', 'professional', 'friendly', 'formal']),
  responseStyle: z.enum(['brief', 'detailed', 'structured', 'conversational'])
});
export type ChannelConfig = z.infer<typeof ChannelConfigSchema>;

export const AgentConfigSchema = z.object({
  businessContext: BusinessContextSchema,
  channels: z.array(ChannelConfigSchema),
  spinSettings: z.object({
    autoProgressPhases: z.boolean().default(true),
    qualificationThreshold: z.number().min(0).max(100).default(70),
    maxQuestionsPerPhase: z.number().default(3)
  })
});
export type AgentConfig = z.infer<typeof AgentConfigSchema>;