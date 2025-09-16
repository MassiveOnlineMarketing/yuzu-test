# 📱 Unipile Multi-Channel Messaging Integration

**Integration Date:** September 2024
**Unipile Channels:** WhatsApp, LinkedIn, Facebook Messenger, Instagram, X (Twitter), Telegram
**Architecture Pattern:** Multi-Agent Channel Routing

---

## 📋 Integration Overview

This document outlines the integration of Unipile's multi-channel messaging platform into Yuzu's multi-agent architecture. Unipile provides unified access to 6+ messaging channels through a single API.

### **Supported Channels**
- **WhatsApp Business** - Primary customer communication
- **LinkedIn** - B2B professional outreach
- **Facebook Messenger** - Social commerce
- **Instagram Direct** - Visual brand engagement
- **X (Twitter) DMs** - Public engagement to private
- **Telegram** - Tech-savvy audience, international

---

## 🏗️ Architecture Integration

### **Channel Flow in Multi-Agent System**
```mermaid
graph TD
    A[Unipile Webhook] --> B[Channel Router]
    B --> C{Agent Detection}
    C -->|Healthcare| D[HealthcareAppointmentAgent]
    C -->|E-commerce| E[EcommerceSalesAgent]
    C -->|B2B| F[SpinSalesAgent]
    C -->|SaaS| G[SaaSConversionAgent]

    D --> H[Message Processor]
    E --> H
    F --> H
    G --> H

    H --> I[Response Generator]
    I --> J[Channel Adapter]
    J --> K[Unipile API]
    K --> L[WhatsApp/LinkedIn/etc.]
```

### **Package Structure**
```
@repo/integrations/src/
├── unipile/
│   ├── api.ts              # Core Unipile API client
│   ├── webhooks.ts         # Webhook handling
│   ├── channels/           # Channel-specific logic
│   │   ├── whatsapp.ts     # WhatsApp formatting
│   │   ├── linkedin.ts     # LinkedIn business rules
│   │   ├── messenger.ts    # Facebook Messenger
│   │   ├── instagram.ts    # Instagram Direct
│   │   ├── twitter.ts      # X (Twitter) DMs
│   │   └── telegram.ts     # Telegram
│   └── types.ts            # Unipile API types

@repo/channels/src/         # Channel adapters (as per architecture)
├── unipile/
│   ├── UnipileAdapter.ts   # Main adapter
│   ├── formatters/         # Channel-specific formatting
│   └── handlers/           # Channel-specific handlers
```

---

## 🔧 Implementation Steps

### **Phase 1: Unipile API Integration**

#### **Step 1.1: Create Unipile API Client**
**Create `packages/integrations/src/unipile/api.ts`:**
```typescript
export interface UnipileConfig {
  apiKey: string;
  baseUrl: string;
  webhookSecret: string;
}

export interface UnipileMessage {
  id: string;
  channel: UnipileChannel;
  accountId: string;
  contactId: string;
  text: string;
  attachments?: UnipileAttachment[];
  timestamp: string;
  metadata: Record<string, any>;
}

export interface UnipileChannel {
  type: 'whatsapp' | 'linkedin' | 'messenger' | 'instagram' | 'twitter' | 'telegram';
  accountId: string;
  displayName: string;
}

export class UnipileApiClient {
  constructor(private config: UnipileConfig) {}

  async sendMessage(channelId: string, contactId: string, message: string, options?: {
    attachments?: UnipileAttachment[];
    replyToId?: string;
  }): Promise<UnipileMessage> {
    const response = await fetch(`${this.config.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        channel_id: channelId,
        contact_id: contactId,
        text: message,
        ...options
      })
    });

    if (!response.ok) {
      throw new Error(`Unipile API error: ${response.statusText}`);
    }

    return await response.json();
  }

  async getChannels(accountId?: string): Promise<UnipileChannel[]> {
    const url = accountId
      ? `${this.config.baseUrl}/channels?account_id=${accountId}`
      : `${this.config.baseUrl}/channels`;

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`
      }
    });

    return await response.json();
  }

  async getContactInfo(channelId: string, contactId: string): Promise<UnipileContact> {
    const response = await fetch(
      `${this.config.baseUrl}/contacts/${contactId}?channel_id=${channelId}`,
      {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`
        }
      }
    );

    return await response.json();
  }
}
```

#### **Step 1.2: Create Channel-Specific Handlers**
**Create `packages/integrations/src/unipile/channels/whatsapp.ts`:**
```typescript
import type { UnipileMessage, UnipileChannel } from '../types';

