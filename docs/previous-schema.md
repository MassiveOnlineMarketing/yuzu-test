// Prisma schema for Appointiplier

generator client {
  provider      = "prisma-client-js"
  binaryTargets = ["native", "rhel-openssl-3.0.x", "rhel-openssl-1.0.x"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum LeadStatus {
  new
  enrichment_queued
  enriching
  enriched
  intake_queued
  intaking
  active
  converted
  archived
  error
}

model Lead {
  id               String         @id @default(uuid())
  email            String?
  phone            String?
  name             String
  notes            String?
  status           LeadStatus     @default(new)
  enrichedData     Json?
  enrichmentStatus String?
  source           String?
  createdAt        DateTime       @default(now())
  appointments     Appointment[]
  conversations    Conversation[] // <-- relatie naar conversaties
  messages         Message[] // <-- relatie naar berichten
  companyId        String
  company          Company        @relation(fields: [companyId], references: [id], onDelete: Cascade)

  // Test AI fields
  isTestData    Boolean      @default(false)
  testPersonaId String?
}

model Appointment {
  id          String   @id @default(uuid())
  leadId      String
  companyId   String
  provider    String // e.g., 'google', 'calendly'
  externalId  String   @unique // eventId from provider
  summary     String?
  description String?
  start       DateTime
  end         DateTime
  status      String   @default("pending")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  lead        Lead     @relation(fields: [leadId], references: [id])
}

enum ConversationStatus {
  awaiting_user
  awaiting_ai
  closed
}

model Conversation {
  id            String             @id @default(uuid())
  leadId        String
  lead          Lead               @relation(fields: [leadId], references: [id], onDelete: Cascade)
  messages      Message[]
  state         ConversationStatus @default(awaiting_user)
  channel       Channel // WhatsApp, LinkedIn, etc.
  unipileChatId String             @unique // Uniek chatId per kanaal (verplicht en uniek)
  createdAt     DateTime           @default(now())
  updatedAt     DateTime           @updatedAt
  companyId     String
  company       Company            @relation(fields: [companyId], references: [id], onDelete: Cascade)
  ai_context    Json?

  // Test AI fields
  isTestData Boolean   @default(false)
  // aiConversations AIConversation[]
}

model Message {
  id               String       @id @default(uuid())
  conversationId   String
  conversation     Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  leadId           String
  lead             Lead         @relation(fields: [leadId], references: [id], onDelete: Cascade)
  direction        String // 'in' of 'out'
  text             String
  unipileMessageId String       @unique // Unipile message id
  sender           String?
  sentAt           DateTime     @default(now())
  raw              Json?
  channel          Channel?
  companyId        String
  company          Company      @relation(fields: [companyId], references: [id], onDelete: Cascade)
  ai_context       Json?

  // Test AI fields
  isTestData Boolean @default(false)
}

enum Channel {
  WHATSAPP
  LINKEDIN
  MANUAL
  // facebook
  // instagram
  // twitter
  // telegram
  // google
  // imap
  // outlook
}

model Company {
  id             String  @id @default(uuid())
  name           String
  description    String? // Bedrijfsomschrijving voor AI
  industry       String? // Branche (SaaS, E-commerce, etc.)
  toneOfVoice    String? // AI tone setting
  businessHours  Json? // Business hours configuration
  timeZone       String? // Company timezone
  initialMessage String? // Initial message to send to new leads

  // AI Behavior Settings
  aiPersonality  String? // Vriendelijk/Professioneel/Casual
  aiGoals        String[] // ["appointment_booking", "lead_qualification", "product_upsell"]
  aiInstructions String? // Custom instructions for AI

  // Custom AI Prompts
  systemPrompt    String? // Custom system prompt per bedrijf
  useCustomPrompt Boolean @default(false) // Of custom prompt gebruiken

  // Products & Services
  products     Json? // Array van producten/diensten
  leadMagnets  Json? // Available lead magnets
  pricingTiers Json? // Pricing information

  // Contact & Company Info  
  website      String?
  contactEmail String?
  contactPhone String?
  address      Json? // Company address

  unipileAccounts UnipileAccount[]
  leads           Lead[]
  conversations   Conversation[]
  messages        Message[]
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  // Test AI fields
  isTestData   Boolean       @default(false)
}

model UnipileAccount {
  id               String   @id @default(uuid())
  companyId        String
  company          Company  @relation(fields: [companyId], references: [id], onDelete: Cascade)
  channel          Channel
  accountId        String // The actual Unipile account ID
  systemAttendeeId String?
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
}

model OAuthToken {
  id           String   @id @default(uuid())
  companyId    String
  provider     String // e.g., 'google', 'calendly'
  service      String // e.g., 'calendar', 'gmail'
  accessToken  String
  refreshToken String
  expiryDate   DateTime
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@unique([companyId, provider, service])
}
