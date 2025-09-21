// Main database exports for @repo/database package
// This is the entry point for the Yuzu CRM database package

// Core Prisma exports
export { PrismaClient } from '@prisma/client'
export * from '@prisma/client'

// Database connection and utilities
export * from './client'
// export * from './types'
// export * from './schemas'
export * from './utils'

// Default prisma instance
import { prisma } from './client'
export { prisma }

// Type exports for convenience
export type {
  User,
  Contact,
  Company,
  Lead,
  Opportunity,
  Campaign,
  EmailSequence,
  CampaignRecipient,
  Conversation,
  Message,
  EmailEvent,
  AttributionTouchpoint,
} from '@prisma/client'
