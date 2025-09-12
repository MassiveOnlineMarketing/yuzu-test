# TypeScript Types Documentation

## Core Types

### `BusinessContext`

Defines the business context that powers the AI sales agent's knowledge and approach.

```typescript
interface BusinessContext {
  companyName: string;
  industry: string;
  valueProposition: string;
  targetMarket: string;
  competitiveAdvantages: string[];
  products: Product[];
}
```

**Properties:**
- `companyName`: Your company's name
- `industry`: The industry you operate in (e.g., "B2B SaaS", "E-commerce")
- `valueProposition`: Core value proposition that addresses customer pain points
- `targetMarket`: Description of your ideal customer profile
- `competitiveAdvantages`: Array of key differentiators
- `products`: Array of products/services you offer

### `Product`

Represents a product or service in your business context.

```typescript
interface Product {
  name: string;
  description: string;
  benefits: string[];
  pricing: string;
}
```

**Properties:**
- `name`: Product name
- `description`: Brief product description
- `benefits`: Array of key benefits/features
- `pricing`: Pricing information (can be descriptive)

### `LeadContext`

Complete context and history for a lead throughout the sales process.

```typescript
interface LeadContext {
  leadId: string;
  status: LeadStatus;
  currentPhase: SpinPhase;
  qualificationScore: number;
  conversationHistory: ConversationMessage[];
  painPoints: PainPoint[];
  objections: Objection[];
  budget?: string;
  authority?: string;
  need?: string;
  timeline?: string;
  createdAt: Date;
  lastInteraction: Date;
}
```

**Properties:**
- `leadId`: Unique identifier for the lead
- `status`: Current lead status (see `LeadStatus`)
- `currentPhase`: Current SPIN selling phase (see `SpinPhase`)
- `qualificationScore`: BANT qualification score (0-100)
- `conversationHistory`: Complete message history
- `painPoints`: Identified pain points and challenges
- `objections`: Raised objections and concerns
- `budget`: Budget information (BANT)
- `authority`: Decision-making authority (BANT)
- `need`: Identified needs (BANT)
- `timeline`: Purchase timeline (BANT)
- `createdAt`: Lead creation timestamp
- `lastInteraction`: Last interaction timestamp

### `ConversationMessage`

Individual message in the conversation history.

```typescript
interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  channel: ChannelType;
  metadata?: Record<string, any>;
}
```

**Properties:**
- `role`: Message sender ('user' for prospect, 'assistant' for AI agent)
- `content`: Message content
- `timestamp`: Message timestamp
- `channel`: Communication channel used
- `metadata`: Optional channel-specific metadata

### `PainPoint`

Identified customer pain point or challenge.

```typescript
interface PainPoint {
  category: 'operational' | 'financial' | 'strategic' | 'technical' | 'personal';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  impact?: string;
  discoveredAt: Date;
}
```

**Properties:**
- `category`: Type of pain point
- `severity`: Impact severity level
- `description`: Detailed description
- `impact`: Business impact (optional)
- `discoveredAt`: When it was identified

### `Objection`

Customer objection or concern.

```typescript
interface Objection {
  type: 'price' | 'timing' | 'authority' | 'need' | 'trust' | 'competitor' | 'features' | 'other';
  description: string;
  handled: boolean;
  response?: string;
  raisedAt: Date;
}
```

**Properties:**
- `type`: Objection category
- `description`: Objection details
- `handled`: Whether it's been addressed
- `response`: AI agent's response (optional)
- `raisedAt`: When it was raised

## Enums

### `LeadStatus`

Current lead status in the sales pipeline.

```typescript
type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost' | 'nurturing';
```

**Values:**
- `new`: Initial contact, no qualification yet
- `contacted`: First interaction completed
- `qualified`: Meets qualification criteria (BANT)
- `proposal`: Proposal or quote sent
- `negotiation`: In negotiation phase
- `closed_won`: Deal won
- `closed_lost`: Deal lost
- `nurturing`: Long-term nurturing required

### `SpinPhase`

Current phase in the SPIN selling methodology.

```typescript
type SpinPhase = 'situation' | 'problem' | 'implication' | 'need_payoff' | 'closing';
```

**Values:**
- `situation`: Gathering situational information
- `problem`: Identifying problems and challenges
- `implication`: Exploring implications of problems
- `need_payoff`: Discussing benefits and value
- `closing`: Moving towards close/next steps

### `ChannelType`

Supported communication channels.

```typescript
type ChannelType = 'whatsapp' | 'email' | 'webchat' | 'social';
```

**Values:**
- `whatsapp`: WhatsApp Business API
- `email`: Email communication
- `webchat`: Website chat widget
- `social`: Social media platforms

## Channel Configuration

### `ChannelConfig`

