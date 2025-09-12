#!/usr/bin/env npx tsx

/**
 * WhatsApp Integration Example
 * 
 * Dit voorbeeld toont hoe je de Single AI Sales Agent integreert met WhatsApp Business API.
 * Inclusief webhook handling, message formatting en WhatsApp-specifieke features.
 */

import express from 'express';
import { SpinSalesAgent, BusinessContext, ChannelFormatter } from '../src/index';

// WhatsApp Business Context - aangepast voor messaging
const whatsappBusinessContext: BusinessContext = {
  companyName: "ChatFlow Pro",
  industry: "WhatsApp Marketing Automation",
  valueProposition: "We help businesses automate their WhatsApp customer communication and increase conversions by 300%",
  targetMarket: "E-commerce en service bedrijven die WhatsApp gebruiken voor klantencontact",
  competitiveAdvantages: [
    "Native WhatsApp Business API integratie",
    "AI-powered chatbots in 50+ talen",
    "Geen setup kosten - klaar in 24 uur",
    "Proven 300% conversie verbetering"
  ],
  products: [
    {
      name: "WhatsApp Pro",
      description: "Complete WhatsApp automation suite",
      benefits: [
        "Automatische lead qualification via WhatsApp",
        "24/7 customer support chatbot",
        "Bulk messaging met personalisatie",
        "Analytics en conversion tracking"
      ],
      pricing: "€99/maand voor 5.000 berichten"
    },
    {
      name: "E-commerce WhatsApp",
      description: "WhatsApp verkoop en support voor webshops",
      benefits: [
        "Product catalog integratie",
        "Automatische order updates",
        "Cart abandonment recovery",
        "Customer service automation"
      ],
      pricing: "€199/maand voor 15.000 berichten"
    }
  ]
};

// Initialize agent
const agent = new SpinSalesAgent(whatsappBusinessContext);
const app = express();

// Middleware
app.use(express.json());

// Store voor message tracking (in productie: gebruik database)
const messageStore = new Map<string, any>();

// WhatsApp webhook verification (Meta vereiste)
app.get('/webhook/whatsapp', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  
  // Verify token (stel in via environment variable)
  const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'your-verify-token';
  
  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('✅ WhatsApp webhook verified');
    res.status(200).send(challenge);
  } else {
    console.log('❌ WhatsApp webhook verification failed');
    res.sendStatus(403);
  }
});

// WhatsApp message webhook handler
app.post('/webhook/whatsapp', async (req, res) => {
  try {
    console.log('📱 Received WhatsApp webhook:', JSON.stringify(req.body, null, 2));
    
    // Parse WhatsApp message format
    const messages = req.body.entry?.[0]?.changes?.[0]?.value?.messages;
    
    if (!messages || messages.length === 0) {
      console.log('No messages in webhook');
      return res.sendStatus(200);
    }
    
    // Process each message
    for (const message of messages) {
      await processWhatsAppMessage(message, req.body);
    }
    
    res.sendStatus(200);
    
  } catch (error) {
    console.error('❌ WhatsApp webhook error:', error);
    res.sendStatus(500);
  }
});

// Process individual WhatsApp message
async function processWhatsAppMessage(message: any, webhookData: any) {
  try {
    const phoneNumber = message.from;
    const messageText = message.text?.body;
    const messageType = message.type;
    
    console.log(`📞 Processing message from ${phoneNumber}: "${messageText}"`);
    
    // Skip non-text messages for now
    if (messageType !== 'text') {
      console.log(`Skipping ${messageType} message`);
      return;
    }
    
    if (!messageText) {
      console.log('No text content in message');
      return;
    }
    
    // Use phone number as lead ID (in productie: map naar je eigen lead system)
    const leadId = `whatsapp_${phoneNumber}`;
    
    // Process with AI agent
    const response = await agent.processMessage(leadId, messageText, 'whatsapp');
    
    // Send response back via WhatsApp
    await sendWhatsAppMessage(phoneNumber, response);
    
    // Store message voor analytics
    storeMessageInteraction(leadId, messageText, response);
    
    console.log(`✅ Processed and responded to ${phoneNumber}`);
    
  } catch (error) {
    console.error('Error processing WhatsApp message:', error);
  }
}

