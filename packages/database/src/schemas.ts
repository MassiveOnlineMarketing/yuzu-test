// Zod validation schemas for database entities
import { z } from 'zod'

// =============================================================================
// 🔧 ENUMS & BASIC TYPES
// =============================================================================

export const UserRoleSchema = z.enum([
  'ADMIN', 'MANAGER', 'AGENT', 'VIEWER'
])

export const UserStatusSchema = z.enum([
  'ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION'
])

export const ContactTypeSchema = z.enum([
  'LEAD', 'PROSPECT', 'CUSTOMER', 'PARTNER', 'VENDOR', 'OTHER'
])

export const LeadSourceSchema = z.enum([
  'WEBSITE', 'EMAIL_CAMPAIGN', 'SOCIAL_MEDIA', 'REFERRAL',
  'COLD_OUTREACH', 'EVENT', 'ADVERTISING', 'CONTENT_MARKETING',
  'SEO', 'PARTNERSHIP', 'DIRECT', 'OTHER'
])

export const LeadStatusSchema = z.enum([
  'NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION',
  'CLOSED_WON', 'CLOSED_LOST', 'ON_HOLD', 'NURTURING'
])

export const QualificationStatusSchema = z.enum([
  'UNQUALIFIED', 'MARKETING_QUALIFIED', 'SALES_QUALIFIED',
  'OPPORTUNITY', 'CUSTOMER', 'DISQUALIFIED'
])

export const OpportunityStageSchema = z.enum([
  'DISCOVERY', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION',
  'CLOSED_WON', 'CLOSED_LOST'
])

export const ForecastCategorySchema = z.enum([
  'PIPELINE', 'BEST_CASE', 'COMMIT', 'OMITTED'
])

export const ActivityTypeSchema = z.enum([
  'EMAIL', 'CALL', 'MEETING', 'TASK', 'NOTE', 'DEMO',
  'PROPOSAL_SENT', 'CONTRACT_SENT', 'FOLLOW_UP', 'OTHER'
])

export const CampaignTypeSchema = z.enum([
  'EMAIL_SEQUENCE', 'DRIP_CAMPAIGN', 'PROMOTIONAL',
  'NEWSLETTER', 'EVENT_INVITATION', 'PRODUCT_LAUNCH',
  'RE_ENGAGEMENT', 'ONBOARDING', 'FOLLOW_UP', 'OTHER'
])

export const CampaignStatusSchema = z.enum([
  'DRAFT', 'SCHEDULED', 'RUNNING', 'PAUSED', 'COMPLETED', 'CANCELLED'
])

export const EmailEventTypeSchema = z.enum([
  'SENT', 'DELIVERED', 'OPENED', 'CLICKED', 'REPLIED',
  'BOUNCED', 'COMPLAINED', 'UNSUBSCRIBED', 'FAILED'
])

// =============================================================================
// 📝 USER & AUTHENTICATION SCHEMAS
// =============================================================================

export const CreateUserSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: UserRoleSchema.default('AGENT'),
  status: UserStatusSchema.default('PENDING_VERIFICATION'),
  timezone: z.string().default('Europe/Amsterdam'),
  metadata: z.record(z.string(), z.any()).optional(),
})

export const UpdateUserSchema = CreateUserSchema.partial()

export const UserFilterSchema = z.object({
  role: UserRoleSchema.optional(),
  status: UserStatusSchema.optional(),
  search: z.string().optional(),
})

// =============================================================================
// 👥 CONTACT & COMPANY SCHEMAS
// =============================================================================

export const CreateContactSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  contactType: ContactTypeSchema.default('LEAD'),
  companyId: z.string().optional(),
  jobTitle: z.string().optional(),
  linkedinUrl: z.string().url().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
})

export const UpdateContactSchema = CreateContactSchema.partial()

export const ContactFilterSchema = z.object({
  contactType: ContactTypeSchema.optional(),
  companyId: z.string().optional(),
  search: z.string().optional(),
})

export const CreateCompanySchema = z.object({
  name: z.string().min(1),
  domain: z.string().optional(),
  industry: z.string().optional(),
  size: z.number().positive().optional(),
  description: z.string().optional(),
  website: z.string().url().optional(),
  linkedinUrl: z.string().url().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
})

export const UpdateCompanySchema = CreateCompanySchema.partial()

// =============================================================================
// 🎯 LEAD & OPPORTUNITY SCHEMAS
// =============================================================================

export const CreateLeadSchema = z.object({
  contactId: z.string(),
  companyId: z.string().optional(),
  leadSource: LeadSourceSchema,
  status: LeadStatusSchema.default('NEW'),
  qualificationStatus: QualificationStatusSchema.default('UNQUALIFIED'),
  stage: z.string().default('AWARENESS'),
  assignedTo: z.string().optional(),
  expectedCloseDate: z.date().optional(),
  notes: z.string().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
})

export const UpdateLeadSchema = CreateLeadSchema.partial()

export const LeadFilterSchema = z.object({
  status: LeadStatusSchema.optional(),
  qualificationStatus: QualificationStatusSchema.optional(),
  leadSource: LeadSourceSchema.optional(),
  assignedTo: z.string().optional(),
  companyId: z.string().optional(),
  search: z.string().optional(),
})