Configuration for channel-specific behavior.

```typescript
interface ChannelConfig {
  type: ChannelType;
  maxMessageLength: number;
  supportsFormatting: boolean;
  preferredTone: 'casual' | 'professional' | 'friendly' | 'formal';
  responseStyle: 'brief' | 'detailed' | 'structured' | 'conversational';
}
```

**Properties:**
- `type`: Channel type
- `maxMessageLength`: Maximum message length
- `supportsFormatting`: Whether markdown formatting is supported
- `preferredTone`: Preferred communication tone
- `responseStyle`: Preferred response structure

## Response Types

### `ProcessMessageResponse`

Response from processing a message (internal type).

```typescript
interface ProcessMessageResponse {
  response: string;
  newPhase?: SpinPhase;
  newStatus?: LeadStatus;
  painPoints?: PainPoint[];
  objections?: Objection[];
  qualificationData?: {
    budget?: string;
    authority?: string;
    need?: string;
    timeline?: string;
  };
}
```

## Usage Examples

### Basic Type Usage

```typescript
import { BusinessContext, SpinSalesAgent, ChannelType } from '@appointiplier/single-agent';

const businessContext: BusinessContext = {
  companyName: "TechFlow Solutions",
  industry: "B2B SaaS",
  valueProposition: "Automate workflows and increase productivity by 40%",
  targetMarket: "Mid-size companies (50-500 employees)",
  competitiveAdvantages: [
    "No-code setup in under 30 minutes",
    "AI-powered optimization"
  ],
  products: [
    {
      name: "WorkflowPro",
      description: "Complete workflow automation platform",
      benefits: ["Reduce manual tasks by 60%", "Improve collaboration"],
      pricing: "Starting at $49/user/month"
    }
  ]
};

const agent = new SpinSalesAgent(businessContext);
```

### Working with Lead Context

```typescript
// Get lead context with full type safety
const context = await agent.getLeadContext('lead-123');

if (context) {
  console.log(`Lead ${context.leadId} is in ${context.currentPhase} phase`);
  console.log(`Qualification score: ${context.qualificationScore}%`);
  
  // Type-safe access to pain points
  context.painPoints.forEach(pain => {
    console.log(`${pain.severity} ${pain.category}: ${pain.description}`);
  });
}
```

### Channel-Specific Processing

```typescript
// Process messages with channel-specific formatting
const channels: ChannelType[] = ['whatsapp', 'email', 'webchat', 'social'];

for (const channel of channels) {
  const response = await agent.processMessage(
    'lead-123', 
    'Hello, I need help with automation', 
    channel
  );
  
  console.log(`${channel} response:`, response);
}
```

## Type Guards

### `isValidChannelType`

```typescript
function isValidChannelType(channel: string): channel is ChannelType {
  return ['whatsapp', 'email', 'webchat', 'social'].includes(channel);
}

// Usage
const userInput = 'whatsapp';
if (isValidChannelType(userInput)) {
  // userInput is now typed as ChannelType
  await agent.processMessage('lead-123', 'Hello', userInput);
}
```

### `isQualifiedLead`

```typescript
function isQualifiedLead(context: LeadContext): boolean {
  return context.qualificationScore >= 70 && 
         context.status !== 'new' && 
         context.painPoints.length > 0;
}
```

## Advanced Types

### Custom Context Extensions

You can extend the base types for your specific use case:

```typescript
interface CustomLeadContext extends LeadContext {
  companySize?: 'small' | 'medium' | 'large' | 'enterprise';
  industry?: string;
  previousSolutions?: string[];
  referralSource?: string;
}

interface CustomBusinessContext extends BusinessContext {
  territories?: string[];
  partnerships?: string[];
  certifications?: string[];
}
```

### Generic Message Processing

```typescript
interface MessageProcessor<T extends ChannelType> {
  processMessage(
    leadId: string, 
    message: string, 
    channel: T
  ): Promise<string>;
  
  getChannelConfig(channel: T): ChannelConfig;
}

// Implementation
class CustomAgent implements MessageProcessor<'whatsapp'> {
  async processMessage(leadId: string, message: string, channel: 'whatsapp') {
    // WhatsApp-specific processing
    return "WhatsApp response";
  }
  
  getChannelConfig(channel: 'whatsapp'): ChannelConfig {
    return {
      type: 'whatsapp',
      maxMessageLength: 4096,
      supportsFormatting: false,
      preferredTone: 'casual',
      responseStyle: 'brief'
    };
  }
}
```

## Migration Guide

### From v1.x to v2.x (Future)

When upgrading between versions, type changes will be documented here with migration examples and deprecation notices.

---

*For more examples and implementation details, see the [API Documentation](./api.md) and [Examples](../examples/).*