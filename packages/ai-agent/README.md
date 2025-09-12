# 🤖 Single AI Sales Agent

[![npm version](https://badge.fury.io/js/@appointiplier%2Fsingle-agent.svg)](https://badge.fury.io/js/@appointiplier%2Fsingle-agent)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Een intelligente AI sales agent die de SPIN-metodologie implementeert met multi-channel support en automatische lead context tracking. Perfect voor het automatiseren van sales processen via WhatsApp, email, webchat en social media.

## ✨ Features

- 🎯 **SPIN Methodology**: Volledige implementatie van Situation, Problem, Implication, Need-payoff en Closing fasen
- 📱 **Multi-Channel Support**: WhatsApp, Email, WebChat, Social Media met channel-specifieke formatting
- 🧠 **AI-Driven Progression**: Intelligente status en fase progressie op basis van conversatie context
- 📊 **BANT Qualification**: Automatische Budget, Authority, Need, Timeline scoring
- 🔍 **Pain Point Detection**: Automatische identificatie en categorisering van klant pain points
- 🛡️ **Objection Handling**: Intelligente objectie detectie en response tracking
- 📈 **Real-time Context**: Volledige lead context management met persistence
- 🎨 **Channel-Optimized**: Verschillende response stijlen per communicatiekanaal

## 🚀 Quick Start

### Installation

```bash
npm install @appointiplier/single-agent
```

### Basic Usage

```typescript
import { SpinSalesAgent, BusinessContext } from '@appointiplier/single-agent';

// Configure your business context
const businessContext: BusinessContext = {
  companyName: "TechFlow Solutions",
  industry: "B2B SaaS",
  valueProposition: "We help businesses automate workflows and increase productivity by 40%",
  targetMarket: "Mid-size companies (50-500 employees) struggling with manual processes",
  competitiveAdvantages: [
    "No-code setup in under 30 minutes",
    "AI-powered workflow optimization",
    "24/7 customer support",
    "ROI guarantee within 90 days"
  ],
  products: [
    {
      name: "WorkflowPro",
      description: "Complete workflow automation platform",
      benefits: [
        "Reduce manual tasks by 60%",
        "Improve team collaboration",
        "Real-time analytics and reporting"
      ],
      pricing: "Starting at $49/user/month"
    }
  ]
};

// Initialize the agent
const agent = new SpinSalesAgent(businessContext);

// Process a message
const response = await agent.processMessage(
  'lead-123',           // Lead ID
  'Hi, I need help with our manual processes', // Message
  'whatsapp'           // Channel
);

console.log(response); // AI-generated response following SPIN methodology
```

## 📋 Table of Contents

- [Installation](#installation)
- [Core Concepts](#core-concepts)
- [API Reference](#api-reference)
- [Channel Configuration](#channel-configuration)
- [SPIN Methodology](#spin-methodology)
- [Lead Management](#lead-management)
- [Examples](#examples)
- [TypeScript Support](#typescript-support)
- [Contributing](#contributing)

## 🎯 Core Concepts

### SPIN Methodology

De agent implementeert de bewezen SPIN sales methodologie:

1. **Situation** - Verzamel informatie over de huidige situatie van de prospect
2. **Problem** - Identificeer problemen en uitdagingen 
3. **Implication** - Verken de gevolgen en impact van problemen
4. **Need-payoff** - Laat de prospect de waarde van een oplossing articuleren
5. **Closing** - Beweeg naar concrete volgende stappen

### Lead Context Management

Elke lead krijgt een volledige context die automatisch wordt bijgehouden:

```typescript
interface LeadContext {
  id: string;
  status: LeadStatus;           // new, contacted, qualified, proposal, etc.
  currentPhase: SpinPhase;      // situation, problem, implication, etc.
  channel: ChannelType;         // whatsapp, email, webchat, social
  painPoints: PainPoint[];      // Gedetecteerde pain points
  objections: Objection[];      // Geuite objecties
  conversationHistory: Message[]; // Volledige gesprek geschiedenis
  qualificationScore: number;   // BANT score (0-100)
  // ... meer velden
}
```

### AI-Driven Progression

De agent gebruikt AI om intelligente beslissingen te maken over:
- Wanneer over te gaan naar de volgende SPIN fase
- Hoe de lead status te progresseren
- Welke qualification score toe te kennen
- Hoe objecties aan te pakken

## 📖 API Reference

### SpinSalesAgent

De hoofdklasse voor de sales agent.

#### Constructor

```typescript
new SpinSalesAgent(businessContext: BusinessContext)
```

#### Methods

##### processMessage()

Verwerkt een inkomend bericht en genereert een response.

```typescript
async processMessage(
  leadId: string,
  message: string,
  channel: ChannelType
): Promise<string>
```

**Parameters:**
- `leadId` - Unieke identifier voor de lead
- `message` - Het inkomende bericht van de prospect
- `channel` - Het communicatiekanaal ('whatsapp' | 'email' | 'webchat' | 'social')

**Returns:** AI-gegenereerde response string

##### getLeadContext()

Haalt de volledige lead context op.

```typescript
async getLeadContext(leadId: string): Promise<LeadContext | undefined>
```

##### updateQualificationScore()

Herberekent en update de qualification score.

```typescript
async updateQualificationScore(leadId: string): Promise<number | undefined>
```

### Context Store Functions

#### saveContext()
```typescript
async saveContext(ctx: LeadContext): Promise<void>
```

#### loadContext()
```typescript
async loadContext(id: string): Promise<LeadContext | undefined>
```

#### addPainPoint()
```typescript
async addPainPoint(leadId: string, painPoint: Omit<PainPoint, 'timestamp'>): Promise<LeadContext | undefined>
```

#### addObjection()
```typescript
async addObjection(leadId: string, objection: Omit<Objection, 'timestamp'>): Promise<LeadContext | undefined>
```

## 📱 Channel Configuration

### WhatsApp

```typescript
{
  type: 'whatsapp',
  maxMessageLength: 4096,
  supportsFormatting: false,
  preferredTone: 'casual',
  responseStyle: 'brief'
}
```

**Specifieke regels:**
- Max 1 vraag per bericht
- Casual tone met emojis
- Korte, natuurlijke zinnen
- Geen markdown formatting

### Email

```typescript
{
  type: 'email',
  maxMessageLength: 10000,
  supportsFormatting: true,
  preferredTone: 'professional',
  responseStyle: 'structured'
}
```

**Specifieke regels:**
- Meerdere vragen toegestaan
- Professionele structuur
- Markdown formatting ondersteund
- Langere content mogelijk

### WebChat

```typescript
{
  type: 'webchat',
  maxMessageLength: 2000,
  supportsFormatting: true,
  preferredTone: 'friendly',
  responseStyle: 'conversational'
}
```

### Social Media

```typescript
{
  type: 'social',
  maxMessageLength: 280,
  supportsFormatting: false,
  preferredTone: 'casual',
  responseStyle: 'brief'
}
```

## 🎯 SPIN Methodology Implementation

### Situation Phase

De agent verzamelt informatie over:
- Huidige processen en tools
- Business context en omgeving
- Team structuur en verantwoordelijkheden
- Workflow en operationele details

### Problem Phase

Focus op het identificeren van:
- Uitdagingen met huidige situatie
- Pain points en frustraties
- Gaps in huidige oplossingen
- Operationele, financiële of strategische problemen

### Implication Phase

Verkenning van:
- Impact van problemen op business
- Kosten van niet-handelen
- Effect op andere business areas
- Urgentie en belangrijkheid

### Need-payoff Phase

Prospect laten articuleren:
- Waarde van een oplossing
- ROI en business impact
- Gewenste benefits
- Motivatie voor verandering

### Closing Phase

Beweging naar actie:
- Solution presentatie
- Objectie behandeling
- Concrete volgende stappen
- Commitment en urgentie

## 📊 Lead Management

### Lead Statussen

```typescript
type LeadStatus = 
  | 'new'           // Nieuwe lead
  | 'contacted'     // Eerste contact gemaakt
  | 'qualified'     // BANT informatie verzameld
  | 'proposal'      // Voorstel fase
  | 'negotiation'   // Onderhandeling
  | 'closed_won'    // Deal gesloten
  | 'closed_lost'   // Deal verloren
  | 'nurture';      // Lange termijn nurturing
```

### Qualification Scoring

BANT scoring systeem (0-100):
- **Budget**: 25 punten
- **Authority**: 25 punten (decision maker status)
- **Need**: 15 punten (pain points gewogen op severity)
- **Timeline**: 20 punten
- **Engagement**: 10 punten (conversation length)
- **SPIN Progress**: 0-20 punten (fase bonus)

### Pain Point Categories

```typescript
type PainPointCategory = 
  | 'operational'    // Operationele uitdagingen
  | 'financial'      // Financiële problemen
  | 'strategic'      // Strategische issues
  | 'technical'      // Technische beperkingen
  | 'compliance'     // Compliance/regelgeving
  | 'other';         // Overige categorieën
```

## 💡 Examples

### Basic WhatsApp Conversation

```typescript
const agent = new SpinSalesAgent(businessContext);

// Initial contact
let response = await agent.processMessage(
  'lead-001', 
  'Hi, I heard about your automation solutions', 
  'whatsapp'
);
// Response: "Hey! Great to hear from you! What kind of processes are you looking to automate? 😊"

// Situation gathering
response = await agent.processMessage(
  'lead-001',
  'We use spreadsheets for everything and it takes forever',
  'whatsapp'
);
// Response: "That sounds really frustrating! How much time does your team spend on spreadsheet work daily?"

// Problem identification
response = await agent.processMessage(
  'lead-001',
  'About 3-4 hours per day just on manual data entry',
  'whatsapp'
);
// Response: "Wow, that's a lot of valuable time! What happens when someone makes a mistake in those spreadsheets?"
```

### Email Conversation

```typescript
const response = await agent.processMessage(
  'lead-002',
  `Hi,
  
  I'm interested in your workflow automation platform. We're a 150-person company struggling with manual processes across multiple departments.
  
  Can you provide more information about pricing and implementation?
  
  Best regards,
  Jane Smith`,
  'email'
);

// Response will be professionally structured with multiple points addressed
```

### Custom Business Context

```typescript
const saasBusinessContext: BusinessContext = {
  companyName: "DataFlow Pro",
  industry: "Data Analytics SaaS",
  valueProposition: "Transform your data into actionable insights with AI-powered analytics",
  targetMarket: "Enterprise companies with complex data requirements",
  competitiveAdvantages: [
    "Real-time processing of petabyte-scale data",
    "No-code visual query builder",
    "Enterprise-grade security and compliance",
    "AI-powered anomaly detection"
  ],
  products: [
    {
      name: "DataFlow Enterprise",
      description: "Complete data analytics platform",
      benefits: [
        "Process 10TB+ data in real-time",
        "50+ pre-built industry connectors",
        "Advanced ML algorithms included",
        "24/7 enterprise support"
      ],
      pricing: "Custom enterprise pricing"
    }
  ]
};

const enterpriseAgent = new SpinSalesAgent(saasBusinessContext);
```

## 🔧 Advanced Configuration

### Custom Channel Configuration

```typescript
import { ChannelFormatter, ChannelConfig } from '@appointiplier/single-agent';

const customConfig: ChannelConfig = {
  type: 'whatsapp',
  maxMessageLength: 500,        // Shorter messages
  supportsFormatting: false,
  preferredTone: 'casual',
  responseStyle: 'brief'
};

const formatter = new ChannelFormatter('whatsapp', customConfig);
```

### Status Management

```typescript
import { StatusManager } from '@appointiplier/single-agent';

// Check if transition is allowed
const canTransition = StatusManager.canTransitionStatus('contacted', 'qualified');

// Manual status transition
await StatusManager.transitionStatus('lead-123', 'qualified', 'Manual qualification by sales rep');

// Get next possible statuses
const nextStatuses = StatusManager.getNextPossibleStatuses('contacted');
```

## 📝 TypeScript Support

Het package is volledig geschreven in TypeScript en biedt complete type definitions:

```typescript
import type {
  LeadContext,
  BusinessContext,
  SpinPhase,
  LeadStatus,
  PainPoint,
  Objection,
  ChannelType
} from '@appointiplier/single-agent';
```

Alle interfaces zijn volledig gedocumenteerd en type-safe.

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run type checking
npm run type-check

# Run linting
npm run lint
```

## 📈 Performance

- **Response Time**: Gemiddeld 2-5 seconden per message processing
- **Memory Usage**: ~50MB voor actieve agent instance
- **Concurrent Leads**: Ondersteunt duizenden actieve lead contexts
- **Scalability**: Horizontaal schaalbaar door stateless design

## 🔒 Security

- **No Data Persistence**: Standaard in-memory storage (configureerbaar)
- **Input Validation**: Alle inputs worden gevalideerd met Zod schemas
- **Rate Limiting**: Implementeer rate limiting in je applicatie
- **API Keys**: Vereis OpenAI API key voor AI functionaliteit

## ⚠️ Limitations

- **OpenAI Dependency**: Vereist OpenAI API access voor AI functionaliteit
- **Memory Storage**: Standaard opslag is tijdelijk (restart = data loss)
- **Single Language**: Momenteel alleen Nederlandse prompts
- **Rate Limits**: Onderhevig aan OpenAI API rate limits

## 🛣️ Roadmap

- [ ] Multi-language support (English, German, French)
- [ ] Persistent storage adapters (Redis, MongoDB, PostgreSQL)
- [ ] Advanced analytics and reporting
- [ ] Webhook integrations
- [ ] Voice call support
- [ ] Video chat integration
- [ ] CRM integrations (HubSpot, Salesforce)
- [ ] A/B testing voor prompts

## 🤝 Contributing

Zie [CONTRIBUTING.md](CONTRIBUTING.md) voor bijdrage richtlijnen.

## 📄 License

MIT License - zie [LICENSE](LICENSE) voor details.

## 🆘 Support

- **Documentation**: [Full API Docs](docs/api.md)
- **Examples**: [Example Repository](examples/)
- **Issues**: [GitHub Issues](https://github.com/appointiplier/single-agent/issues)
- **Discussions**: [GitHub Discussions](https://github.com/appointiplier/single-agent/discussions)

---

**Gebouwd met ❤️ door het Appointiplier team**