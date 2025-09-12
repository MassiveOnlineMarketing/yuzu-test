import { SpinSalesAgent, BusinessContext, ChannelType } from '../index';

const exampleBusinessContext: BusinessContext = {
  companyName: "TechFlow Solutions",
  industry: "B2B SaaS",
  valueProposition: "We help businesses automate their workflows and increase productivity by 40% through intelligent automation",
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
        "Real-time analytics and reporting",
        "Integrate with 500+ tools"
      ],
      pricing: "Starting at $49/user/month"
    },
    {
      name: "AutoConnect",
      description: "API integration and data sync solution",
      benefits: [
        "Connect any two systems instantly",
        "Real-time data synchronization",
        "No coding required",
        "Enterprise-grade security"
      ],
      pricing: "Custom pricing based on volume"
    }
  ],
  salesProcessSteps: [
    "Initial contact and rapport building",
    "Discovery and needs assessment", 
    "Demo and solution presentation",
    "Proposal and negotiation",
    "Implementation planning"
  ],
  commonObjections: [
    {
      objection: "We already have a solution in place",
      response: "I understand you have something working. What gaps or inefficiencies are you experiencing with your current setup?"
    },
    {
      objection: "The price seems high",
      response: "I appreciate your concern about investment. What would you say is the cost of continuing with your current manual processes?"
    },
    {
      objection: "We need to think about it",
      response: "That's completely reasonable. What specific aspects would you like to discuss with your team?"
    }
  ]
};

async function demonstrateAgent() {
  const agent = new SpinSalesAgent(exampleBusinessContext);

  console.log('=== WhatsApp Conversation Demo ===');
  
  let response = await agent.processMessage('lead-001', 'Hi, I heard about your company from a colleague', 'whatsapp');
  console.log('Agent:', response);
  
  response = await agent.processMessage('lead-001', 'We are currently using spreadsheets for everything and its becoming a nightmare', 'whatsapp');
  console.log('Agent:', response);

  response = await agent.processMessage('lead-001', 'It takes our team 3 hours every day just to update status reports manually', 'whatsapp');
  console.log('Agent:', response);

  console.log('\n=== Email Conversation Demo ===');
  
  response = await agent.processMessage('lead-002', 
    `Hi there,
    
    I'm Jane Smith, Operations Manager at ABC Corp. We're a 150-person company in manufacturing and we're looking for ways to streamline our operations. 
    
    Our current processes are very manual and we're spending too much time on admin work instead of focusing on our customers.
    
    Can you help us understand if your solution would be a good fit?
    
    Best regards,
    Jane`, 
    'email'
  );
  console.log('Agent (Email):', response);

  const context = await agent.getLeadContext('lead-002');
  console.log('\nLead Context:', JSON.stringify(context, null, 2));
}

async function demonstrateChannelFormatting() {
  console.log('\n=== Channel Formatting Demo ===');
  
  const longMessage = "Thank you for your interest in our workflow automation platform. Based on what you've shared about your current challenges with manual processes, I can see how our solution could provide significant value to your organization. Our platform specializes in helping companies like yours reduce administrative overhead while improving operational efficiency. I'd love to learn more about your specific situation to better understand how we can help.";

  console.log('\nOriginal message length:', longMessage.length);
  
  const channels: ChannelType[] = ['whatsapp', 'email', 'webchat', 'social'];
  
  for (const channel of channels) {
    const agent = new SpinSalesAgent(exampleBusinessContext);
    const formatted = await agent.processMessage('demo-lead', 'Tell me about your solution', channel);
    console.log(`\n${channel.toUpperCase()}:`, formatted);
  }
}

if (require.main === module) {
  demonstrateAgent()
    .then(() => demonstrateChannelFormatting())
    .catch(console.error);
}

export { exampleBusinessContext, demonstrateAgent, demonstrateChannelFormatting };