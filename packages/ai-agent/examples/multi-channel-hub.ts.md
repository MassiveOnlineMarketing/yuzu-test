#!/usr/bin/env npx tsx

/**
 * Multi-Channel Hub Example
 * 
 * Dit voorbeeld toont hoe je een gecentraliseerde hub bouwt die berichten van
 * verschillende kanalen (WhatsApp, Email, WebChat, Social) verwerkt met één agent.
 * Perfect voor bedrijven die omnichannel customer communication willen.
 */

import { SpinSalesAgent, BusinessContext, ChannelType, loadContext } from '../src/index';

// Universal business context voor alle kanalen
const omnichannelBusinessContext: BusinessContext = {
  companyName: "OmniConnect Solutions",
  industry: "Omnichannel Customer Experience Platform",
  valueProposition: "We unify all your customer touchpoints into one intelligent platform, increasing customer satisfaction by 85% and reducing response time by 90%",
  targetMarket: "Mid to large companies with multiple customer communication channels",
  competitiveAdvantages: [
    "Single dashboard voor alle kanalen",
    "AI-powered response suggestions",
    "Real-time customer journey tracking",
    "Seamless agent handoff tussen kanalen",
    "Advanced analytics en reporting"
  ],
  products: [
    {
      name: "OmniHub Pro",
      description: "Complete omnichannel platform",
      benefits: [
        "WhatsApp, Email, Chat, Social in één interface",
        "AI-powered customer sentiment analysis",
        "Automated routing naar juiste agents",
        "Real-time collaboration tools"
      ],
      pricing: "€299/maand per agent"
    },
    {
      name: "Enterprise Omnichannel",
      description: "Schaakbare enterprise oplossing",
      benefits: [
        "Unlimited kanalen en integraties",
        "Custom AI training op je data",
        "Advanced security en compliance",
        "Dedicated success manager"
      ],
      pricing: "Custom enterprise pricing"
    }
  ]
};

// Initialize omnichannel agent
const omnichannelAgent = new SpinSalesAgent(omnichannelBusinessContext);

// Message processing hub
class MultiChannelHub {
  private agent: SpinSalesAgent;
  private messageQueue: Array<{
    leadId: string;
    message: string;
    channel: ChannelType;
    timestamp: Date;
    metadata?: any;
  }> = [];
  
  private processing = false;
  
  constructor(agent: SpinSalesAgent) {
    this.agent = agent;
  }
  
  // Add message to processing queue
  async queueMessage(leadId: string, message: string, channel: ChannelType, metadata?: any) {
    this.messageQueue.push({
      leadId,
      message,
      channel,
      timestamp: new Date(),
      metadata
    });
    
    console.log(`📥 Queued ${channel} message from ${leadId}: "${message.substring(0, 50)}..."`);
    
    // Start processing if not already running
    if (!this.processing) {
      this.processQueue();
    }
  }
  
  // Process message queue
  private async processQueue() {
    this.processing = true;
    
    while (this.messageQueue.length > 0) {
      const item = this.messageQueue.shift()!;
      
      try {
        console.log(`⚡ Processing ${item.channel} message from ${item.leadId}`);
        
        const response = await this.agent.processMessage(
          item.leadId,
          item.message,
          item.channel
        );
        
        // Send response via appropriate channel
        await this.sendChannelResponse(item.leadId, response, item.channel, item.metadata);
        
        console.log(`✅ Sent ${item.channel} response to ${item.leadId}`);
        
      } catch (error) {
        console.error(`❌ Failed to process ${item.channel} message from ${item.leadId}:`, error);
      }
    }
    
    this.processing = false;
  }
  
  // Send response via appropriate channel
  private async sendChannelResponse(leadId: string, response: string, channel: ChannelType, metadata?: any) {
    switch (channel) {
      case 'whatsapp':
        await this.sendWhatsAppResponse(leadId, response, metadata);
        break;
      case 'email':
        await this.sendEmailResponse(leadId, response, metadata);
        break;
      case 'webchat':
        await this.sendWebChatResponse(leadId, response, metadata);
        break;
      case 'social':
        await this.sendSocialResponse(leadId, response, metadata);
        break;
    }
  }
  
  private async sendWhatsAppResponse(leadId: string, response: string, metadata?: any) {
    // Simulate WhatsApp API call
    console.log(`📱 WhatsApp → ${metadata?.phoneNumber || leadId}: ${response}`);
    
    // In productie: WhatsApp Business API call
    // await whatsappAPI.sendMessage(metadata.phoneNumber, response);
  }
  
  private async sendEmailResponse(leadId: string, response: string, metadata?: any) {
    // Simulate email sending
    console.log(`📧 Email → ${metadata?.email || leadId}:`);
    console.log(`Subject: Re: ${metadata?.subject || 'Your inquiry'}`);
    console.log(`Body: ${response}`);
    
    // In productie: Email service (SendGrid, etc.)
    // await emailService.send(metadata.email, metadata.subject, response);
  }
  