export const CreateOpportunitySchema = z.object({
  leadId: z.string(),
  contactId: z.string(),
  companyId: z.string().optional(),
  name: z.string().min(1),
  description: z.string().optional(),
  value: z.number().positive(),
  currency: z.string().default('EUR'),
  stage: OpportunityStageSchema.default('DISCOVERY'),
  probability: z.number().min(0).max(1),
  expectedCloseDate: z.date(),
  assignedTo: z.string(),
  ownerId: z.string(),
})

export const UpdateOpportunitySchema = CreateOpportunitySchema.partial()

// =============================================================================
// 📧 CAMPAIGN & EMAIL SCHEMAS
// =============================================================================

export const CreateCampaignSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  type: CampaignTypeSchema,
  status: CampaignStatusSchema.default('DRAFT'),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  targetAudience: z.record(z.string(), z.any()).optional(),
  budget: z.number().positive().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
})

export const UpdateCampaignSchema = CreateCampaignSchema.partial()

export const CampaignFilterSchema = z.object({
  type: CampaignTypeSchema.optional(),
  status: CampaignStatusSchema.optional(),
  search: z.string().optional(),
})

// =============================================================================
// 📊 PAGINATION & SORTING SCHEMAS
// =============================================================================

export const PaginationSchema = z.object({
  page: z.number().positive().default(1),
  limit: z.number().positive().max(100).default(20),
})

export const SortSchema = z.object({
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export const BaseQuerySchema = PaginationSchema.merge(SortSchema)

// =============================================================================
// 🔍 SEARCH & FILTER SCHEMAS
// =============================================================================

export const SearchSchema = z.object({
  search: z.string().optional(),
  filters: z.record(z.string(), z.any()).optional(),
})

export const DateRangeSchema = z.object({
  startDate: z.date().optional(),
  endDate: z.date().optional(),
})

// =============================================================================
// 📈 ANALYTICS SCHEMAS
// =============================================================================

export const AnalyticsTimeRangeSchema = z.enum([
  'TODAY', 'YESTERDAY', 'LAST_7_DAYS', 'LAST_30_DAYS',
  'LAST_90_DAYS', 'THIS_MONTH', 'LAST_MONTH',
  'THIS_QUARTER', 'LAST_QUARTER', 'THIS_YEAR', 'LAST_YEAR', 'CUSTOM'
])

export const MetricsRequestSchema = z.object({
  timeRange: AnalyticsTimeRangeSchema.default('LAST_30_DAYS'),
  customRange: DateRangeSchema.optional(),
  metrics: z.array(z.string()).optional(),
  groupBy: z.string().optional(),
})

// =============================================================================
// 🚀 EXPORT ALL SCHEMAS
// =============================================================================

export const ValidationSchemas = {
  // User schemas
  CreateUserSchema,
  UpdateUserSchema,
  UserFilterSchema,
  
  // Contact schemas
  CreateContactSchema,
  UpdateContactSchema,
  ContactFilterSchema,
  CreateCompanySchema,
  UpdateCompanySchema,
  
  // Lead schemas
  CreateLeadSchema,
  UpdateLeadSchema,
  LeadFilterSchema,
  CreateOpportunitySchema,
  UpdateOpportunitySchema,
  
  // Campaign schemas
  CreateCampaignSchema,
  UpdateCampaignSchema,
  CampaignFilterSchema,
  
  // Utility schemas
  PaginationSchema,
  SortSchema,
  BaseQuerySchema,
  SearchSchema,
  DateRangeSchema,
  AnalyticsTimeRangeSchema,
  MetricsRequestSchema,
}

export type CreateUser = z.infer<typeof CreateUserSchema>
export type UpdateUser = z.infer<typeof UpdateUserSchema>
export type UserFilter = z.infer<typeof UserFilterSchema>

export type CreateContact = z.infer<typeof CreateContactSchema>
export type UpdateContact = z.infer<typeof UpdateContactSchema>
export type ContactFilter = z.infer<typeof ContactFilterSchema>

export type CreateCompany = z.infer<typeof CreateCompanySchema>
export type UpdateCompany = z.infer<typeof UpdateCompanySchema>

export type CreateLead = z.infer<typeof CreateLeadSchema>
export type UpdateLead = z.infer<typeof UpdateLeadSchema>
export type LeadFilter = z.infer<typeof LeadFilterSchema>

export type CreateOpportunity = z.infer<typeof CreateOpportunitySchema>
export type UpdateOpportunity = z.infer<typeof UpdateOpportunitySchema>

export type CreateCampaign = z.infer<typeof CreateCampaignSchema>
export type UpdateCampaign = z.infer<typeof UpdateCampaignSchema>
export type CampaignFilter = z.infer<typeof CampaignFilterSchema>

export type Pagination = z.infer<typeof PaginationSchema>
export type Sort = z.infer<typeof SortSchema>
export type BaseQuery = z.infer<typeof BaseQuerySchema>
export type Search = z.infer<typeof SearchSchema>
export type DateRange = z.infer<typeof DateRangeSchema>
export type MetricsRequest = z.infer<typeof MetricsRequestSchema>