// Send message via WhatsApp Business API
async function sendWhatsAppMessage(to: string, text: string) {
  const WHATSAPP_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
  const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
  
  if (!WHATSAPP_TOKEN || !PHONE_NUMBER_ID) {
    console.log('📤 SIMULATED WhatsApp send to', to + ':', text);
    return;
  }
  
  try {
    const response = await fetch(`https://graph.facebook.com/v17.0/${PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: to,
        type: 'text',
        text: { body: text }
      })
    });
    
    if (!response.ok) {
      throw new Error(`WhatsApp API error: ${response.status}`);
    }
    
    console.log('✅ WhatsApp message sent successfully');
    
  } catch (error) {
    console.error('❌ Failed to send WhatsApp message:', error);
  }
}

// Store message interaction voor analytics
function storeMessageInteraction(leadId: string, userMessage: string, agentResponse: string) {
  const interaction = {
    timestamp: new Date(),
    leadId,
    userMessage,
    agentResponse,
    channel: 'whatsapp'
  };
  
  // In productie: sla op in database
  const interactions = messageStore.get(leadId) || [];
  interactions.push(interaction);
  messageStore.set(leadId, interactions);
  
  console.log(`💾 Stored interaction for ${leadId}`);
}

// Analytics endpoint
app.get('/analytics/whatsapp', async (req, res) => {
  try {
    const analytics = {
      totalLeads: messageStore.size,
      totalInteractions: Array.from(messageStore.values()).flat().length,
      averageMessagesPerLead: Array.from(messageStore.values()).reduce((sum, interactions) => sum + interactions.length, 0) / messageStore.size || 0,
      recentInteractions: Array.from(messageStore.entries()).slice(-10).map(([leadId, interactions]) => ({
        leadId,
        lastMessage: interactions[interactions.length - 1]?.userMessage,
        lastResponse: interactions[interactions.length - 1]?.agentResponse,
        timestamp: interactions[interactions.length - 1]?.timestamp
      }))
    };
    
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get analytics' });
  }
});

// Lead context endpoint
app.get('/lead/:leadId', async (req, res) => {
  try {
    const leadId = req.params.leadId;
    const context = await agent.getLeadContext(leadId);
    const interactions = messageStore.get(leadId) || [];
    
    res.json({
      context,
      interactions,
      summary: {
        totalMessages: interactions.length,
        qualificationScore: context?.qualificationScore || 0,
        status: context?.status || 'unknown',
        phase: context?.currentPhase || 'unknown'
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get lead data' });
  }
});

// Test endpoint voor development
app.post('/test/whatsapp', async (req, res) => {
  try {
    const { phoneNumber, message } = req.body;
    
    if (!phoneNumber || !message) {
      return res.status(400).json({ error: 'Phone number and message required' });
    }
    
    const leadId = `whatsapp_${phoneNumber}`;
    const response = await agent.processMessage(leadId, message, 'whatsapp');
    
    res.json({
      leadId,
      userMessage: message,
      agentResponse: response,
      timestamp: new Date()
    });
    
  } catch (error) {
    res.status(500).json({ error: 'Test failed' });
  }
});

// Demonstration function
async function demonstrateWhatsAppFlow() {
  console.log('📱 WhatsApp Integration Demo\n');
  
  // Simuleer WhatsApp conversatie
  const phoneNumber = '+31612345678';
  const leadId = `whatsapp_${phoneNumber}`;
  
  const messages = [
    'Hoi! Ik hoorde over jullie WhatsApp automatisering',
    'We krijgen heel veel berichten via WhatsApp maar kunnen niet alles handmatig beantwoorden',
    'Ja dat kost ons echt veel tijd en we missen klanten',
    'Dat zou geweldig zijn! Wat kost zo iets?'
  ];
  
  console.log('=== WHATSAPP CONVERSATION SIMULATION ===\n');
  
  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];
    console.log(`📱 ${phoneNumber}: ${message}`);
    
    const response = await agent.processMessage(leadId, message, 'whatsapp');
    console.log(`🤖 ChatFlow Pro: ${response}`);
    
    // Store interaction
    storeMessageInteraction(leadId, message, response);
    console.log('');
  }
  
  // Show final context
  const context = await agent.getLeadContext(leadId);
  console.log('=== LEAD SUMMARY ===');
  console.log(`Status: ${context?.status}`);
  console.log(`Phase: ${context?.currentPhase}`);
  console.log(`Score: ${context?.qualificationScore}%`);
  console.log(`Pain Points: ${context?.painPoints.length}`);
  console.log(`Objections: ${context?.objections.length}`);
}

// WhatsApp-specific formatting demo
function demonstrateWhatsAppFormatting() {
  console.log('\n📝 WhatsApp Formatting Demo\n');
  
  const formatter = new ChannelFormatter('whatsapp');
  
  // Test multiple questions (should be truncated)
  const multiQuestion = "Hoe gaat het? Wat voor bedrijf heb je? Hoeveel medewerkers hebben jullie?";
  const formatted = formatter.formatMessage(multiQuestion);
  
  console.log('Original:', multiQuestion);
  console.log('Formatted:', formatted);
  console.log('✅ Multiple questions automatically truncated to first question\n');
  
  // Test long message
  const longMessage = "Dit is een heel lang bericht dat veel te veel tekst bevat voor een normale WhatsApp conversatie en daarom ingekort zou moeten worden zodat het natuurlijk aanvoelt voor de gebruiker die het ontvangt via WhatsApp omdat mensen verwachten korte berichten via deze chat app.";
  const shortFormatted = formatter.formatMessage(longMessage);
  
  console.log('Long message formatted length:', shortFormatted.length);
  console.log('Formatted:', shortFormatted);
}

// Main function
async function main() {
  console.log('🚀 WhatsApp Integration Example\n');
  
  // Run demonstration
  await demonstrateWhatsAppFlow();
  demonstrateWhatsAppFormatting();
  
  // Start server in development mode
  if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 3000;
    
    app.listen(PORT, () => {
      console.log(`\n🌐 WhatsApp webhook server running on port ${PORT}`);
      console.log(`Webhook URL: http://localhost:${PORT}/webhook/whatsapp`);
      console.log(`Test endpoint: POST http://localhost:${PORT}/test/whatsapp`);
      console.log(`Analytics: GET http://localhost:${PORT}/analytics/whatsapp`);
      console.log('\n💡 To test:');
      console.log('curl -X POST http://localhost:3000/test/whatsapp \\');
      console.log('  -H "Content-Type: application/json" \\');
      console.log('  -d \'{"phoneNumber": "+31612345678", "message": "Hi there!"}\'');
    });
  }
}

// Export voor gebruik in andere files
export { 
  app, 
  agent, 
  processWhatsAppMessage, 
  sendWhatsAppMessage, 
  demonstrateWhatsAppFlow,
  whatsappBusinessContext 
};

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}