  private async sendWebChatResponse(leadId: string, response: string, metadata?: any) {
    // Simulate webchat widget
    console.log(`💬 WebChat → ${metadata?.sessionId || leadId}: ${response}`);
    
    // In productie: WebSocket of webhook naar chat widget
    // await webChatAPI.sendMessage(metadata.sessionId, response);
  }
  
  private async sendSocialResponse(leadId: string, response: string, metadata?: any) {
    // Simulate social media response
    console.log(`📱 ${metadata?.platform || 'Social'} → ${metadata?.username || leadId}: ${response}`);
    
    // In productie: Social media API (Twitter, LinkedIn, etc.)
    // await socialAPI.reply(metadata.postId, response);
  }
  
  // Get unified lead profile across all channels
  async getUnifiedLeadProfile(leadId: string) {
    const context = await this.agent.getLeadContext(leadId);
    
    if (!context) {
      return null;
    }
    
    // Group messages by channel
    const channelActivity = context.conversationHistory.reduce((acc, msg) => {
      const channel = msg.channel;
      if (!acc[channel]) {
        acc[channel] = [];
      }
      acc[channel].push(msg);
      return acc;
    }, {} as Record<string, any[]>);
    
    // Calculate channel preferences
    const channelStats = Object.entries(channelActivity).map(([channel, messages]) => ({
      channel,
      messageCount: messages.length,
      lastActivity: messages[messages.length - 1]?.timestamp,
      responseRate: messages.filter(m => m.role === 'user').length / messages.length
    }));
    
    return {
      leadId,
      status: context.status,
      phase: context.currentPhase,
      qualificationScore: context.qualificationScore,
      painPoints: context.painPoints,
      objections: context.objections,
      channelActivity,
      channelStats,
      preferredChannel: channelStats.sort((a, b) => b.messageCount - a.messageCount)[0]?.channel,
      totalInteractions: context.conversationHistory.length,
      createdAt: context.createdAt,
      lastInteraction: context.lastInteraction
    };
  }
}

// Initialize hub
const hub = new MultiChannelHub(omnichannelAgent);

// Webhook handlers voor verschillende kanalen
export async function handleWhatsAppWebhook(phoneNumber: string, message: string) {
  const leadId = `wa_${phoneNumber.replace(/\+/g, '')}`;
  await hub.queueMessage(leadId, message, 'whatsapp', { phoneNumber });
}

export async function handleEmailWebhook(email: string, subject: string, body: string) {
  const leadId = `email_${email.replace(/[@.]/g, '_')}`;
  await hub.queueMessage(leadId, body, 'email', { email, subject });
}

export async function handleWebChatMessage(sessionId: string, message: string, userAgent?: string) {
  const leadId = `chat_${sessionId}`;
  await hub.queueMessage(leadId, message, 'webchat', { sessionId, userAgent });
}

export async function handleSocialMention(platform: string, username: string, postContent: string, postId: string) {
  const leadId = `social_${platform}_${username}`;
  await hub.queueMessage(leadId, postContent, 'social', { platform, username, postId });
}

// Demo function
async function demonstrateMultiChannelFlow() {
  console.log('🌐 Multi-Channel Hub Demo\n');
  
  const leadId = 'demo_lead_001';
  
  console.log('=== OMNICHANNEL CONVERSATION ===\n');
  
  // Start on WhatsApp
  console.log('📱 WhatsApp conversation starts...');
  await hub.queueMessage(leadId, 'Hi! I need help with customer service automation', 'whatsapp', { phoneNumber: '+31612345678' });
  
  // Wait for processing
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // Continue on Email (same lead, different channel)
  console.log('\n📧 Lead switches to email...');
  await hub.queueMessage(leadId, 'I sent a WhatsApp message but wanted to send you more details via email. We have 5 different communication channels and it\'s becoming chaotic.', 'email', { email: 'john@company.com', subject: 'Follow-up on WhatsApp conversation' });
  
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // WebChat on website
  console.log('\n💬 Lead visits website and uses chat...');
  await hub.queueMessage(leadId, 'I\'m the same person from WhatsApp and email. Can you show me pricing for your omnichannel platform?', 'webchat', { sessionId: 'web_session_123' });
  
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // Social media mention
  console.log('\n📱 Lead mentions company on LinkedIn...');
  await hub.queueMessage(leadId, '@OmniConnect Just had a great conversation with your team via multiple channels. Really impressed with the seamless experience!', 'social', { platform: 'linkedin', username: 'john_doe', postId: 'post_456' });
  
  // Wait for all processing to complete
  await new Promise(resolve => setTimeout(resolve, 200));
  
  // Show unified profile
  console.log('\n=== UNIFIED LEAD PROFILE ===');
  const profile = await hub.getUnifiedLeadProfile(leadId);
  
  if (profile) {
    console.log(`Lead ID: ${profile.leadId}`);
    console.log(`Status: ${profile.status}`);
    console.log(`SPIN Phase: ${profile.phase}`);
    console.log(`Qualification Score: ${profile.qualificationScore}%`);
    console.log(`Total Interactions: ${profile.totalInteractions}`);
    console.log(`Preferred Channel: ${profile.preferredChannel}`);
    console.log('\nChannel Activity:');
    
    profile.channelStats.forEach(stat => {
      console.log(`  ${stat.channel}: ${stat.messageCount} messages (${Math.round(stat.responseRate * 100)}% response rate)`);
    });
    
    console.log('\nPain Points:');
    profile.painPoints.forEach((pain, index) => {
      console.log(`  ${index + 1}. ${pain.category} (${pain.severity}): ${pain.description}`);
    });
  }
}

