# @repo/database

![Database Package](https://img.shields.io/badge/Package-Database-blue)
![Prisma](https://img.shields.io/badge/ORM-Prisma-2D3748)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-336791)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6)

**Complete database package for the Yuzu CRM platform with Prisma ORM, type-safe schemas, and comprehensive validation.**

## 🏗️ Architecture Overview

This package provides the complete database layer for Yuzu CRM, including:

- **23+ Database Tables** - Complete CRM data model
- **Prisma ORM** - Type-safe database access with migrations
- **Zod Validation** - Runtime type validation for all entities
- **Database Utilities** - Helper functions for common operations
- **Seed Data** - Sample data for development and testing

## 📊 Database Schema

### Core Entities

#### 👥 User Management
- **User** - System users with roles and permissions
- **ConnectedAccount** - Integrated email/social accounts via Unipile

#### 👤 Contact Management  
- **Contact** - Individual people in the CRM
- **Company** - Organizations and businesses
- **ContactCompanyRole** - Contact relationships to companies

#### 🎯 Lead & Opportunity Management
- **Lead** - Potential customers with qualification tracking
- **Opportunity** - Sales opportunities with forecasting
- **LeadActivity** - Activity tracking for leads
- **OpportunityActivity** - Activity tracking for opportunities

#### 📧 Campaign & Email Management
- **Campaign** - Marketing campaign orchestration
- **EmailSequence** - Automated email sequences
- **SequenceStep** - Individual steps in email sequences
- **CampaignRecipient** - Recipients and their campaign status
- **EmailEvent** - Email tracking (opens, clicks, replies)

#### 🤖 AI & Conversation Management
- **Conversation** - AI-powered conversations
- **Message** - Individual messages in conversations
- **AIHandover** - Handover from AI to human agents

#### 📈 Analytics & Attribution
- **Event** - User behavior and system events
- **AttributionTouchpoint** - Marketing attribution tracking
- **CampaignAnalyticsDaily** - Daily campaign performance metrics

#### 📝 Activity Details
- **ContentActivityDetail** - Content-related activity data
- **CommunicationActivityDetail** - Communication activity data

## 🚀 Quick Start

### Installation

```bash
# Install the package in your app
pnpm add @repo/database

# Install dependencies (in the database package)
cd packages/database
pnpm install
```

### Environment Setup

Create a `.env` file in your app root:

```env
# PostgreSQL Database URL
DATABASE_URL="postgresql://username:password@localhost:5432/yuzu_crm"

# Optional: Enable Prisma query logging
DEBUG="prisma:query"
```

### Database Setup

```bash
# Generate Prisma client
pnpm db:generate

# Run migrations (creates database structure)
pnpm db:migrate

# Seed with sample data (optional)
pnpm db:seed

# Open Prisma Studio (database GUI)
pnpm db:studio
```

## 💻 Usage Examples

### Basic Database Connection

```typescript
import { prisma, connectDatabase } from '@repo/database'

// Ensure connection
await connectDatabase()

// Use Prisma client
const users = await prisma.user.findMany()
```

### Type-Safe Queries with Validation

```typescript
import { prisma, ValidationSchemas } from '@repo/database'
import type { CreateContact } from '@repo/database'

// Validate input data
const contactData = ValidationSchemas.CreateContactSchema.parse({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  contactType: 'LEAD'
})

// Create contact with type safety
const contact = await prisma.contact.create({
  data: contactData
})
```

### Complex Queries with Relations

```typescript
import { prisma, DatabaseUtils } from '@repo/database'

// Get leads with related data and pagination
const leads = await prisma.lead.findMany({
  include: {
    contact: true,
    company: true,
    activities: {
      orderBy: { createdAt: 'desc' },
      take: 5
    },
    opportunities: true
  },
  where: DatabaseUtils.createWhereClause({
    status: 'NEW',
    qualificationStatus: 'UNQUALIFIED'
  }),
  ...DatabaseUtils.withPagination(1, 20),
  orderBy: { createdAt: 'desc' }
})
```

### Transactions

```typescript
import { prisma, withTransaction } from '@repo/database'

const result = await withTransaction(async (tx) => {
  // Create contact
  const contact = await tx.contact.create({
    data: { ... }
  })
  
  // Create lead for the contact
  const lead = await tx.lead.create({
    data: {
      contactId: contact.id,
      ...leadData
    }
  })
  
  return { contact, lead }
})
```

### Campaign Management

```typescript
import { prisma } from '@repo/database'

// Create email campaign with sequence
const campaign = await prisma.campaign.create({
  data: {
    name: 'Product Launch Campaign',
    type: 'EMAIL_SEQUENCE',
    status: 'DRAFT',
    sequences: {
      create: {
        name: 'Launch Sequence',
        description: '3-part product launch emails',
        totalSteps: 3,
        steps: {
          create: [
            {
              stepNumber: 1,
              name: 'Announcement',
              subject: 'Big news!',
              contentText: 'We have something exciting...',
              delayDays: 0
            },
            {
              stepNumber: 2,
              name: 'Features',
              subject: 'Here\'s what\'s new',
              contentText: 'Check out these features...',
              delayDays: 3
            }
          ]
        }
      }
    }
  }
})
```

### Analytics Queries

```typescript
import { prisma } from '@repo/database'

// Campaign performance analytics
const campaignMetrics = await prisma.campaignAnalyticsDaily.groupBy({
  by: ['campaignId'],
  where: {
    date: {
      gte: new Date('2024-01-01'),
      lte: new Date('2024-01-31')
    }
  },
  _sum: {
    emailsSent: true,
    emailsDelivered: true,
    emailsOpened: true,
    emailsClicked: true,
    leadsGenerated: true,
    opportunitiesCreated: true
  }
})

// Lead conversion funnel
const leadFunnel = await prisma.lead.groupBy({
  by: ['qualificationStatus'],
  _count: {
    id: true
  },
  where: {
    createdAt: {
      gte: new Date('2024-01-01')
    }
  }
})
```

## 🛠️ Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm build` | Build the package |
| `pnpm dev` | Start development mode with watch |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:migrate` | Run database migrations |
| `pnpm db:push` | Push schema to database (no migration) |
| `pnpm db:seed` | Seed database with sample data |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm db:reset` | Reset database and re-run migrations |

## 📋 Database Schema Enums

### User & System Enums
```typescript
UserRole: 'ADMIN' | 'MANAGER' | 'AGENT' | 'VIEWER'
UserStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION'
```

### Contact & Lead Enums
```typescript
ContactType: 'LEAD' | 'PROSPECT' | 'CUSTOMER' | 'PARTNER' | 'VENDOR' | 'OTHER'
LeadSource: 'WEBSITE' | 'EMAIL_CAMPAIGN' | 'SOCIAL_MEDIA' | 'REFERRAL' | 'COLD_OUTREACH' | 'EVENT' | 'ADVERTISING' | 'CONTENT_MARKETING' | 'SEO' | 'PARTNERSHIP' | 'DIRECT' | 'OTHER'
LeadStatus: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED_WON' | 'CLOSED_LOST' | 'ON_HOLD' | 'NURTURING'
QualificationStatus: 'UNQUALIFIED' | 'MARKETING_QUALIFIED' | 'SALES_QUALIFIED' | 'OPPORTUNITY' | 'CUSTOMER' | 'DISQUALIFIED'
```

### Campaign & Email Enums
```typescript
CampaignType: 'EMAIL_SEQUENCE' | 'DRIP_CAMPAIGN' | 'PROMOTIONAL' | 'NEWSLETTER' | 'EVENT_INVITATION' | 'PRODUCT_LAUNCH' | 'RE_ENGAGEMENT' | 'ONBOARDING' | 'FOLLOW_UP' | 'OTHER'
CampaignStatus: 'DRAFT' | 'SCHEDULED' | 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'CANCELLED'
EmailEventType: 'SENT' | 'DELIVERED' | 'OPENED' | 'CLICKED' | 'REPLIED' | 'BOUNCED' | 'COMPLAINED' | 'UNSUBSCRIBED' | 'FAILED'
```

### Opportunity & Sales Enums
```typescript
OpportunityStage: 'DISCOVERY' | 'QUALIFICATION' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED_WON' | 'CLOSED_LOST'
ForecastCategory: 'PIPELINE' | 'BEST_CASE' | 'COMMIT' | 'OMITTED'
```

## 🔍 Validation Schemas

All database operations can be validated using included Zod schemas:

```typescript
import { ValidationSchemas } from '@repo/database'

// Validate user creation
const userData = ValidationSchemas.CreateUserSchema.parse(input)

// Validate lead filters
const filters = ValidationSchemas.LeadFilterSchema.parse(queryParams)

// Validate pagination
const pagination = ValidationSchemas.PaginationSchema.parse(request.query)
```

## 🚨 Migration Guide

### Creating Migrations

```bash
# Create a new migration
pnpm db:migrate

# Name your migration descriptively
# Example: "add_email_tracking_fields"
```

### Migration Best Practices

1. **Always backup** production data before migrations
2. **Test migrations** in staging environment first
3. **Use descriptive names** for migrations
4. **Add data migrations** when needed for existing data
5. **Review generated SQL** before applying

### Rollback Strategy

```bash
# Reset to last migration (development only)
pnpm db:reset

# For production, create a rollback migration
```

## 🔒 Security & Performance

### Connection Security
- Database connections use environment variables
- Connection pooling enabled by default
- Query timeout configuration included

### Performance Optimizations
- **Indexes** on all frequently queried fields
- **Composite indexes** for complex queries
- **Pagination utilities** to limit large result sets
- **Query optimization** through proper relations

### Data Privacy
- Soft delete patterns for audit trails
- Metadata fields for additional context
- Field-level encryption ready (implement as needed)

## 📚 API Reference

### Database Client
```typescript
import { prisma } from '@repo/database'
// Fully typed Prisma client instance
```

### Connection Utilities
```typescript
import { connectDatabase, disconnectDatabase, withTransaction } from '@repo/database'

await connectDatabase()           // Ensure database connection
await disconnectDatabase()        // Close database connection  
await withTransaction(async tx => {}) // Execute in transaction
```

### Validation Utilities
```typescript
import { ValidationSchemas } from '@repo/database'

ValidationSchemas.CreateUserSchema     // User creation validation
ValidationSchemas.CreateContactSchema  // Contact creation validation
ValidationSchemas.CreateLeadSchema     // Lead creation validation
ValidationSchemas.PaginationSchema     // Pagination validation
// ... and many more
```

### Query Utilities
```typescript
import { DatabaseUtils } from '@repo/database'

DatabaseUtils.withPagination(page, limit)        // Pagination helper
DatabaseUtils.createWhereClause(filters)         // Dynamic where clauses
DatabaseUtils.createSortClause(field, order)     // Sorting helper
DatabaseUtils.createSearchClause(term, fields)   // Full-text search
```

## 🤝 Contributing

1. Make schema changes in `prisma/schema.prisma`
2. Run `pnpm db:migrate` to create migration
3. Update validation schemas in `src/schemas.ts`
4. Add any new utilities to `src/utils.ts`
5. Update documentation and examples
6. Test thoroughly before submitting PR

See [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) for detailed migration procedures.

## 📚 Additional Documentation

- **[Migration Guide](./MIGRATION_GUIDE.md)** - Complete guide for database migrations
- **[Prisma Config](./prisma.config.ts)** - Prisma configuration settings
- **[Seed Script](./prisma/seed.ts)** - Sample data for development

## 📄 License

This package is part of the Yuzu CRM platform and follows the project's licensing terms.

---

**Built with ❤️ for the Yuzu CRM Platform**
