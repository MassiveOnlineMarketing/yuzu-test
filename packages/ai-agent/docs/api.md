# 📚 API Documentation

## Table of Contents

- [Core Classes](#core-classes)
  - [SpinSalesAgent](#spinsalesagent)
  - [ChannelFormatter](#channelformatter)
  - [StatusManager](#statusmanager)
- [Context Management](#context-management)
- [Types](#types)
- [Utilities](#utilities)

## Core Classes

### SpinSalesAgent

De hoofdklasse die de SPIN sales methodology implementeert met AI-gedreven conversatie management.

#### Constructor

```typescript
constructor(businessContext: BusinessContext)
```

**Parameters:**
- `businessContext: BusinessContext` - De business context configuratie voor de agent

#### Methods

##### processMessage()

Verwerkt een inkomend prospect bericht en genereert een contextually-aware response.

```typescript
async processMessage(
  leadId: string,
  message: string,
  channel: ChannelType
): Promise<string>
```

**Parameters:**
- `leadId: string` - Unieke identifier voor de lead
- `message: string` - Het inkomende bericht van de prospect
- `channel: ChannelType` - Het communicatiekanaal ('whatsapp' | 'email' | 'webchat' | 'social')

**Returns:** `Promise<string>` - AI-gegenereerde response geformateerd voor het specifieke kanaal

**Example:**
```typescript
const response = await agent.processMessage(
  'lead-123',
  'We need help with our manual processes',
  'whatsapp'
);
// Returns: "That sounds challenging! What processes take the most time? 😊"
```

##### getLeadContext()

Haalt de volledige lead context op inclusief conversation history, pain points, en qualification score.

```typescript
async getLeadContext(leadId: string): Promise<LeadContext | undefined>
```

**Returns:** `Promise<LeadContext | undefined>` - Complete lead context of undefined als lead niet bestaat

##### updateQualificationScore()

Herberekent de BANT qualification score op basis van huidige lead context.

```typescript
async updateQualificationScore(leadId: string): Promise<number | undefined>
```

**Returns:** `Promise<number | undefined>` - Updated qualification score (0-100) of undefined bij fout

**Scoring Logic:**
- Budget information: 25 punten
- Authority/Decision maker: 25 punten  
- Need severity (pain points): 15 punten
- Timeline information: 20 punten
- Engagement level: 10 punten
- SPIN phase progression: 0-20 punten

---

### ChannelFormatter

Beheert channel-specifieke formatting en response regels.

#### Constructor

```typescript
constructor(channelType: ChannelType, customConfig?: Partial<ChannelConfig>)
```

**Parameters:**
- `channelType: ChannelType` - Het type kanaal
- `customConfig?: Partial<ChannelConfig>` - Optionele custom configuratie

#### Methods

##### formatMessage()

Formatteert een bericht volgens channel-specifieke regels.

```typescript
formatMessage(content: string): string
```

**Parameters:**
- `content: string` - De ruwe bericht content

**Returns:** `string` - Geformateerd bericht dat voldoet aan channel regels

**Channel-specific rules:**

**WhatsApp:**
- Maximum 1 vraag per bericht
- Casual tone met emojis
- Max 4096 karakters
- Geen markdown formatting

**Email:**
- Meerdere vragen toegestaan
- Professionele structuur
- Max 10,000 karakters
- Markdown formatting ondersteund

**WebChat:**
- 1-2 vragen per bericht
- Vriendelijke, professionele tone
- Max 2,000 karakters
- Basic formatting toegestaan

**Social:**
- Max 1 simpele vraag
- Zeer beknopt (280 karakters)
- Publiek-bewuste tone
- Geen formatting

##### getSystemPrompt()

Genereert channel-specifieke system prompt instructies.

```typescript
getSystemPrompt(): string
```

**Returns:** `string` - Complete system prompt met channel regels

##### getChannelLimitations()

Haalt channel beperkingen op.

```typescript
getChannelLimitations(): {
  maxLength: number;
  supportsFormatting: boolean;
  preferredStyle: string;
}
```

---

### StatusManager

Beheert lead status en SPIN phase transitions met AI-gedreven progression logic.

#### Static Methods

##### canTransitionStatus()

Controleert of een status transitie toegestaan is.

```typescript
static canTransitionStatus(from: LeadStatus, to: LeadStatus): boolean
```

**Valid Transitions:**
- `new` → `contacted`, `closed_lost`
- `contacted` → `qualified`, `nurture`, `closed_lost`
- `qualified` → `proposal`, `nurture`, `closed_lost`
- `proposal` → `negotiation`, `nurture`, `closed_lost`
- `negotiation` → `closed_won`, `closed_lost`, `proposal`
- `nurture` → `contacted`, `qualified`, `closed_lost`

##### canTransitionPhase()

Controleert of een SPIN phase transitie toegestaan is.

```typescript
static canTransitionPhase(from: SpinPhase, to: SpinPhase): boolean
```

**Valid Transitions:**
- `situation` → `problem`, `closing`
- `problem` → `implication`, `situation`, `closing`
- `implication` → `need_payoff`, `problem`, `closing`
- `need_payoff` → `closing`, `implication`
- `closing` → any phase (for regression)

##### transitionStatus()

Voert een status transitie uit met logging.

```typescript
static async transitionStatus(
  leadId: string, 
  newStatus: LeadStatus, 
  reason?: string
): Promise<LeadContext | undefined>
```

##### transitionPhase()

Voert een SPIN phase transitie uit.

```typescript
static async transitionPhase(
  leadId: string, 
  newPhase: SpinPhase, 
  reason?: string
): Promise<LeadContext | undefined>
```

##### calculateQualificationScore()

Berekent BANT qualification score op basis van lead context.

```typescript
static calculateQualificationScore(context: LeadContext): number
```

**Scoring Components:**
```typescript
// BANT Core (70 punten max)
Budget info: 25 punten
Authority confirmed: 25 punten  
Need severity: 15 punten (weighted by pain point severity)
Timeline provided: 20 punten

// Engagement (10 punten max)
Conversation length: 1 punt per message (max 10)

// Progress (20 punten max)
SPIN phase bonus:
- situation: 0 punten
- problem: 5 punten
- implication: 10 punten
- need_payoff: 15 punten
- closing: 20 punten

// Penalties
Unresolved objections: -2 punten per objection (max -10)
```

---

## Context Management

### saveContext()

Slaat lead context op in de store.

```typescript
async function saveContext(ctx: LeadContext): Promise<void>
```

### loadContext()

Haalt lead context op uit de store.

```typescript
async function loadContext(id: string): Promise<LeadContext | undefined>
```

### updateLeadData()

Update specifieke lead data velden.

```typescript
async function updateLeadData(
  leadId: string, 
  updates: Partial<LeadData>
): Promise<LeadContext | undefined>
```

### addPainPoint()

Voegt een pain point toe aan de lead context.

```typescript
async function addPainPoint(
  leadId: string, 
  painPoint: Omit<PainPoint, 'timestamp'>
): Promise<LeadContext | undefined>
```

**Pain Point Categories:**
- `operational` - Operationele uitdagingen
- `financial` - Financiële problemen
- `strategic` - Strategische issues
- `technical` - Technische beperkingen
- `compliance` - Compliance/regelgeving issues
- `other` - Overige categorieën

**Severity Levels:**
- `low` - Kleine irritatie
- `medium` - Matige impact
- `high` - Significante impact
- `critical` - Bedrijfskritiek probleem

### addObjection()

Voegt een objectie toe aan de lead context.

```typescript
async function addObjection(
  leadId: string, 
  objection: Omit<Objection, 'timestamp'>
): Promise<LeadContext | undefined>
```

**Objection Types:**
- `price` - Prijs bezwaren
- `timing` - Timing/urgentie bezwaren
- `authority` - Beslissingsbevoegdheid issues
- `need` - Behoefte/noodzaak twijfels
- `competition` - Concurrent vergelijkingen
- `other` - Overige objecties

### addConversationMessage()

Voegt een bericht toe aan de conversation history.

```typescript
async function addConversationMessage(
  leadId: string, 
  role: 'user' | 'assistant', 
  content: string, 
  channel: string
): Promise<LeadContext | undefined>
```

---

## Types

### LeadContext

De complete context van een lead.

```typescript
interface LeadContext {
  id: string;
  leadData: LeadData;
  status: LeadStatus;
  currentPhase: SpinPhase;
  channel: ChannelType;
  conversationHistory: Message[];
  painPoints: PainPoint[];
  objections: Objection[];
  businessContext?: string;
  qualificationScore?: number;
  nextSteps?: string[];
  notes?: string;
  lastInteraction: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### BusinessContext

Configuratie voor de business context van de agent.

```typescript
interface BusinessContext {
  companyName: string;
  industry: string;
  valueProposition: string;
  targetMarket: string;
  competitiveAdvantages: string[];
  products: Product[];
  salesProcessSteps?: string[];
  commonObjections?: CommonObjection[];
}
```

### Product

Product/service definitie.

```typescript
interface Product {
  name: string;
  description: string;
  benefits: string[];
  pricing?: string;
}
```

### PainPoint

Een geïdentificeerd klant probleem.

```typescript
interface PainPoint {
  category: 'operational' | 'financial' | 'strategic' | 'technical' | 'compliance' | 'other';
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  impact?: string;
  timestamp: Date;
}
```

### Objection

Een klant objectie of bezwaar.

```typescript
interface Objection {
  type: 'price' | 'timing' | 'authority' | 'need' | 'competition' | 'other';
  description: string;
  response?: string;
  resolved: boolean;
  timestamp: Date;
}
```

### LeadData

Basis lead informatie.

```typescript
interface LeadData {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  position?: string;
  industry?: string;
  companySize?: string;
  budget?: string;
  timeline?: string;
  decisionMaker?: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### ChannelConfig

Configuratie voor een specifiek communicatiekanaal.

```typescript
interface ChannelConfig {
  type: ChannelType;
  maxMessageLength: number;
  supportsFormatting: boolean;
  preferredTone: 'casual' | 'professional' | 'friendly' | 'formal';
  responseStyle: 'brief' | 'detailed' | 'structured' | 'conversational';
}
```

---

## Utilities

### Logger

Structured logging utility voor debugging en monitoring.

```typescript
interface Logger {
  info(message: string, context?: LogContext, meta?: LogMeta): void;
  warn(message: string, context?: LogContext, meta?: LogMeta): void;
  error(message: string, context?: LogContext, meta?: LogMeta): void;
  debug(message: string, context?: LogContext, meta?: LogMeta): void;
  performance(message: string, startTime: number, context?: LogContext, meta?: LogMeta): void;
}
```

**Usage:**
```typescript
import { logger } from '@appointiplier/single-agent';

logger.info('Processing message', { leadId, messageLength: 50 }, { action: 'message_process' });
logger.performance('Message processed', startTime, {}, { leadId, action: 'complete' });
```

### Error Handling

De package implementeert graceful error handling met fallbacks:

1. **AI Response Failures** → Contextual fallback responses op basis van SPIN phase
2. **Schema Validation Errors** → Minimal valid schema met low confidence
3. **Context Store Errors** → Logged warnings met continuation
4. **Network Issues** → Retry logic en user-friendly error messages

### Performance Considerations

- **Async Operations**: Alle I/O operaties zijn async voor non-blocking performance
- **Memory Management**: Context store gebruikt Map voor snelle lookups
- **AI Batching**: Waar mogelijk worden AI calls gebatched voor efficiency
- **Caching**: Qualification scores worden gecached tot context update

---

## Advanced Usage

### Custom AI Models

```typescript
// In future versions
const agent = new SpinSalesAgent(businessContext, {
  model: 'gpt-4-turbo',
  temperature: 0.7,
  maxTokens: 1000
});
```

### Webhook Integration

```typescript
// Example webhook handler
app.post('/webhook/lead-message', async (req, res) => {
  const { leadId, message, channel } = req.body;
  
  try {
    const response = await agent.processMessage(leadId, message, channel);
    
    // Send response back via your channel
    await sendChannelMessage(channel, leadId, response);
    
    res.json({ success: true });
  } catch (error) {
    logger.error('Webhook processing failed', { error });
    res.status(500).json({ error: 'Processing failed' });
  }
});
```

### Batch Processing

```typescript
async function processBatch(messages: Array<{leadId: string, message: string, channel: ChannelType}>) {
  const results = await Promise.allSettled(
    messages.map(msg => agent.processMessage(msg.leadId, msg.message, msg.channel))
  );
  
  return results.map((result, index) => ({
    leadId: messages[index].leadId,
    success: result.status === 'fulfilled',
    response: result.status === 'fulfilled' ? result.value : null,
    error: result.status === 'rejected' ? result.reason : null
  }));
}
```

---

*Voor meer voorbeelden, zie de [examples directory](../examples/) in de repository.*