export interface WhatsAppMessage extends UnipileMessage {
  channel: UnipileChannel & { type: 'whatsapp' };
  whatsapp?: {
    phoneNumber: string;
    businessAccount: string;
    messageType: 'text' | 'image' | 'document' | 'audio' | 'video';
  };
}

export class WhatsAppHandler {
  static isWhatsAppMessage(message: UnipileMessage): message is WhatsAppMessage {
    return message.channel.type === 'whatsapp';
  }

  static formatOutgoingMessage(text: string, options?: {
    businessName?: string;
    includeEmojis?: boolean;
  }): string {
    let formatted = text;

    if (options?.includeEmojis) {
      // Add appropriate emojis for WhatsApp context
      formatted = this.addContextualEmojis(formatted);
    }

    if (options?.businessName) {
      // Add business signature if needed
      formatted += `\n\n${options.businessName}`;
    }

    return formatted;
  }

  static extractBusinessContext(message: WhatsAppMessage): {
    isBusinessHours: boolean;
    urgencyLevel: 'low' | 'medium' | 'high';
    customerType: 'new' | 'returning' | 'vip';
  } {
    // WhatsApp business logic
    const now = new Date();
    const hour = now.getHours();

    return {
      isBusinessHours: hour >= 9 && hour <= 17,
      urgencyLevel: this.detectUrgency(message.text),
      customerType: this.detectCustomerType(message.metadata)
    };
  }

  private static addContextualEmojis(text: string): string {
    // Add emojis appropriate for WhatsApp business communication
    return text
      .replace(/appointment|afspraak/gi, '📅 $&')
      .replace(/urgent|spoed/gi, '🚨 $&')
      .replace(/thank|bedankt/gi, '🙏 $&');
  }

  private static detectUrgency(text: string): 'low' | 'medium' | 'high' {
    const urgentWords = /urgent|emergency|spoed|direct|immediately|nu/gi;
    const mediumWords = /soon|snel|today|vandaag/gi;

    if (urgentWords.test(text)) return 'high';
    if (mediumWords.test(text)) return 'medium';
    return 'low';
  }

  private static detectCustomerType(metadata: Record<string, any>): 'new' | 'returning' | 'vip' {
    // Logic based on contact history, previous interactions, etc.
    if (metadata.previousMessages > 10) return 'vip';
    if (metadata.previousMessages > 0) return 'returning';
    return 'new';
  }
}
```

**Create `packages/integrations/src/unipile/channels/linkedin.ts`:**
```typescript
import type { UnipileMessage, UnipileChannel } from '../types';

export interface LinkedInMessage extends UnipileMessage {
  channel: UnipileChannel & { type: 'linkedin' };
  linkedin?: {
    profileUrl: string;
    companyName?: string;
    industry?: string;
    connectionLevel: '1st' | '2nd' | '3rd' | 'none';
  };
}

export class LinkedInHandler {
  static isLinkedInMessage(message: UnipileMessage): message is LinkedInMessage {
    return message.channel.type === 'linkedin';
  }

  static formatOutgoingMessage(text: string, options?: {
    recipientTitle?: string;
    senderName?: string;
    formal?: boolean;
  }): string {
    let formatted = text;

    if (options?.formal !== false) {
      // LinkedIn is typically more formal
      formatted = this.makeFormal(formatted);
    }

    if (options?.recipientTitle && options?.senderName) {
      // Professional greeting
      formatted = `Hi ${options.recipientTitle},\n\n${formatted}\n\nBest regards,\n${options.senderName}`;
    }

    return formatted;
  }

  static extractProfessionalContext(message: LinkedInMessage): {
    seniority: 'junior' | 'mid' | 'senior' | 'executive';
    industry: string;
    companySize: 'startup' | 'sme' | 'enterprise';
    connectionWorth: number; // 0-1 score
  } {
    return {
      seniority: this.detectSeniority(message.linkedin?.profileUrl || ''),
      industry: message.linkedin?.industry || 'unknown',
      companySize: this.detectCompanySize(message.linkedin?.companyName || ''),
      connectionWorth: this.calculateConnectionWorth(message.linkedin)
    };
  }