// Analytics function
async function generateChannelAnalytics() {
  console.log('\n📊 CHANNEL ANALYTICS\n');
  
  // In een echte implementatie zou je deze data uit je database halen
  const mockAnalytics = {
    totalLeads: 150,
    channelDistribution: {
      whatsapp: { leads: 45, conversionRate: 0.23 },
      email: { leads: 60, conversionRate: 0.18 },
      webchat: { leads: 30, conversionRate: 0.31 },
      social: { leads: 15, conversionRate: 0.12 }
    },
    crossChannelLeads: 23, // Leads die meerdere kanalen gebruiken
    averageResponseTime: {
      whatsapp: '2 minutes',
      email: '45 minutes',
      webchat: '30 seconds',
      social: '4 hours'
    }
  };
  
  console.log('Channel Performance:');
  Object.entries(mockAnalytics.channelDistribution).forEach(([channel, stats]) => {
    console.log(`  ${channel}: ${stats.leads} leads, ${Math.round(stats.conversionRate * 100)}% conversion`);
  });
  
  console.log(`\nCross-channel leads: ${mockAnalytics.crossChannelLeads} (${Math.round(mockAnalytics.crossChannelLeads / mockAnalytics.totalLeads * 100)}%)`);
  
  console.log('\nAverage Response Times:');
  Object.entries(mockAnalytics.averageResponseTime).forEach(([channel, time]) => {
    console.log(`  ${channel}: ${time}`);
  });
}

// Main demonstration
async function main() {
  console.log('🚀 Multi-Channel Hub Example\n');
  
  try {
    await demonstrateMultiChannelFlow();
    await generateChannelAnalytics();
    
    console.log('\n✅ Multi-channel demo completed!');
    console.log('\n💡 Key Benefits Demonstrated:');
    console.log('- Unified lead tracking across all channels');
    console.log('- Context preservation when switching channels');
    console.log('- Channel-specific response formatting');
    console.log('- Centralized lead qualification and progression');
    console.log('- Real-time omnichannel analytics');
    
  } catch (error) {
    console.error('❌ Demo failed:', error);
  }
}

// Express server setup voor productie webhooks
function setupWebhookServer() {
  const express = require('express');
  const app = express();
  
  app.use(express.json());
  
  // WhatsApp webhook
  app.post('/webhook/whatsapp', async (req, res) => {
    try {
      const messages = req.body.entry?.[0]?.changes?.[0]?.value?.messages;
      if (messages) {
        for (const message of messages) {
          await handleWhatsAppWebhook(message.from, message.text?.body);
        }
      }
      res.sendStatus(200);
    } catch (error) {
      console.error('WhatsApp webhook error:', error);
      res.sendStatus(500);
    }
  });
  
  // Email webhook (bijv. SendGrid)
  app.post('/webhook/email', async (req, res) => {
    try {
      const { from, subject, text } = req.body;
      await handleEmailWebhook(from, subject, text);
      res.sendStatus(200);
    } catch (error) {
      console.error('Email webhook error:', error);
      res.sendStatus(500);
    }
  });
  
  // WebChat webhook
  app.post('/webhook/webchat', async (req, res) => {
    try {
      const { sessionId, message, userAgent } = req.body;
      await handleWebChatMessage(sessionId, message, userAgent);
      res.sendStatus(200);
    } catch (error) {
      console.error('WebChat webhook error:', error);
      res.sendStatus(500);
    }
  });
  
  // Social media webhook
  app.post('/webhook/social', async (req, res) => {
    try {
      const { platform, username, content, postId } = req.body;
      await handleSocialMention(platform, username, content, postId);
      res.sendStatus(200);
    } catch (error) {
      console.error('Social webhook error:', error);
      res.sendStatus(500);
    }
  });
  
  return app;
}

// Export everything
export { 
  MultiChannelHub, 
  hub, 
  omnichannelAgent, 
  omnichannelBusinessContext,
  setupWebhookServer,
  demonstrateMultiChannelFlow 
};

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}