  private static makeFormal(text: string): string {
    return text
      .replace(/hey|hi/gi, 'Hello')
      .replace(/thanks/gi, 'Thank you')
      .replace(/ok/gi, 'Understood')
      .replace(/\!+/g, '.'); // Replace multiple exclamations with periods
  }

  private static detectSeniority(profileUrl: string): 'junior' | 'mid' | 'senior' | 'executive' {
    // Logic to detect seniority based on profile information
    // This would typically come from LinkedIn profile data via Unipile
    return 'mid'; // Default
  }

  private static detectCompanySize(companyName: string): 'startup' | 'sme' | 'enterprise' {
    // Logic to detect company size
    return 'sme'; // Default
  }

  private static calculateConnectionWorth(linkedin?: LinkedInMessage['linkedin']): number {
    if (!linkedin) return 0.3;

    let worth = 0.5; // Base score

    if (linkedin.connectionLevel === '1st') worth += 0.3;
    else if (linkedin.connectionLevel === '2nd') worth += 0.15;

    if (linkedin.industry) worth += 0.1;
    if (linkedin.companyName) worth += 0.1;

    return Math.min(worth, 1.0);
  }
}
```

### **Phase 2: Channel Adapter Integration**

#### **Step 2.1: Create Main Unipile Adapter**
**Create `packages/channels/src/unipile/UnipileAdapter.ts`:**
```typescript
import { UnipileApiClient } from '@repo/integrations/unipile/api';
import { WhatsAppHandler } from '@repo/integrations/unipile/channels/whatsapp';
import { LinkedInHandler } from '@repo/integrations/unipile/channels/linkedin';
import type { ChannelAdapter, SendMessageRequest, SendMessageResponse } from '@repo/core';

export class UnipileChannelAdapter implements ChannelAdapter {
  constructor(
    private client: UnipileApiClient,
    private channelConfig: UnipileChannelConfig
  ) {}

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
    try {
      // Format message based on channel type
      const formattedMessage = await this.formatMessageForChannel(
        request.message,
        request.channel,
        request.metadata
      );

      // Send via Unipile API
      const result = await this.client.sendMessage(
        request.channelId,
        request.recipientId,
        formattedMessage,
        {
          attachments: request.attachments,
          replyToId: request.replyToId
        }
      );

      return {
        messageId: result.id,
        channelId: request.channelId,
        timestamp: new Date(result.timestamp),
        status: 'sent',
        metadata: result.metadata
      };

    } catch (error) {
      return {
        messageId: '',
        channelId: request.channelId,
        timestamp: new Date(),
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        metadata: {}
      };
    }
  }

  private async formatMessageForChannel(
    message: string,
    channel: string,
    metadata?: Record<string, any>
  ): Promise<string> {
    const channelType = this.getChannelType(channel);

    switch (channelType) {
      case 'whatsapp':
        return WhatsAppHandler.formatOutgoingMessage(message, {
          businessName: this.channelConfig.businessName,
          includeEmojis: true
        });

      case 'linkedin':
        return LinkedInHandler.formatOutgoingMessage(message, {
          recipientTitle: metadata?.recipientName,
          senderName: this.channelConfig.senderName,
          formal: true
        });

      case 'messenger':
        return this.formatMessengerMessage(message, metadata);

      case 'instagram':
        return this.formatInstagramMessage(message, metadata);

      case 'twitter':
        return this.formatTwitterMessage(message, metadata);

      case 'telegram':
        return this.formatTelegramMessage(message, metadata);

      default:
        return message; // Fallback to original message
    }
  }

  private getChannelType(channelId: string): string {
    // Logic to determine channel type from channel ID
    // This would typically be provided by Unipile or stored in config
    return this.channelConfig.channelMappings[channelId] || 'unknown';
  }

  // Channel-specific formatting methods
  private formatMessengerMessage(message: string, metadata?: Record<string, any>): string {
    // Facebook Messenger specific formatting
    return message;
  }

  private formatInstagramMessage(message: string, metadata?: Record<string, any>): string {
    // Instagram Direct specific formatting
    return message;
  }

  private formatTwitterMessage(message: string, metadata?: Record<string, any>): string {
    // Twitter DM specific formatting (character limits, etc.)
    if (message.length > 280) {
      return message.substring(0, 277) + '...';
    }
    return message;
  }

  private formatTelegramMessage(message: string, metadata?: Record<string, any>): string {
    // Telegram specific formatting (markdown support, etc.)
    return message;
  }
}
```

#### **Step 2.2: Webhook Handler for Incoming Messages**
**Create `packages/integrations/src/unipile/webhooks.ts`:**
```typescript
import { UnipileApiClient } from './api';
import { WhatsAppHandler } from './channels/whatsapp';
import { LinkedInHandler } from './channels/linkedin';
import type { UnipileMessage } from './types';

export interface UnipileWebhookPayload {
  event: 'message_received' | 'message_sent' | 'message_read';
  data: UnipileMessage;
  timestamp: string;
}

export class UnipileWebhookHandler {
  constructor(
    private client: UnipileApiClient,
    private onMessageReceived: (message: ProcessedUnipileMessage) => Promise<void>
  ) {}

  async handleWebhook(payload: UnipileWebhookPayload): Promise<void> {
    if (payload.event !== 'message_received') {
      return; // Only handle incoming messages
    }

    const processedMessage = await this.processIncomingMessage(payload.data);
    await this.onMessageReceived(processedMessage);
  }

  private async processIncomingMessage(message: UnipileMessage): Promise<ProcessedUnipileMessage> {
    // Extract channel-specific context
    let channelContext: any = {};

    if (WhatsAppHandler.isWhatsAppMessage(message)) {
      channelContext = WhatsAppHandler.extractBusinessContext(message);
    } else if (LinkedInHandler.isLinkedInMessage(message)) {
      channelContext = LinkedInHandler.extractProfessionalContext(message);
    }

    // Get contact information
    const contactInfo = await this.client.getContactInfo(
      message.channel.accountId,
      message.contactId
    );

    return {
      id: message.id,
      channel: message.channel.type,
      channelId: message.channel.accountId,
      senderId: message.contactId,
      senderInfo: contactInfo,
      content: message.text,
      attachments: message.attachments || [],
      timestamp: new Date(message.timestamp),
      channelContext,
      metadata: message.metadata
    };
  }
}

export interface ProcessedUnipileMessage {
  id: string;
  channel: string;
  channelId: string;
  senderId: string;
  senderInfo: any;
  content: string;
  attachments: any[];
  timestamp: Date;
  channelContext: any;
  metadata: Record<string, any>;
}
```

### **Phase 3: Multi-Agent Integration**

#### **Step 3.1: Channel-Based Agent Routing**
**Update `packages/agents/src/orchestration/AgentRouter.ts`:**
```typescript
export class IntelligentAgentRouter {
  async routeMessage(request: ProcessMessageRequest): Promise<IAgent> {
    const routingFactors = await this.analyzeRoutingFactors(request);

    // Enhanced routing with channel-specific logic
    if (request.channel === 'whatsapp') {
      return await this.routeWhatsAppMessage(request, routingFactors);
    } else if (request.channel === 'linkedin') {
      return await this.routeLinkedInMessage(request, routingFactors);
    }

    // Standard routing for other channels
    return await this.findBestAgent(routingFactors);
  }

  private async routeWhatsAppMessage(
    request: ProcessMessageRequest,
    factors: RoutingFactors
  ): Promise<IAgent> {
    // WhatsApp is typically more personal/immediate
    // Route to appointment agents for healthcare
    // Route to sales agents for e-commerce

    const urgency = factors.channelContext?.urgencyLevel || 'medium';

    if (urgency === 'high' && factors.industry === 'healthcare') {
      return this.agentRegistry.get('healthcare-appointment-agent')!;
    }

    if (factors.businessModel === 'ecommerce') {
      return this.agentRegistry.get('ecommerce-sales-agent')!;
    }

    return await this.findBestAgent(factors);
  }

  private async routeLinkedInMessage(
    request: ProcessMessageRequest,
    factors: RoutingFactors
  ): Promise<IAgent> {
    // LinkedIn is typically B2B professional
    // Route to SPIN agent for complex sales
    // Route to demo agent for SaaS

    const connectionWorth = factors.channelContext?.connectionWorth || 0.5;
    const seniority = factors.channelContext?.seniority || 'mid';

    if (connectionWorth > 0.7 && seniority === 'executive') {
      return this.agentRegistry.get('spin-sales-agent')!;
    }

    if (factors.industry === 'saas') {
      return this.agentRegistry.get('saas-conversion-agent')!;
    }

    return this.agentRegistry.get('professional-consultation-agent')!;
  }
}
```

#### **Step 3.2: Agent Channel Awareness**
**Update agent implementations to be channel-aware:**
```typescript
export class HealthcareAppointmentAgent extends SpecializedAgent {
  async processMessage(request: ProcessMessageRequest): Promise<ProcessMessageResponse> {
    const response = await super.processMessage(request);

    // Customize response based on channel
    if (request.channel === 'whatsapp') {
      response.message = this.adaptForWhatsApp(response.message);
    } else if (request.channel === 'linkedin') {
      response.message = this.adaptForLinkedIn(response.message);
    }

    return response;
  }

  private adaptForWhatsApp(message: string): string {
    // More casual, emoji-friendly
    return message
      .replace(/Hello/gi, 'Hi')
      .replace(/appointment/gi, '📅 appointment')
      .replace(/urgent/gi, '🚨 urgent');
  }

  private adaptForLinkedIn(message: string): string {
    // More professional, formal
    return message
      .replace(/Hi/gi, 'Hello')
      .replace(/thanks/gi, 'Thank you')
      .replace(/!+/g, '.'); // Remove excessive exclamations
  }
}
```

---

## 🚀 API Integration Setup

### **Environment Configuration**
```bash
# .env
UNIPILE_API_KEY=your_unipile_api_key
UNIPILE_BASE_URL=https://api.unipile.com/v1
UNIPILE_WEBHOOK_SECRET=your_webhook_secret
```

### **Webhook Endpoint**
**Create `apps/api/app/api/webhooks/unipile/route.ts`:**
```typescript
import { UnipileWebhookHandler } from '@repo/integrations/unipile/webhooks';
import { ConversationOrchestrator } from '@repo/conversation';
import { NextRequest, NextResponse } from 'next/server';

const webhookHandler = new UnipileWebhookHandler(
  unipileClient,
  async (message) => {
    // Route to conversation orchestrator
    await ConversationOrchestrator.processMessage({
      leadId: message.senderId,
      message: message.content,
      channel: message.channel,
      channelId: message.channelId,
      metadata: {
        ...message.metadata,
        channelContext: message.channelContext,
        senderInfo: message.senderInfo
      }
    });
  }
);

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();

    // Verify webhook signature
    const signature = request.headers.get('x-unipile-signature');
    if (!verifyUnipileSignature(payload, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    await webhookHandler.handleWebhook(payload);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Unipile webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
```

---

## ✅ Integration Benefits

### **Multi-Channel Reach**
- **WhatsApp**: Immediate customer service, appointment booking
- **LinkedIn**: B2B lead generation, professional networking
- **Facebook Messenger**: Social commerce, casual inquiries
- **Instagram**: Visual engagement, brand building
- **Twitter**: Customer support, reputation management
- **Telegram**: Technical audiences, international reach

### **Channel-Optimized Responses**
```typescript
// Same inquiry, different channel adaptations:
const inquiry = "I need help with pricing";

// WhatsApp: "Hi! 😊 Happy to help with pricing info..."
// LinkedIn: "Hello, I'd be pleased to discuss our pricing options..."
// Twitter: "Hi! Here's our pricing breakdown: [link]"
```

### **Intelligent Agent Routing**
- **High-value LinkedIn connections** → SpinSalesAgent
- **Urgent WhatsApp messages** → HealthcareAppointmentAgent
- **Instagram product inquiries** → EcommerceSalesAgent
- **Technical Telegram questions** → SaaSConversionAgent

---

## 📋 Implementation Checklist

- [ ] **Setup Unipile API client** with authentication
- [ ] **Create channel-specific handlers** (WhatsApp, LinkedIn, etc.)
- [ ] **Build Unipile channel adapter** for outgoing messages
- [ ] **Setup webhook handler** for incoming messages
- [ ] **Update agent router** with channel-based routing
- [ ] **Make agents channel-aware** for response optimization
- [ ] **Create API webhook endpoint** for Unipile integration
- [ ] **Test multi-channel functionality** across all supported channels
- [ ] **Setup monitoring** for channel performance and reliability

---

## 🔗 Related Documentation

- **[Multi-Agent Architecture](../additional/08-multi-agent-architecture.md)** - Agent routing and specialization
- **[Package Structure](../architecture/01-package-structure.md)** - Integration and channel packages
- **[Channel Adapters](../architecture/03-agent-architecture.md)** - Channel formatting patterns
- **[Message Batching](../additional/06-message-batching.md)** - Multi-message handling per channel

**This integration transforms Yuzu into a true omnichannel AI platform, with specialized agents optimized for each communication channel!**